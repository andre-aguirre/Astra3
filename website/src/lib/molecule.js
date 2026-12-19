// Hero visual: the Cα trace of a real structure (see trace-data.json and
// scripts/make-trace.mjs), drawn as a depth-sorted tube on a 2D canvas.
import TRACE from './trace-data.json';

/* Centred and scaled to a unit sphere. ss: 1 helix, 2 strand, 0 coil. */
function makeTrace(){
  const pts = TRACE.ca.map((p, i) => ({ p: [...p], ss: TRACE.ss[i] || 0 }));
  const c = [0,1,2].map(k => pts.reduce((s,q)=>s+q.p[k],0)/pts.length);
  pts.forEach(q => q.p = q.p.map((x,k)=>x-c[k]));
  const R = Math.max(...pts.map(q => Math.hypot(...q.p)));
  pts.forEach(q => q.p = q.p.map(x => x/R));
  return pts;
}
export function initMolecule(cv, reduceMotion){
  const ctx = cv.getContext('2d'); const pts = makeTrace(); const N = pts.length;
  let W=0, H=0, raf=0, last = performance.now(), t = reduceMotion ? 0.6 : 0, playing = !reduceMotion, mx = 0, my = 0, visible = true;
  const dpr = Math.min(2, devicePixelRatio || 1);
  function size(){ const r = cv.getBoundingClientRect(); W = r.width; H = r.height; cv.width = W*dpr; cv.height = H*dpr; ctx.setTransform(dpr,0,0,dpr,0,0); if (!playing) frame(last); }
  function frame(now){
    if (playing) t += Math.min(now - last, 100)/1000;
    last = now;
    const ay = t*0.16 + scrollY*0.0022 + mx*0.35, ax = -0.35 + my*0.25 + Math.sin(t*0.1)*0.08;
    const cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax);
    const S = Math.min(W,H)*0.46, ox = W/2, oy = H/2;
    const P = pts.map((q,i) => { let [x,y,z] = q.p; let x1 = x*cy + z*sy, z1 = -x*sy + z*cy; let y1 = y*cx - z1*sx, z2 = y*sx + z1*cx;
      const f = 1/(1.9 - z2*0.55); return { x: ox + x1*S*f*1.6, y: oy + y1*S*f*1.6, z: z2, i }; });
    ctx.clearRect(0,0,W,H);
    // smooth tube: a quadratic from the midpoint before each Cα to the midpoint after it, depth-sorted
    const mid = (a,b) => ({ x:(a.x+b.x)/2, y:(a.y+b.y)/2, z:(a.z+b.z)/2 });
    const segs = [];
    for (let i=1;i<N-1;i++) segs.push({ a: mid(P[i-1],P[i]), c: P[i], b: mid(P[i],P[i+1]), i, z: P[i].z });
    segs.sort((u,v) => u.z - v.z);
    ctx.lineCap = 'round';
    for (const g of segs){
      const d = (g.z+1)/2;
      const ss = pts[g.i].ss;
      ctx.strokeStyle = `rgba(163,169,179,${(0.25 + d*0.75).toFixed(3)})`;
      ctx.lineWidth = (ss === 1 ? 4.4 : ss === 2 ? 3.4 : 1.8) + d*3;
      ctx.beginPath(); ctx.moveTo(g.a.x,g.a.y); ctx.quadraticCurveTo(g.c.x,g.c.y,g.b.x,g.b.y); ctx.stroke();
    }
    // Cα beads, faint
    for (const q of P){ const d=(q.z+1)/2; ctx.fillStyle = `rgba(255,255,255,${(d*0.5).toFixed(3)})`; ctx.beginPath(); ctx.arc(q.x,q.y,0.8+d*1.2,0,7); ctx.fill(); }
    // termini, in Astra3's green (N) and red (C)
    [[P[0],'N','#3ECF6A'],[P[N-1],'C','#EF4B3F']].forEach(([q,l,col]) => {
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(q.x,q.y,6,0,7); ctx.fill();
      ctx.font = '500 14px "IBM Plex Mono", monospace'; ctx.fillStyle = '#EDEFF2'; ctx.fillText(l, q.x+10, q.y-9);
    });
    if (playing && visible) raf = requestAnimationFrame(frame);
  }
  const run = () => { cancelAnimationFrame(raf); if (playing && visible) raf = requestAnimationFrame(frame); };
  size(); const ro = new ResizeObserver(size); ro.observe(cv);
  const vis = new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); });
  vis.observe(cv);
  const fine = matchMedia('(pointer:fine)').matches;
  const mm = e => { mx = (e.clientX/innerWidth - .5); my = (e.clientY/innerHeight - .5); };
  if (fine && !reduceMotion) addEventListener('pointermove', mm, { passive:true });
  raf = requestAnimationFrame(frame);
  return { play(on) { playing = on; last = performance.now(); run(); } };
}

