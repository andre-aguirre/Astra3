/**
 * Marks the link of the section being read. Positions are read from the page
 * on each frame rather than from observer events, so the mark is also right
 * after a jump, at the top of the page (none) and at the very end (the last).
 */
export function spy(links: HTMLAnchorElement[], onChange?: (link?: HTMLAnchorElement) => void) {
  const ids = [...new Set(links.map((a) => a.hash.slice(1)))];
  const sections = ids.map((id) => document.getElementById(id)).filter((s): s is HTMLElement => !!s);
  let current = '', queued = false;
  const update = () => {
    queued = false;
    const line = innerHeight * 0.35;
    const end = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
    const past = sections.filter((s) => s.getBoundingClientRect().top <= line);
    const id = (end && scrollY > 0 ? sections.at(-1) : past.at(-1))?.id ?? '';
    if (id === current) return;
    current = id;
    for (const a of links) {
      const on = a.hash.slice(1) === id;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    }
    onChange?.(links.find((a) => a.hash.slice(1) === id));
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
  update();
}
