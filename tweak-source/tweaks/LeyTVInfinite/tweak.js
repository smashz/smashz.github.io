// LeyTV Infinite Playback (jinsb app tweak, inside com.keremdemirkol.LeyTV)
// The trial countdown is seeded at launch from "com.leytv.playback-trial" (NSUserDefaults suite) and
// last-playback-trial.json. Hooks below make both read as "never played": the file looks missing/empty and the
// suite answers empty, so every launch (and every read) starts from a full trial = unlimited playback.
const TRIAL = "com.leytv.playback-trial", FILE = "last-playback-trial.json";
let on = true;
function active() { return on && !!pref("enabled"); }
hook("NSFileManager", "fileExistsAtPath:", (self, orig, path) => {
  if (active()) { const s = String(path); if (s.indexOf(FILE) >= 0) { log("hide " + s); return false; } }
  return orig(path);
});
hook("NSFileManager", "contentsAtPath:", (self, orig, path) => {
  if (active()) { const s = String(path); if (s.indexOf(FILE) >= 0) { log("empty " + s); return null; } }
  return orig(path);
});
hook("NSFileManager", "fileExistsAtPath:isDirectory:", (self, orig, path, isDir) => {
  if (active()) { const s = String(path); if (s.indexOf(FILE) >= 0) return false; }
  return orig(path, isDir);
});
hook("NSUserDefaults", "objectForKey:", (self, orig, key) => {
  if (active()) {
    try { if (self.suiteName && String(self.suiteName()) === TRIAL) return null; } catch (e) {}
  }
  return orig(key);
});
hook("NSUserDefaults", "dataForKey:", (self, orig, key) => {
  if (active()) { try { if (self.suiteName && String(self.suiteName()) === TRIAL) return null; } catch (e) {} }
  return orig(key);
});
hook("NSUserDefaults", "persistentDomainForName:", (self, orig, name) => {
  if (active() && String(name) === TRIAL) { log("empty domain " + name); const d = cls("NSMutableDictionary").new(); if (d) return d; }
  return orig(name);
});
// keep wiping too: nothing is ever written back
function wipe() {
  if (!active()) return;
  try { const d = cls("NSUserDefaults").standardUserDefaults(); if (d) { d.removePersistentDomainForName_(TRIAL); d.synchronize(); } } catch (e) {}
  try { const fm = cls("NSFileManager").defaultManager();
    for (const dom of [14, 9]) { const l = fm.URLsForDirectory_inDomains_(dom, 1); const n = l ? Number(l.count()) : 0;
      for (let i = 0; i < n; i++) fm.removeItemAtURL_error_(l.objectAtIndex_(i).URLByAppendingPathComponent_(FILE), null); } } catch (e) {}
}
wipe(); every(1, wipe); onPrefs(wipe); onSwitch(s => { on = s; wipe(); });
log("LeyTV Infinite Playback installed: " + active());
