// Smaller 3D views: one cake on a turntable, and the cake counter on the order page.
import * as T from 'three';
import { cl, light, mix, plate, ss, stand, TAU } from './cake.js';
import { drop, makeCake } from './cakes.js';
export const PI = Math.PI, back = (k) => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2, near = (a, b, dt, s = 6) => a + (b - a) * (1 - Math.exp(-dt * s));
/** A canvas that only draws while it is on screen. */
export function stage(el, build, draw, fov = 24) {
  const r = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' }), scene = new T.Scene(), cam = new T.PerspectiveCamera(fov, 1, .1, 90); r.toneMapping = T.NeutralToneMapping; r.shadowMap.enabled = true; el.append(r.domElement);
  const key = light(r, scene), x = build(scene, cam, key) ?? {}; let raf = 0, last = 0, time = 0, seen = false, W = 1, H = 1;
  const size = () => { W = el.clientWidth || 1; H = el.clientHeight || 1; r.setPixelRatio(Math.min(devicePixelRatio, 1.75)); r.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); }, ro = new ResizeObserver(size); ro.observe(el); size();
  const one = (dt) => { time += dt; draw({ ...x, scene, cam, key, W, H, dt, time }); r.render(scene, cam); };
  const tick = (n) => { raf = seen ? requestAnimationFrame(tick) : 0; if (el.__hand) return; const dt = last ? Math.min(.05, Math.max(0, (n - last) / 1000)) : 0; last = n; one(dt); };
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !raf) { last = 0; raf = requestAnimationFrame(tick); } }, { rootMargin: '120px' }); io.observe(el); el.__step = (dt) => { el.__hand = true; one(dt); };
  return () => { seen = false; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); r.dispose(); r.domElement.remove(); };
}
const shadowFloor = (o = .2, c = '#5a1024') => { const f = new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShadowMaterial({ opacity: o, color: c })); f.rotation.x = -PI / 2; f.receiveShadow = true; return f; };
export const flicker = (list, time) => list.forEach((f, i) => { f.scale.set(1 + .1 * Math.sin(time * 13 + i), 1 + .16 * Math.sin(time * 9 + i * 2), 1); f.rotation.z = Math.sin(time * 5 + i) * .08; });
/** Turns the cake when the visitor drags it. */
function drag(el, s) { let x = 0, on = false; const d = (e) => { on = true; x = e.clientX; el.setPointerCapture?.(e.pointerId); }, m = (e) => { if (!on) return; s.spin += (e.clientX - x) * .009; s.push = (e.clientX - x) * .009; x = e.clientX; s.held = 1; }, u = () => { on = false; }; el.addEventListener('pointerdown', d); el.addEventListener('pointermove', m); el.addEventListener('pointerup', u); el.addEventListener('pointercancel', u); return () => { el.removeEventListener('pointerdown', d); el.removeEventListener('pointermove', m); el.removeEventListener('pointerup', u); el.removeEventListener('pointercancel', u); }; }

/**
 * One cake on its stand. state = { recipe, cut, face } and may change at any time.
 * A new recipe drops in where the old one was. `face` keeps the writing towards the visitor.
 */
export function mountCake(el, state) {
  const fit = el.closest('.product-art,.design-art,.wed-art,.status-art') ? .735 : 1; let now = '', cur = null, old = null, wait = 0, size = 1.13, r = 1; const s = { spin: 0, push: 0, held: 0 }; const undo = drag(el, s);
  const make = () => { const c = new T.Group(), can = state.cut && !['cup', 'bundt', 'loaf'].includes(state.recipe.body) && state.recipe.shape !== 'heart', a = makeCake(state.recipe, { part: can ? 'cut' : 'whole', det: .8 }); c.add(a); c.userData = { ...a.userData, a, at: 0 }; if (can) { const b = makeCake(state.recipe, { part: 'slice', det: .8 }); c.add(b); c.userData.b = b; } return c; };
  const end = stage(el, (scene, cam, key) => { const g = new T.Group(), sd = stand(), pt = plate(); g.add(sd); scene.add(g, pt); const f = shadowFloor(); f.position.y = -.625; scene.add(f); key.shadow.camera.left = key.shadow.camera.bottom = -4; key.shadow.camera.right = key.shadow.camera.top = 4; key.shadow.camera.updateProjectionMatrix(); return { g, sd, pt }; }, ({ g, sd, pt, cam, W, H, dt, time }) => {
    const want = JSON.stringify([state.recipe, state.cut]); if (want !== now && (wait -= dt) <= 0) { if (old) drop(old); old = cur; now = want; cur = make(); g.add(cur); wait = .12; }
    size = near(size, cur.userData.h, dt, 5); r = near(r, cur.userData.r, dt, 5);
    if (old) { old.userData.out = (old.userData.out ?? 0) + dt / .22; const k = cl(1 - old.userData.out); old.scale.set(1 + (1 - k) * .1, Math.max(.02, k), 1 + (1 - k) * .1); if (k <= 0) { drop(old); old = null; } }
    const c = cur.userData; c.at = Math.min(1, c.at + dt / .55); const e = cl(c.at * 1.25 - .2); cur.visible = c.at > .15 || !old; cur.scale.set(back(e) * .35 + .65, Math.max(.02, back(e)), back(e) * .35 + .65);
    const cut = c.b ? ss(time, .7, 1.7) : 0; if (c.b) { c.b.position.set(cut * 1.52, Math.sin(cut * PI) * .3 - .545 * ss(time, 1.3, 1.75), 0); } pt.visible = !!c.b; 
    s.held = Math.max(0, s.held - dt * .3); s.push *= Math.exp(-dt * 3); s.spin += s.push * .4 + (state.face || c.b ? 0 : dt * .35 * (1 - s.held)); g.rotation.y = (c.b ? -.82 : 0) + s.spin + (state.face || c.b ? Math.sin(time * .5) * .16 : 0);
    if ((c.b || state.face) && !s.held) { s.spin = near(((s.spin % TAU) + TAU * 1.5) % TAU - PI, 0, dt, 4); } if (c.b) pt.position.set(Math.cos(g.rotation.y) * 2.04, -.62, -Math.sin(g.rotation.y) * 2.04);
    sd.scale.set(r / 1.02, 1, r / 1.02); flicker(c.flames, time);
    const tall = size + (state.recipe.body === 'cup' ? .5 : .75) + .62, wideR = r * (c.b ? 3.9 : 2.7), need = Math.max(tall * 1.16, wideR / (W / H * fit)), d = need / 2 / Math.tan(12 * PI / 180) + r; cam.position.set(0, tall * .42 - .5 + Math.sin(.32) * d, Math.cos(.32) * d); cam.lookAt(c.b ? .5 : 0, tall * .42 - .5, 0);
  });
  return () => { undo(); end(); };
}

/** The counter: a row of cakes that follows state.i. state = { recipes, i, id } */
export function mountCounter(el, state) {
  let id = null, list = [], at = 0;
  return stage(el, (scene, cam, key) => { const f = shadowFloor(.2); f.position.y = -.625; scene.add(f); const k = key.shadow.camera; k.left = k.bottom = -7; k.right = k.top = 7; k.far = 24; k.updateProjectionMatrix(); key.shadow.mapSize.set(2048, 2048); }, ({ scene, cam, W, H, dt, time }) => {
    if (id !== state.id) { list.forEach((o) => { o.out = 1; }); id = state.id; list = list.filter((o) => o.out).concat(state.recipes.map((rc, n) => ({ n, rc, t: -n * .09, g: null, out: 0 }))); at = state.i; }
    at = near(at, state.i, dt, 5); const wide = W / H > 1.2, gap = wide ? 2.75 : 2.5; let made = 0;
    list = list.filter((o) => { if (o.out) { o.out -= dt / .35; if (o.g) { o.g.position.y = -(1 - o.out) * 3; if (o.out <= 0) { drop(o.g); return false; } } return o.out > 0; }
      if (!o.g) { if (made++) return true; const m = makeCake(o.rc, { det: .5 }); o.m = m; o.g = new T.Group().add(m, stand()); const k = Math.min(1, 1.3 / m.userData.r); o.k = k; o.g.children[1].scale.set(m.userData.r / 1.02, 1, m.userData.r / 1.02); scene.add(o.g); }
      o.t = Math.min(1, o.t + dt / .7); const d = o.n - at, a = Math.abs(d), e = back(cl(o.t)); o.g.position.set(d * gap, (1 - e) * 2.4 + (o.k - 1) * .62, -Math.min(3.4, a * 1.35)); o.g.scale.setScalar(o.k * mix(1, .84, cl(a))); o.g.visible = o.t > 0; o.m.rotation.y = o.rc.shape === 'heart' ? Math.sin(time * .5 + o.n) * .3 : time * .35 * (1 - cl(a) * .7) + o.n + d * .8; flicker(o.m.userData.flames, time); return true; });
    const hh = list.find((o) => !o.out && o.n === state.i)?.m?.userData.h ?? 1.1; el.__h = near(el.__h ?? hh, hh, dt, 4); const tall = el.__h + 1.45, need = Math.max(tall * 1.16, (wide ? 6.4 : 2.9) / (W / H)), D = need / 2 / Math.tan(12 * PI / 180) + 1; cam.position.set(0, tall * .4 - .5 + Math.sin(.26) * D, Math.cos(.26) * D); cam.lookAt(0, tall * .4 - .5, 0);
  });
}
