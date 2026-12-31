// LeyTV Infinite Playback (jinsb app tweak, runs inside com.keremdemirkol.LeyTV)
// The playback trial is kept in the NSUserDefaults suite "com.leytv.playback-trial". While the switch is on the
// suite is wiped every second, so the trial never remembers any used time (it always starts fresh = unlimited).
const TRIAL = "com.leytv.playback-trial";
let on = true;
function wipe() {
  if (!on || !pref("enabled")) return;
  try {
    const d = cls("NSUserDefaults").standardUserDefaults();
    if (!d) return;
    d.removePersistentDomainForName_(TRIAL);
    d.synchronize();
  } catch (e) { log("wipe: " + e); }
}
wipe();
every(1, wipe);
onPrefs(wipe);
onSwitch(s => { on = s; wipe(); });
