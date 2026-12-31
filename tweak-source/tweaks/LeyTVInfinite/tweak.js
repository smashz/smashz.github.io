// LeyTV Infinite Playback (jinsb app tweak, runs inside com.keremdemirkol.LeyTV)
// The playback trial lives in the NSUserDefaults suite "com.leytv.playback-trial" AND in the file
// last-playback-trial.json (Library/Application Support, Documents or Library). While the switch is on both are
// wiped every second so the trial never remembers used time (always fresh = unlimited playback).
const TRIAL = "com.leytv.playback-trial";
const FILE = "last-playback-trial.json";
let on = true;
function wipe() {
  if (!on || !pref("enabled")) return;
  try { const d = cls("NSUserDefaults").standardUserDefaults(); if (d) { d.removePersistentDomainForName_(TRIAL); d.synchronize(); } } catch (e) { log("defaults: " + e); }
  try {
    const fm = cls("NSFileManager").defaultManager();
    const dirs = fm.URLsForDirectory_inDomains_(14, 1);        // NSApplicationSupportDirectory, NSUserDomainMask
    const dirs2 = fm.URLsForDirectory_inDomains_(9, 1);        // NSDocumentDirectory
    for (const list of [dirs, dirs2]) {
      const n = list ? Number(list.count()) : 0;
      for (let i = 0; i < n; i++) {
        const u = list.objectAtIndex_(i).URLByAppendingPathComponent_(FILE);
        fm.removeItemAtURL_error_(u, null);
      }
    }
  } catch (e) { log("file: " + e); }
}
wipe();
every(1, wipe);
onPrefs(wipe);
onSwitch(s => { on = s; wipe(); });
