/** One switch for everything that moves by itself. Figures that move carry the button (MotionButton.astro), and the star field follows it. */
type Listener = (on: boolean) => void;
const listeners = new Set<Listener>();
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
let on = !reduced;
export const moving = () => on;
export function setMoving(next: boolean) {
  on = next;
  document.documentElement.toggleAttribute('data-still', !on);
  listeners.forEach((f) => f(on));
}
/** Calls back at once with the current state, then on every change. */
export function onMoving(f: Listener) { listeners.add(f); f(on); }
