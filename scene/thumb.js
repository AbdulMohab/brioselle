// Small pictures of designed cakes, for the cart. One hidden canvas makes them all.
import * as T from 'three';
import { light } from './cake.js';
import { drop, makeCake } from './cakes.js';
const done = new Map();
export function thumb(id) {
  if (done.has(id)) return done.get(id);
  const r = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }), s = new T.Scene(), c = new T.PerspectiveCamera(22, 1, .1, 60); r.setSize(240, 240); r.toneMapping = T.NeutralToneMapping; r.shadowMap.enabled = true; light(r, s);
  const g = makeCake(JSON.parse(id), { det: .45 }), { h, r: w } = g.userData, d = Math.max(w * 2.5, h * 1.35 + w * .6) / 2 / Math.tan(11 * Math.PI / 180) + w * .5; s.add(g); c.position.set(0, h * .5 + Math.sin(.42) * d, Math.cos(.42) * d); c.lookAt(0, h * .5, 0); r.render(s, c);
  const u = r.domElement.toDataURL('image/webp', .9); drop(g); r.dispose(); r.forceContextLoss(); done.set(id, u); return u;
}
