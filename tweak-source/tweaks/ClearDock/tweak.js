// ClearDock - the dock's platter carries the glass, and its image view is the shadow. SpringBoard has its own
// methods to take the glass off a view and to put it back.
function apply(on) {
  for (const platter of views("SBFloatingDockPlatterView")) {
    const clear = on && !!pref("background");
    whenGone(platter, "sbh_applyDockGlass", 0);         // SpringBoard puts both back by itself if the app goes away
    if (platter.sbh_hasGlass() === clear) clear ? platter.sbh_removeGlass() : platter.sbh_applyDockGlass();
    for (const part of platter.subviews()) {
      if (String(part.class()) !== "UIImageView") continue;
      const hidden = on && !!pref("shadow");
      whenGone(part, "setHidden:", 0);
      if (part.isHidden() !== hidden) part.setHidden_(hidden);
    }
  }
}
let on = true;
apply(on);
onPrefs(() => apply(on));
onSwitch(state => { on = state; apply(on); });
every(5, () => apply(on));                              // a dock that was made later (another display, a rotation)
