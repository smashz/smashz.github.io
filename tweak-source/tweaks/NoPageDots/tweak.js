// NoPageDots
function apply(hide) {
  for (const dots of views("SBIconListPageControl")) {
    whenGone(dots, "setHidden:", 0);
    if (dots.isHidden() !== hide) dots.setHidden_(hide);
  }
}
let on = true;
apply(on);
onSwitch(state => { on = state; apply(on); });
every(5, () => apply(on));
