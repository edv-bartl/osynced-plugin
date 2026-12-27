import { getLanguage } from "obsidian";

// UI texts. English is the default; other languages fall back to English per key.
// The language follows Obsidian's own setting (Settings → General → Language), via getLanguage().
// To add a language: copy `en`, translate the values, register it in `languages`.

/** Product name, used in all texts (one place to rename). */
export const NAME = "osynced";

const en = {
  "cmd.sync": "Sync now",
  "cmd.keepThis": "Conflict: keep the block under the cursor",
  "cmd.keepAll": "Conflict: keep all blocks (only remove the markers)",

  "status.idle": "{name} ✓",
  "status.busy": "{name} ↻",
  "status.offline": "{name} ⚠ offline",
  "status.setup": "{name}: not connected",
  "status.checking": "checking {i}/{n}",
  "status.tooltip": "{name}: click for recent activity",
  "status.downFile": "{name} ↓ {file}",
  "status.downMany": "{name} ↓ {n} files",

  "notice.needHttps": "{name}: the server URL must start with https://",
  "notice.serverStatus": "{name}: server responded with {status}",
  "notice.stale": "{name}: {path}: your local version was too old, the server version was kept (yours is in the server history)",
  "notice.conflict": "{name}: conflict in {path} (marked in the text)",
  "notice.restored": "{name}: {path} was changed elsewhere and has been restored",
  "notice.syncing": "{name}: syncing, progress in the status bar",

  "log.stale": "too old, server version kept; local version in the history",
  "log.conflict": "conflict, both versions in the text",
  "log.merged": "merged with a change from another device",
  "log.deleted": "deleted",
  "log.restored": "changed elsewhere, restored",
  "log.remoteDeleted": "deleted on another device",
  "log.error": "error: {msg}",

  "conflict.noRegion": "The cursor is not inside a conflict block",
  "conflict.noBlock": "Put the cursor into the block you want to keep",

  "pair.title": "Connect device",
  "pair.intro": "The approval page has opened in your browser. Check that it shows this code, then click “Allow”:",
  "pair.notOpened": "Didn't open? ",
  "pair.openLink": "Open link",
  "pair.waiting": "Waiting for approval …",
  "pair.connected": "Connected as “{device}”. The first sync runs in the background, progress in the status bar.",
  "pair.denied": "The request was denied.",
  "pair.expired": "The request has expired. Please connect again.",

  "settings.server": "Server",
  "settings.serverDesc": "e.g. https://sync.example.com",
  "settings.vault": "Vault",
  "settings.vaultDesc": "Name of the vault on the server",
  "settings.connected": "✓ Connected",
  "settings.connectedDesc": "as “{device}” · {status}",
  "settings.thisDevice": "this device",
  "settings.syncNow": "Sync now",
  "settings.disconnect": "Disconnect",
  "settings.connect": "Connect to server",
  "settings.connectDesc": "Opens a link. Sign in there and allow this device. No token to type.",
  "settings.connectButton": "Connect",

  "cmd.template": "Save settings as template for new devices",
  "settings.template": "Settings template",
  "settings.templateDesc": "Snapshot of this device's settings and plugins; new devices get it with the starter vault. Existing devices are never changed.",
  "tpl.title": "Settings template for new devices",
  "tpl.scanning": "Reading your settings …",
  "tpl.intro": "A one-time snapshot. New devices get it through the starter vault from the server's web interface. Your other devices are never changed. Window layout and osynced's own connection are never included.",
  "tpl.app": "Editor & app",
  "tpl.appDesc": "app.json",
  "tpl.appearance": "Appearance",
  "tpl.appearanceDesc": "theme, font size, CSS snippets",
  "tpl.core": "Core plugins",
  "tpl.coreDesc": "which are on, and their settings (daily notes, templates, …)",
  "tpl.hotkeys": "Hotkeys",
  "tpl.hotkeysDesc": "usually only useful on desktop",
  "tpl.plugins": "Community plugins",
  "tpl.pluginsDesc": "{n} enabled; choose each below. Obsidian updates them from the catalogue",
  "tpl.other": "Other files",
  "tpl.otherDesc": "unknown files in the config folder, often caches or indexes of plugins: {list}",
  "tpl.pluginSettingsOf": "↳ its settings",
  "tpl.secret": "may contain credentials",
  "tpl.desktopOnly": "desktop only",
  "tpl.total": "{n} files, {size}",
  "tpl.cancel": "Cancel",
  "tpl.save": "Save template",
  "tpl.saved": "Template saved ({n} files).",
  "tpl.serverTooOld": "The server does not support templates yet (update the osynced server).",
  "settings.fileTimes": "Send file times",
  "settings.fileTimesDesc": "Once: creation and change dates of all files, so the year graph on the server also shows the time before syncing. New files send theirs automatically.",
  "times.sending": "Sending file times …",
  "times.sent": "File times stored for {n} files.",
  "times.serverTooOld": "The server does not support file times yet (update the osynced server).",
  "activity.empty": "Nothing has been transferred since Obsidian started.",
  "activity.legend": "↑ uploaded · ↓ downloaded · ↕ merged · ✕ deleted · ⚠ conflict/error",
};

export type Key = keyof typeof en;

const de: Partial<Record<Key, string>> = {
  "cmd.sync": "Jetzt synchronisieren",
  "cmd.keepThis": "Konflikt: Block unter dem Cursor behalten",
  "cmd.keepAll": "Konflikt: alle Blöcke behalten (nur Marker entfernen)",

  "status.offline": "{name} ⚠ offline",
  "status.setup": "{name}: nicht verbunden",
  "status.checking": "prüfe {i}/{n}",
  "status.tooltip": "{name}: klicken für die letzten Aktionen",
  "status.downMany": "{name} ↓ {n} Dateien",

  "notice.needHttps": "{name}: Server-URL muss mit https:// beginnen",
  "notice.serverStatus": "{name}: Server antwortet {status}",
  "notice.stale": "{name}: {path}: lokale Version war zu alt, Server-Stand übernommen (deine Version liegt im Verlauf am Server)",
  "notice.conflict": "{name}: Konflikt in {path} (im Text markiert)",
  "notice.restored": "{name}: {path} wurde woanders geändert und wiederhergestellt",
  "notice.syncing": "{name}: Abgleich läuft, Fortschritt unten in der Statusleiste",

  "log.stale": "zu alt, Server-Stand übernommen; lokale Version im Verlauf",
  "log.conflict": "Konflikt, beide Versionen im Text",
  "log.merged": "mit Änderung von anderem Gerät zusammengeführt",
  "log.deleted": "gelöscht",
  "log.restored": "woanders geändert, wiederhergestellt",
  "log.remoteDeleted": "auf anderem Gerät gelöscht",
  "log.error": "Fehler: {msg}",

  "conflict.noRegion": "Cursor steht in keinem Konflikt-Block",
  "conflict.noBlock": "Cursor in den Block setzen, der bleiben soll",

  "pair.title": "Gerät verbinden",
  "pair.intro": "Im Browser hat sich die Freigabeseite geöffnet. Prüfe, ob dort dieser Code steht, und klicke „Zulassen“:",
  "pair.notOpened": "Nicht geöffnet? ",
  "pair.openLink": "Link öffnen",
  "pair.waiting": "Warte auf Freigabe …",
  "pair.connected": "Verbunden als „{device}“. Der erste Abgleich läuft im Hintergrund, Fortschritt unten in der Statusleiste.",
  "pair.denied": "Die Anfrage wurde abgelehnt.",
  "pair.expired": "Die Anfrage ist abgelaufen. Bitte neu verbinden.",

  "settings.serverDesc": "z. B. https://sync.example.com",
  "settings.vaultDesc": "Name des Vaults am Server",
  "settings.connected": "✓ Verbunden",
  "settings.connectedDesc": "als „{device}“ · {status}",
  "settings.thisDevice": "dieses Gerät",
  "settings.syncNow": "Jetzt synchronisieren",
  "settings.disconnect": "Trennen",
  "settings.connect": "Mit Server verbinden",
  "settings.connectDesc": "Öffnet einen Link. Dort meldest du dich an und lässt dieses Gerät zu. Kein Token zum Abtippen.",
  "settings.connectButton": "Verbinden",

  "cmd.template": "Einstellungen als Vorlage für neue Geräte speichern",
  "settings.template": "Einstellungs-Vorlage",
  "settings.templateDesc": "Momentaufnahme der Einstellungen und Plugins dieses Geräts; neue Geräte bekommen sie mit dem Start-Vault. Bestehende Geräte werden nie verändert.",
  "tpl.title": "Einstellungs-Vorlage für neue Geräte",
  "tpl.scanning": "Lese deine Einstellungen …",
  "tpl.intro": "Eine einmalige Momentaufnahme. Neue Geräte bekommen sie über den Start-Vault aus der Weboberfläche des Servers. Deine anderen Geräte werden nie verändert. Fensterlayout und die Verbindung von osynced kommen nie mit.",
  "tpl.app": "Editor & App",
  "tpl.appDesc": "app.json",
  "tpl.appearance": "Darstellung",
  "tpl.appearanceDesc": "Theme, Schriftgröße, CSS-Snippets",
  "tpl.core": "Core-Plugins",
  "tpl.coreDesc": "welche aktiv sind, und ihre Einstellungen (Tagesnotizen, Vorlagen, …)",
  "tpl.hotkeys": "Tastenkürzel",
  "tpl.hotkeysDesc": "meist nur am Desktop sinnvoll",
  "tpl.plugins": "Community-Plugins",
  "tpl.pluginsDesc": "{n} aktiv, unten einzeln wählbar. Obsidian aktualisiert sie über den Katalog",
  "tpl.other": "Sonstige Dateien",
  "tpl.otherDesc": "unbekannte Dateien im Config-Ordner, oft Caches oder Indizes von Plugins: {list}",
  "tpl.pluginSettingsOf": "↳ Einstellungen dazu",
  "tpl.secret": "enthält evtl. Zugangsdaten",
  "tpl.desktopOnly": "nur Desktop",
  "tpl.total": "{n} Dateien, {size}",
  "tpl.cancel": "Abbrechen",
  "tpl.save": "Vorlage speichern",
  "tpl.saved": "Vorlage gespeichert ({n} Dateien).",
  "tpl.serverTooOld": "Der Server kann noch keine Vorlagen (osynced-Server aktualisieren).",
  "settings.fileTimes": "Dateizeiten senden",
  "settings.fileTimesDesc": "Einmalig: Anlage- und Änderungsdatum aller Dateien, damit die Jahresgrafik am Server auch die Zeit vor dem Sync zeigt. Neue Dateien schicken ihre automatisch mit.",
  "times.sending": "Sende Dateizeiten …",
  "times.sent": "Dateizeiten für {n} Dateien gespeichert.",
  "times.serverTooOld": "Der Server kann noch keine Dateizeiten (osynced-Server aktualisieren).",
  "activity.empty": "Seit dem Start von Obsidian wurde noch nichts übertragen.",
  "activity.legend": "↑ hochgeladen · ↓ heruntergeladen · ↕ zusammengeführt · ✕ gelöscht · ⚠ Konflikt/Fehler",
};

const languages: Record<string, Partial<Record<Key, string>>> = { en, de };

/** Obsidian's UI language ("en", "de", "zh-TW", …). */
function detect(): string {
  const lang = getLanguage() || "en";
  return languages[lang] ? lang : languages[lang.split("-")[0]] ? lang.split("-")[0] : "en";
}

const current = languages[detect()];

export function t(key: Key, vars: Record<string, string | number> = {}): string {
  const text = current[key] ?? en[key];
  return text.replace(/\{(\w+)\}/g, (m, k: string) => (k === "name" ? NAME : k in vars ? String(vars[k]) : m));
}
