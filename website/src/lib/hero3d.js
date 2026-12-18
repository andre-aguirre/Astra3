// Hero visual: real structures drawn as cartoons with 3Dmol.js, the same
// library Astra3's own viewer uses. The library and the coordinate files are
// served from this site (public/vendor, public/models), so nothing is
// requested from anywhere else. Coordinates are backbone-only copies of the
// PDB entries with their helix and sheet records.
export const STRUCTURES = [
  // The 1ERJ and 3FXI copies are rigidly rotated (no mirroring) so each
  // faces the viewer broadside. zoom < 1 leaves a margin so a structure
  // never reaches the captions while it turns.
  { id: '1ERJ', name: 'Tup1 WD40 domain', file: 'models/1erj-c.pdb', axis: 'z', speed: 0.35, zoom: 0.96 },
  { id: '1AKE', name: 'Adenylate kinase', file: 'models/1ake-a.pdb', axis: 'y', speed: 0.45, zoom: 0.9 },
  { id: '3FXI', name: 'TLR4 and MD-2', file: 'models/3fxi.pdb', axis: 'y', speed: 0.4, zoom: 0.95 },
];
// Astra3's render colours: grey chains, green N-terminus, red C-terminus.
const GREY = '#a3a9b3', N_COLOUR = '#3ecf6a', C_COLOUR = '#ef4b3f', WINDOW = 10;
const HOLD_MS = 14000, FADE_MS = 260;

function webglAvailable() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); }
  catch { return false; }
}

function loadScript(src) {
  return new Promise((resolve, reject) => {
    if (window.$3Dmol) return resolve();
    const s = document.createElement('script');
    s.src = src; s.async = true; s.onload = () => resolve(); s.onerror = reject;
    document.head.appendChild(s);
  });
}

function styleModel(viewer, model) {
  viewer.setStyle({}, { cartoon: { color: GREY, thickness: 0.35 } });
  const chains = {};
  for (const a of model.selectedAtoms({})) {
    const c = chains[a.chain] || (chains[a.chain] = { min: Infinity, max: -Infinity });
    c.min = Math.min(c.min, a.resi); c.max = Math.max(c.max, a.resi);
  }
  for (const [chain, { min, max }] of Object.entries(chains)) {
    viewer.setStyle({ chain, resi: `${min}-${min + WINDOW - 1}` }, { cartoon: { color: N_COLOUR, thickness: 0.35 } });
    viewer.setStyle({ chain, resi: `${max - WINDOW + 1}-${max}` }, { cartoon: { color: C_COLOUR, thickness: 0.35 } });
  }
}

/**
 * Resolves to null when the viewer cannot run, so the caller can fall back.
 * Otherwise { select(i), toggle() }. Structures change by themselves until the
 * visitor picks one or pauses; after that the choice is theirs.
 */
export async function initHero3D(host, { base, playing, onShow, onPlay }) {
  if (!webglAvailable()) return null;
  const cache = {};
  const load = async (file) => {
    if (cache[file]) return cache[file];
    const res = await fetch(base + file);
    if (!res.ok) throw new Error(`${file}: ${res.status}`);
    return (cache[file] = await res.text());
  };
  let viewer, index = 0, visible = true, spinning = false, dragging = false, timer = 0, turn = 0;

  const spin = () => {
    const want = playing && visible && !dragging;
    const s = STRUCTURES[index];
    if (want) viewer.spin(s.axis, s.speed); else if (spinning) viewer.spin(false);
    spinning = want;
  };
  const draw = (text, i) => {
    viewer.clear();
    styleModel(viewer, viewer.addModel(text, 'pdb'));
    viewer.zoomTo();
    viewer.zoom(STRUCTURES[i].zoom);
    viewer.render();
    index = i;
  };
  // Only the latest request draws, so quick clicks never leave an old structure up.
  async function show(i) {
    const mine = ++turn;
    onShow(i);
    host.classList.remove('ready');
    try {
      const [text] = await Promise.all([load(STRUCTURES[i].file), new Promise((r) => setTimeout(r, FADE_MS))]);
      if (mine !== turn) return;
      draw(text, i);
      spin();
    } catch { if (mine === turn) onShow(index); }
    if (mine === turn) host.classList.add('ready');
  }

  try {
    const [text] = await Promise.all([load(STRUCTURES[0].file), loadScript(`${base}vendor/3Dmol-min.js`)]);
    viewer = window.$3Dmol.createViewer(host, { backgroundAlpha: 0, antialias: true, cartoonQuality: 12 });
    viewer.setBackgroundColor(0x000000, 0);
    draw(text, 0);
  } catch { return null; }
  host.classList.add('ready');
  onPlay(playing);
  spin();

  const stopTour = () => clearInterval(timer);
  if (playing) timer = setInterval(() => { if (visible && playing && !dragging && !document.hidden) show((index + 1) % STRUCTURES.length); }, HOLD_MS);

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; spin(); }).observe(host);
  new ResizeObserver(() => { viewer.resize(); viewer.render(); }).observe(host);
  // Dragging turns the structure. The wheel is kept from the viewer, whose
  // zoom would otherwise trap the page's scroll.
  host.addEventListener('wheel', (e) => e.stopImmediatePropagation(), { capture: true, passive: true });
  host.addEventListener('pointerdown', () => { dragging = true; stopTour(); spin(); });
  for (const end of ['pointerup', 'pointercancel', 'blur']) addEventListener(end, () => { if (dragging) { dragging = false; spin(); } });

  return {
    select(i) { stopTour(); if (i !== index || !host.classList.contains('ready')) show(i); },
    toggle() { playing = !playing; stopTour(); onPlay(playing); spin(); },
  };
}
