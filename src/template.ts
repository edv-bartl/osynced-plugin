// "Save settings as template": a one-time snapshot of this device's Obsidian settings for the
// vault, which the server puts into starter vaults for new devices. Never applied to existing
// devices, never synced continuously (that is what made config sync painful elsewhere).

import { App, Modal, Notice, Setting, arrayBufferToBase64 } from "obsidian";
import { NAME, t } from "./i18n";

/** Never part of a template: per-device window state, and osynced's own data (device token). */
const NEVER = /^(workspace|workspaces)(-mobile)?\.json$|^plugins\/(osynced|o-synced|o-sync)\//;
/** Config files of Obsidian's built-in (core) plugins. Anything else at the top level is unknown. */
const CORE = new Set([
  "core-plugins.json", "core-plugins-migration.json", "daily-notes.json", "templates.json", "graph.json",
  "types.json", "page-preview.json", "zk-prefixer.json", "note-composer.json", "command-palette.json",
  "backlink.json", "switcher.json", "canvas.json", "file-recovery.json", "bookmarks.json", "starred.json",
  "outgoing-link.json", "slides.json", "word-count.json", "properties.json", "bases.json", "webviewer.json",
]);
/** Keys that suggest credentials inside a plugin's data.json. */
const SECRET_KEY = /(token|secret|passw|api[-_]?key|apikey|auth|bearer|credential|private[-_]?key|cookie)/i;

interface Entry {
  path: string; // relative to the config folder
  size: number;
}

interface PluginEntry {
  id: string;
  name: string;
  enabled: boolean;
  desktopOnly: boolean;
  code: Entry[];
  data?: Entry & { secret: boolean };
}

interface Scan {
  app: Entry[];
  appearance: Entry[];
  core: Entry[];
  hotkeys: Entry[];
  pluginList: Entry[];
  plugins: PluginEntry[];
  /** Unknown top-level files, often caches or indexes other plugins put there. */
  other: Entry[];
}

const sum = (e: Entry[]) => e.reduce((n, x) => n + x.size, 0);
const fmt = (n: number) => (n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(0)} KB` : `${(n / 1048576).toFixed(1)} MB`);

function hasSecret(v: unknown): boolean {
  if (Array.isArray(v)) return v.some(hasSecret);
  if (v && typeof v === "object") {
    return Object.entries(v as Record<string, unknown>).some(
      ([k, x]) => (SECRET_KEY.test(k) && typeof x === "string" && x.length > 0) || hasSecret(x),
    );
  }
  return false;
}

async function scan(app: App): Promise<Scan> {
  const ad = app.vault.adapter;
  const dir = app.vault.configDir;
  const size = async (p: string) => (await ad.stat(`${dir}/${p}`))?.size ?? 0;
  const entry = async (p: string): Promise<Entry> => ({ path: p, size: await size(p) });
  const walk = async (rel: string): Promise<Entry[]> => {
    if (!(await ad.exists(`${dir}/${rel}`))) return [];
    const l = await ad.list(`${dir}/${rel}`);
    const out: Entry[] = [];
    for (const f of l.files) {
      const p = f.slice(dir.length + 1);
      if (!p.split("/").some((c) => c.startsWith("."))) out.push(await entry(p));
    }
    for (const d of l.folders) out.push(...(await walk(d.slice(dir.length + 1))));
    return out;
  };

  const top = (await ad.list(dir)).files.map((f) => f.slice(dir.length + 1)).filter((p) => p.endsWith(".json") && !NEVER.test(p));
  const s: Scan = { app: [], appearance: [], core: [], hotkeys: [], pluginList: [], plugins: [], other: [] };
  for (const p of top) {
    const e = await entry(p);
    if (p === "app.json") s.app.push(e);
    else if (p === "appearance.json") s.appearance.push(e);
    else if (p === "hotkeys.json") s.hotkeys.push(e);
    else if (p === "community-plugins.json") s.pluginList.push(e);
    else if (CORE.has(p)) s.core.push(e);
    else s.other.push(e);
  }
  s.appearance.push(...(await walk("themes")), ...(await walk("snippets")));

  let enabled: string[] = [];
  try {
    enabled = JSON.parse(await ad.read(`${dir}/community-plugins.json`)) as string[];
  } catch {
    /* none */
  }
  if (await ad.exists(`${dir}/plugins`)) {
    for (const folder of (await ad.list(`${dir}/plugins`)).folders) {
      const id = folder.split("/").pop() ?? "";
      if (NEVER.test(`plugins/${id}/`)) continue;
      let manifest: { name?: string; isDesktopOnly?: boolean } = {};
      try {
        manifest = JSON.parse(await ad.read(`${folder}/manifest.json`)) as typeof manifest;
      } catch {
        continue; // not a plugin folder
      }
      const code: Entry[] = [];
      for (const f of ["main.js", "manifest.json", "styles.css"]) {
        if (await ad.exists(`${folder}/${f}`)) code.push(await entry(`plugins/${id}/${f}`));
      }
      const pe: PluginEntry = { id, name: manifest.name ?? id, enabled: enabled.includes(id), desktopOnly: !!manifest.isDesktopOnly, code };
      if (await ad.exists(`${folder}/data.json`)) {
        let secret = false;
        try {
          secret = hasSecret(JSON.parse(await ad.read(`${folder}/data.json`)));
        } catch {
          /* unreadable: treat as harmless */
        }
        pe.data = { ...(await entry(`plugins/${id}/data.json`)), secret };
      }
      s.plugins.push(pe);
    }
  }
  s.plugins.sort((a, b) => Number(b.enabled) - Number(a.enabled) || a.name.localeCompare(b.name));
  return s;
}

export class TemplateModal extends Modal {
  private s?: Scan;
  private pick = { app: true, appearance: true, core: true, hotkeys: false, plugins: true, other: false };
  private dataPick = new Map<string, boolean>();
  private pluginPick = new Map<string, boolean>();
  private totalEl?: HTMLElement;

  constructor(app: App, private upload: (files: { path: string; data: string }[]) => Promise<void>) {
    super(app);
  }

  async onOpen() {
    this.setTitle(t("tpl.title"));
    this.contentEl.createEl("p", { text: t("tpl.scanning") });
    this.s = await scan(this.app);
    for (const p of this.s.plugins) {
      this.pluginPick.set(p.id, p.enabled);
      if (p.data) this.dataPick.set(p.id, p.enabled && !p.data.secret && p.data.size < 1048576);
    }
    this.render();
  }

  private selected(): Entry[] {
    const s = this.s;
    if (!s) return [];
    const out: Entry[] = [];
    if (this.pick.app) out.push(...s.app);
    if (this.pick.appearance) out.push(...s.appearance);
    if (this.pick.core) out.push(...s.core);
    if (this.pick.hotkeys) out.push(...s.hotkeys);
    if (this.pick.other) out.push(...s.other);
    if (this.pick.plugins) {
      out.push(...s.pluginList);
      for (const p of this.pickedPlugins()) {
        out.push(...p.code);
        if (p.data && this.dataPick.get(p.id)) out.push(p.data);
      }
    }
    return out;
  }

  private pickedPlugins(): PluginEntry[] {
    return (this.s?.plugins ?? []).filter((p) => p.enabled && this.pluginPick.get(p.id));
  }

  private refreshTotal() {
    const files = this.selected();
    this.totalEl?.setText(t("tpl.total", { n: files.length, size: fmt(sum(files)) }));
  }

  private render() {
    const s = this.s;
    if (!s) return;
    const el = this.contentEl;
    el.empty();
    el.createEl("p", { text: t("tpl.intro"), cls: "setting-item-description" });
    const cat = (key: keyof typeof this.pick, name: string, desc: string, entries: Entry[]) =>
      new Setting(el)
        .setName(name)
        .setDesc(`${desc} · ${fmt(sum(entries))}`)
        .addToggle((tg) => tg.setValue(this.pick[key]).onChange((v) => {
          this.pick[key] = v;
          this.render();
        }));
    cat("app", t("tpl.app"), t("tpl.appDesc"), s.app);
    cat("appearance", t("tpl.appearance"), t("tpl.appearanceDesc"), s.appearance);
    cat("core", t("tpl.core"), t("tpl.coreDesc"), s.core);
    cat("hotkeys", t("tpl.hotkeys"), t("tpl.hotkeysDesc"), s.hotkeys);
    const active = s.plugins.filter((p) => p.enabled);
    cat("plugins", t("tpl.plugins"), t("tpl.pluginsDesc", { n: active.length }), this.pickedPlugins().flatMap((p) => p.code));
    if (s.other.length) {
      const list = s.other.map((e) => `${e.path} (${fmt(e.size)})`).join(", ");
      cat("other", t("tpl.other"), t("tpl.otherDesc", { list }), s.other);
    }

    if (this.pick.plugins) {
      for (const p of active) {
        const notes = [fmt(sum(p.code))];
        if (p.desktopOnly) notes.push(t("tpl.desktopOnly"));
        new Setting(el)
          .setName(p.name)
          .setDesc(notes.join(" · "))
          .setClass("osynced-indent")
          .addToggle((tg) => tg.setValue(this.pluginPick.get(p.id) ?? false).onChange((v) => {
            this.pluginPick.set(p.id, v);
            this.render();
          }));
        if (p.data && this.pluginPick.get(p.id)) {
          const dn = [fmt(p.data.size)];
          if (p.data.secret) dn.push(t("tpl.secret"));
          new Setting(el)
            .setName(`${p.data.secret ? "🔑 " : ""}${t("tpl.pluginSettingsOf")}`)
            .setDesc(dn.join(" · "))
            .setClass("osynced-indent2")
            .addToggle((tg) => tg.setValue(this.dataPick.get(p.id) ?? false).onChange((v) => {
              this.dataPick.set(p.id, v);
              this.refreshTotal();
            }));
        }
      }
    }

    this.totalEl = el.createEl("p", { cls: "setting-item-description" });
    this.refreshTotal();
    new Setting(el)
      .addButton((b) => b.setButtonText(t("tpl.cancel")).onClick(() => this.close()))
      .addButton((b) => b.setButtonText(t("tpl.save")).setCta().onClick(async () => {
        b.setDisabled(true);
        try {
          const files = [];
          for (const f of this.selected()) {
            const buf =
              f.path === "community-plugins.json"
                ? new TextEncoder().encode(JSON.stringify(this.pickedPlugins().map((p) => p.id))).buffer
                : await this.app.vault.adapter.readBinary(`${this.app.vault.configDir}/${f.path}`);
            files.push({ path: f.path, data: arrayBufferToBase64(buf) });
          }
          await this.upload(files);
          new Notice(t("tpl.saved", { n: files.length }));
          this.close();
        } catch (e) {
          new Notice(`${NAME}: ${(e as Error).message ?? String(e)}`);
          b.setDisabled(false);
        }
      }));
  }

  onClose() {
    this.contentEl.empty();
  }
}
