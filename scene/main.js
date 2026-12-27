// The home page: a cake slider that turns into one long scroll story. One canvas stays on screen for both.
import * as T from 'three';
import { cake, light, stand, plate, M, cl, ss, mix, TAU, curl as curlM } from './cake.js';
import { KIND, makeCake } from './cakes.js';
const PI = Math.PI, back = (k) => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2, calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const SIZE = { rasp: 2.5, blue: 2, mint: 1.15, cherry: 1.9, pearl: 3.4, lemon: 1.7, shard: .95, hazel: 2.5, curl: 1.9, macaron: 1.8, candle: 1.15, fig: 1.7 };
const SPOT = [[-.70, .34, -1], [-.54, -.10, .6], [.62, .50, -1.6], [.76, .06, .2], [.36, -.62, .8], [-.26, .80, -1.2], [.42, .84, -.8], [-.88, -.02, .3]];
const FALL = [['curl', -.60, .66, -1, 2], ['curl', .66, .50, -.6, 2.3], ['curl', .78, -.42, .4, 2.1], ['curl', .30, .86, -2.4, 1.7], ['curl', .44, .02, -2.6, 1.7]].map((v) => [3, ...v]).concat([['rasp', -.62, .62, -.8, 2.5], ['rasp', .72, .44, -.3, 3], ['mint', -.50, .22, -1, 1.3], ['rasp', .82, -.46, .6, 2.8], ['blue', .52, -.04, -1.4, 2.1], ['blue', -.40, .80, -1.5, 2], ['mint', .50, .82, -1, 1.3], ['rasp', .46, -.84, .8, 2.2], ['blue', -.84, .30, .2, 2]].map((v) => [4, ...v]));

/** Shape of the piped cream edge that wipes from one slide to the next. */
function edge(x, w, h, side, shift) { const n = w < h ? 8 : 7, s = h / n, r = s / 2; let d = side > 0 ? `M${w + 400} -${s * 2}L${x} -${s * 2}` : `M-400 -${s * 2}L${x} -${s * 2}`; let y = -s * 2 + shift * s; d += `L${x} ${y}`; for (let i = 0; i < n + 4; i++) { y += s; d += `A${r * .92} ${r} 0 0 ${side > 0 ? 0 : 1} ${x} ${y}`; } return d + (side > 0 ? `L${w + 400} ${y}Z` : `L-400 ${y}Z`); }

export function mount(root, slides, recipes, onSlide) {
  const $$ = (s) => [...root.querySelectorAll(s)], view = root.querySelector('.stage'), faces = $$('.face'), wash = root.querySelector('.wash'), secs = $$('.sc'), tags = $$('.tag');
  const R = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' }); R.toneMapping = T.NeutralToneMapping; R.shadowMap.enabled = true; view.prepend(R.domElement);
  const S = new T.Scene(); light(R, S); const C = new T.PerspectiveCamera(26, 1, .1, 60); C.position.z = 9;
  const rig = new T.Group(), tilt = new T.Group(), ck = cake(), [A, B] = ck.userData.parts; tilt.add(ck); rig.add(tilt); S.add(rig);
  const st = stand(), pl = plate(); ck.add(st, pl);
  const N = 40, strG = new T.CylinderGeometry(1, 1, 1, 24, N, true), str = new T.Mesh(strG, M.choc); str.castShadow = true; S.add(str);
  const floor = new T.Mesh(new T.PlaneGeometry(14, 14), new T.ShadowMaterial({ opacity: .24, color: '#7a1230' })); floor.rotation.x = -PI / 2; floor.receiveShadow = true; ck.add(floor);
  // the other slides are made one by one while the visitor looks at the first
  const show = slides.map(() => null), FLO = []; let dead = false;
  const float = (kind, x, y, z, s, sec, slide, i) => { const o = kind === 'curl' ? new T.Group().add(curlM()) : KIND[kind](kind === 'candle' ? '#e8436a' : kind === 'pearl' ? '#fff3dc' : undefined, i); o.visible = false; S.add(o); FLO.push({ o, x, y, z, s, sec, slide, i, w: slide ? 0 : 1 }); };
  const near = (n) => SPOT.forEach((p, i) => { const k = slides[n].near[i % 3]; float(k, ...p, SIZE[k] * (i % 2 ? .86 : 1.05), 1, n, i); }); near(0); FALL.forEach(([sec, k, ...v], i) => float(k, ...v, sec, 0, i));
  const make = (n) => { if (!n || show[n]) return; const g = new T.Group(), t = new T.Group(), m = makeCake(recipes[n], { det: .62 }), r = m.userData.r; m.position.y = -(m.userData.h * .5 + .06); t.add(m); g.add(t); const heart = recipes[n].shape === 'heart'; g.userData = { t, tip: heart ? .82 : .42, k: Math.min(1.06 / r, 1.2) * (recipes[n].body === 'cheese' ? 1.08 : 1), heart, flames: m.userData.flames }; g.visible = false; S.add(g); show[n] = g; near(n); };
  let q = 1; const idle = window.requestIdleCallback ?? ((f) => setTimeout(f, 60)); const nextMake = () => { if (dead || q >= slides.length) return; make(q++); idle(nextMake); }; setTimeout(() => idle(nextMake), 350);

  let W, H, w, h, wide, top = [0, 1, 2, 3, 4];
  const size = () => { w = view.clientWidth; h = view.clientHeight; wide = w / h > 1; R.setPixelRatio(Math.min(devicePixelRatio, w > 1600 ? 1.5 : 1.75)); R.setSize(w, h, false); C.aspect = w / h; C.updateProjectionMatrix(); H = 2 * C.position.z * Math.tan(13 * PI / 180); W = H * C.aspect; top = secs.map((s) => s.offsetTop / innerHeight); };
  const ro = new ResizeObserver(size); ro.observe(view); size();

  // ---------- slider ----------
  let sel = 0, was = 0, dir = 1, k = 1, wait = null, swipe = 0;
  const paint = () => { faces.forEach((f, i) => { const now = i === sel, old = i === was && k < 1; f.style.visibility = now || old ? 'visible' : 'hidden'; f.style.zIndex = now ? 2 : 0; if (!now || k >= 1) f.style.clipPath = ''; }); wash.style.visibility = k < 1 ? 'visible' : 'hidden'; };
  function go(n, d = 0) { n = (n + slides.length) % slides.length; if (n === sel) return; if (k < 1) { wait = [n, d]; return; } make(n); dir = d || (n > sel ? 1 : -1); was = sel; sel = n; k = calm() ? 1 : 0; paint(); onSlide(n); }
  paint();

  let spin = .5, time = 0, p = 0; const v = new T.Vector3(), X1 = new T.Vector3(1, 0, 0);
  function draw(dt) {
    time += dt; const [, a2, a3, a4, a5] = top;
    if (p > .16 && sel) go(0, -1);
    if (k < 1) { k = Math.min(1, k + dt / 1.15); const e = k < .5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2, s = h / (w < h ? 8 : 7), x = dir > 0 ? mix(w + s, -s, e) : mix(-s, w + s, e); faces[sel].style.clipPath = `path('${edge(x, w, h, dir, 0)}')`; wash.style.clipPath = `path('${edge(x - dir * s * .72, w, h, dir, .5)}')`; if (k >= 1) { paint(); if (wait) { const n = wait; wait = null; go(...n); } } }
    const ke = ss(k, .04, .96), at = (n) => (n === sel ? (1 - ke) * dir : n === was && k < 1 ? -ke * dir : 9), home = 1 - ss(p, .1, .7);
    // each cake swings in along a curve from the side, and leaves the same way
    const place = (d) => ({ x: d * W * (wide ? .86 : 1.3), y: Math.abs(d) ** 1.5 * .5, z: -Math.abs(d) * 2.4, r: d * 2.6 });
    const end = ss(p, a5 - .75, a5 + .02); spin += dt * .42 * (1 - ss(p, a5 - 1, a5 - .4));
    const fit = wide ? Math.min(1, W / 6) : Math.min(1, W / 2.55), hy = wide ? .06 : .3;
    show.forEach((g, n) => { if (!g) return; const d = at(n); g.visible = Math.abs(d) < 1 && home > .02; if (!g.visible) return; const o = place(d); g.position.set(o.x, hy + o.y + Math.sin(time * 1.1) * .035 + (1 - home) * 3, o.z); g.scale.setScalar(fit * g.userData.k * (wide ? 1 : .8)); g.rotation.set(g.userData.tip, 0, -.05 - d * .1); g.userData.t.rotation.y = g.userData.heart ? Math.sin(time * .5) * .35 + o.r : time * .42 + o.r; g.userData.flames.forEach((f, i) => { f.scale.set(1 + .1 * Math.sin(time * 13 + i), 1 + .16 * Math.sin(time * 9 + i * 2), 1); f.rotation.z = Math.sin(time * 5 + i) * .08; }); });

    // ---------- the story ----------
    const d0 = at(0), o0 = Math.abs(d0) < 1 ? place(d0) : null; rig.visible = !!o0 || p > .7;
    const open = ss(p, a2 - .62, a2 + .12) * (1 - ss(p, a3 - .62, a3 - .02)), lift = ss(p, a3 - .72, a3 - .12), strip = p < a3 + .02, pour = strip ? 1 : cl((p - a3 - .06) / .86), dress = cl((p - a4 + .42) / 1.12);
    const goal = -.82, turn = spin + p * 1.5; let ry = turn; if (end > 0) { const d = ((goal - turn) % TAU + TAU * 1.5) % TAU - PI; ry = turn + d * end; }
    const sc = fit * mix(mix(1, wide ? .74 : .7, open), wide ? .86 : .66, end) * (wide ? 1 : mix(.8, .9, ss(p, .1, .7))), o = o0 ?? { x: 0, y: 0, z: 0, r: 0 }, cx = (wide ? mix(0, -W * .205, end) : -.16 * end) + o.x, cy = (wide ? mix(hy, -.05, end) : mix(mix(hy, .12, ss(p, .1, .7)), H * .2, end)) + open * .2 + o.y, bob = Math.sin(time * 1.1) * .035 * (1 - end);
    rig.position.set(cx, cy + bob, o.z); rig.scale.setScalar(sc);
    tilt.rotation.set(mix(mix(.40, .20, open), .30, end) + .05 * Math.sin(p * 2.2) * (1 - end), 0, (1 - end) * (.07 * Math.sin(p * 2.6) - .05)); ck.rotation.y = ry + o.r; ck.position.y = -.62;
    const gap = [0, .34, .62, .98, 1.26, 1.36], cut = ss(p, a5, a5 + .72);
    if (rig.visible) [A, B].forEach((c, n) => {
      c.F.forEach((f, i) => { f.position.y = open * gap[i] - open * 1.16 + (i === 5 ? lift * lift * (p < a3 ? 5 : 0) : 0); f.rotation.y = open * (i % 2 ? -.22 : .18); f.rotation.z = open * .035 * (i % 2 ? 1 : -1); });
      const kk = strip ? 1 - Math.round(open * 24) / 24 * .42 : pour; if (c.k !== kk) { c.k = kk; c.go.userData.min = strip && kk < 1 ? mix(.015, .875, cl((1 - kk) / .42)) : undefined; c.go.userData.set(kk); } c.F[5].visible = strip ? lift < .98 : kk > .004;
      const base = open * (gap[5] + .36) - open * 1.16;
      c.top.forEach(({ s, r, m, i, home: hm }) => [s, r, m].forEach((ob, j) => { let y = base * (1 + .12 * j), z = 1, rr = 0, on = true; if (strip) { y += lift * lift * 5 + open * (j * .12); on = lift < .98; } else { const d = cl((dress - (j ? .36 : 0) - i * .045) / (j ? .26 : .2)); if (j === 0) { z = back(d); on = d > .01; } else { y = d >= 1 ? 0 : (1 - d * d) * 3.4 * (j === 2 ? 1.15 : 1); rr = (1 - d) * 6; on = d > .001; } } ob.visible = on; ob.position.set(hm[j].x, hm[j].y + y, hm[j].z); ob.scale.setScalar(Math.max(.001, z) * (j === 1 ? .9 : 1)); if (j) ob.rotation.z = (ob.userData.z ??= ob.rotation.z) + rr; }));
      c.bb.forEach(({ o: ob, home: hm, i }) => { let y = base * 1.05, on = true; if (strip) { y += lift * lift * 5; on = lift < .98; } else { const d = cl((dress - .55 - i * .018) / .24); y = (1 - d * d) * 3.6; on = d > .001; } ob.visible = on; ob.position.set(hm.x, hm.y + y, hm.z); });
    });
    const px = wide ? 1.52 : 1.3; B.g.position.set(cut * px, Math.sin(cut * PI) * .3 - .545 * ss(p, a5 + .45, a5 + .75), 0);
    const land = ss(p, a5 - .55, a5); st.visible = pl.visible = p > a5 - .8; st.position.y = -(1 - land) * 2.6; pl.position.set(px + .52, -.62 - (1 - land) * 2.6, 0); pl.scale.setScalar(.98); floor.position.y = -.625; floor.visible = land > .98;
    // poured chocolate
    const TY = 1.13 - .62, flow = strip ? 0 : ss(p, a3 - .16, a3 + .06), stop = ss(p, a3 + .74, a3 + .95), py = cy + TY * sc; str.visible = flow > 0 && stop < 1;
    if (str.visible) { const y0 = H / 2 + .4, yb = mix(y0, py, flow), yt = mix(y0, py, stop), P = strG.attributes.position; for (let j = 0; j <= N; j++) { const y = mix(yt, yb, j / N), r = (.075 + .085 * Math.exp(-(y - py) / .13) + .012 * Math.sin(y * 5 + time * 7)) * sc, ox = .03 * Math.sin(y * 2.2 - time * 3) * (1 - Math.exp(-(y - py) * 2)); for (let i = 0; i <= 24; i++) { const u = i / 24 * TAU; P.setXYZ(j * 25 + i, cx + ox + Math.cos(u) * r, y, Math.sin(u) * r + .12); } } P.needsUpdate = true; strG.computeVertexNormals(); }
    // ingredients in the air
    FLO.forEach((f) => { const { o: ob, x, y, z, s, sec, i } = f; if (sec === 1) f.w += ((f.slide === sel && (k > .35 || f.slide === was) ? 1 : 0) - f.w) * (1 - Math.exp(-dt * 5));
      const c = sec === 1 ? p : sec === 3 ? p - a3 - .38 : p - a4 - .3, vis = (sec === 1 ? 1 - ss(p, .32, .95) : ss(c, -.75, -.15) * (1 - ss(c, .55, 1.05))) * (sec === 1 ? f.w : 1); ob.visible = vis > .02; if (!ob.visible) return; if (!wide && (i % 3 === 2 || y < -.4 || i === 7)) { ob.visible = false; return; }
      const d = (9 - z) / 9; ob.position.set(x * W / 2 * d * (1 + (1 - vis) * .7), (wide ? y : y * .82 + .1) * H / 2 * d + c * (1.1 + .5 * ((i * 7) % 5) / 5) * .9 + Math.sin(time * .9 + i * 2) * .06, z); ob.rotation.set(.35 + .5 * Math.sin(i * 2 + time * .5), i * 2 + time * .45 + c * 2, .5 * Math.sin(i * 3 + time * .4) + c * .5); ob.scale.setScalar(s * vis * (wide ? .95 : .62)); });
    // labels follow the open layers
    if (tags.length) { const lab = ss(p, a2, a2 + .25) * (1 - ss(p, a3 - 1.02, a3 - .9)); tags.forEach((t) => { if (!wide || lab < .01) { t.style.opacity = 0; return; } const L = +t.dataset.l, right = t.classList.contains('r'); v.set(0, [.15, .35, .55, .75, .95, 1.1][L] + A.F[L].position.y + ck.position.y, 0).applyAxisAngle(X1, tilt.rotation.x).multiplyScalar(sc); const X = (cx / W + .5) * w, Y = (.5 - (v.y + cy + bob) / H) * h, off = sc * 1.18 / W * w + w * .085; t.style.opacity = lab; t.style.transform = right ? `translate(${X + off + (1 - lab) * 30}px,${Y - 22}px)` : `translate(calc(${X - off - (1 - lab) * 30}px - 100%),${Y - 22}px)`; }); }
    R.render(S, C);
  }
  let raf = 0, last = 0, seen = false, hand = false; const scroll = () => -root.getBoundingClientRect().top / innerHeight;
  const tick = (n) => { raf = seen ? requestAnimationFrame(tick) : 0; if (hand) return; const dt = last ? Math.min(.05, Math.max(0, (n - last) / 1000)) : 0; last = n; const to = scroll(); p = calm() || Math.abs(to - p) > 3 ? to : mix(p, to, 1 - Math.exp(-dt * 9)); draw(dt); };
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !raf) { last = 0; raf = requestAnimationFrame(tick); } }); io.observe(root); p = scroll(); R.compile(S, C); draw(0);
  // sideways swipe on a phone
  const down = (e) => { swipe = e.touches ? e.touches[0].clientX : 0; }, up = (e) => { const d = (e.changedTouches?.[0].clientX ?? 0) - swipe; if (Math.abs(d) > 55 && p < .15) go(sel + (d < 0 ? 1 : -1), d < 0 ? 1 : -1); }; root.addEventListener('touchstart', down, { passive: true }); root.addEventListener('touchend', up, { passive: true });
  // for filming: draws one exact moment
  window.__home = { pose(q2, dt = 0) { hand = true; p = q2; draw(dt); }, free() { hand = false; }, go, ready: () => show.slice(1).every(Boolean) };
  return { go, end() { dead = true; seen = false; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); root.removeEventListener('touchstart', down); root.removeEventListener('touchend', up); R.dispose(); R.domElement.remove(); delete window.__home; } };
}
