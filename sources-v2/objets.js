/* Un objet 3D par module, manipulable à la souris, au doigt et au clavier. */
import { T, JAUNE, BLANC, mat, boite, extrude, plaque, ecriteau, voiture, borne, moteur, boucle, mouvementReduit } from "./commun.js";

const jaune = () => mat(JAUNE, { roughness: .4 }), noir = () => mat(0x1c1d20, { roughness: .45, metalness: .2 }), blanc = () => mat(BLANC, { roughness: .6 }), gris = () => mat(0x9a9da1, { metalness: .5, roughness: .35 });

function fourgon() {
  const g = new T.Group(), b = blanc(), v = mat(0x14181c, { roughness: .12, metalness: .5 });
  g.add(extrude([[-2.6, .4], [2.45, .4], [2.5, 1.0], [1.95, 1.25], [1.35, 2.2], [1.1, 2.35], [-2.6, 2.35]], 1.9, b, .08));
  g.add(extrude([[1.98, 1.3], [1.42, 2.15], [.72, 2.15], [.72, 1.3]], 1.97, v, .03));
  g.add(boite(5, .22, 1.95, jaune(), -.1, .85, 0));
  [[1.6, .9], [1.6, -.9], [-1.6, .9], [-1.6, -.9]].forEach(p => { const r = new T.Mesh(new T.CylinderGeometry(.4, .4, .28, 24), noir()); r.rotation.x = Math.PI / 2; r.position.set(p[0], .4, p[1]); g.add(r); const j = new T.Mesh(new T.CylinderGeometry(.2, .2, .3, 6), gris()); j.rotation.x = Math.PI / 2; j.position.copy(r.position); g.add(j); });
  [-1, 1].forEach(c => { const p = boite(.08, .2, .36, new T.MeshBasicMaterial({ color: 0xfff6d8 }), 2.52, .95, c * .66); g.add(p); const e = ecriteau(2, .7, "EN MISSION", { taille: 78 }); e.position.set(-1.1, 1.6, c * .985); if (c < 0) e.rotation.y = Math.PI; g.add(e); });
  return g;
}

const F = {
  badge(g) {
    const p = new T.Group();
    p.add(plaque(2.3, 3.2, .14, .22, blanc()), );
    const b = plaque(2.3, .8, .16, .12, jaune()); b.position.y = 1.2; p.add(b);
    const e = ecriteau(2, .6, "IDSR", { taille: 130 }); e.position.set(0, 1.2, .1); p.add(e);
    const t = new T.Mesh(new T.SphereGeometry(.36, 24, 18), noir()); t.scale.z = .4; t.position.set(0, .32, .1); p.add(t);
    const c = new T.Mesh(new T.SphereGeometry(.62, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), noir()); c.scale.set(1, .8, .3); c.position.set(0, -.6, .1); p.add(c);
    const n = ecriteau(2, .55, [{ t: "Intervenant départemental", s: 34, y: .28 }, { t: "de sécurité routière", s: 34, y: .72 }]); n.position.set(0, -1.1, .09); p.add(n);
    [-1, 1].forEach(k => { const s = boite(.16, 2.2, .03, jaune(), k * .42, 2.6, 0); s.rotation.z = -k * .38; p.add(s); });
    p.add(boite(.5, .16, .2, gris(), 0, 1.66, 0));
    p.position.y = 1.55; g.add(p);
    return { anime(t) { p.rotation.z = Math.sin(t * 1.1) * .05; } };
  },
  pyramide(g) {
    const et = [["NATIONAL", 1.5, noir(), "#FECF41"], ["RÉGIONAL", 2.5, jaune(), "#000"], ["DÉPARTEMENTAL", 3.5, blanc(), "#000"]].map((d, i) => {
      const n = new T.Group(), h = .82, m = new T.Mesh(new T.CylinderGeometry((d[1] - .8) * .707, d[1] * .707, h, 4), d[2]); m.rotation.y = Math.PI / 4; n.add(m);
      const inc = Math.atan(.4 / h);
      for (let k = 0; k < 4; k++) { const q = new T.Group(), e = ecriteau(d[1] - .45, .5, [{ t: d[0], s: i === 2 ? 50 : 74, y: .5 }], { encre: d[3] }); e.position.set(0, 0, d[1] / 2 - .2 + .015); e.rotation.x = -inc; q.rotation.y = k * Math.PI / 2; q.add(e); n.add(q); }
      g.add(n); return n;
    });
    return { anime(t) { et.forEach((n, i) => n.position.y = .45 + (2 - i) * (1.0 + .1 * Math.sin(t * 1.2))); }, tour: true };
  },
  sceau(g) {
    const f = plaque(2.7, 3.4, .07, .06, blanc()); f.rotation.x = -Math.PI / 2; f.position.y = .1; g.add(f);
    const e = ecriteau(2.4, 3, [{ t: "ARRÊTÉ", s: 78, y: .1 }, { t: "PRÉFECTORAL", s: 50, y: .2 }, { t: "━━━━━━━━━", s: 40, y: .34 }, { t: "━━━━━━━━━", s: 40, y: .42 }, { t: "━━━━━━", s: 40, y: .5 }]); e.rotation.x = -Math.PI / 2; e.position.y = .15; g.add(e);
    const marque = new T.Mesh(new T.RingGeometry(.36, .46, 40), new T.MeshBasicMaterial({ color: 0xc58f00, side: T.DoubleSide })); marque.rotation.x = -Math.PI / 2; marque.position.set(.45, .155, .8); g.add(marque);
    const t = new T.Group(); const base = new T.Mesh(new T.CylinderGeometry(.55, .55, .28, 32), noir()); base.position.y = .14; t.add(base);
    const ann = new T.Mesh(new T.CylinderGeometry(.57, .57, .08, 32), jaune()); ann.position.y = .24; t.add(ann);
    const m = new T.Mesh(new T.CylinderGeometry(.15, .26, .9, 20), noir()); m.position.y = .7; t.add(m);
    const b = new T.Mesh(new T.SphereGeometry(.34, 24, 18), jaune()); b.position.y = 1.35; t.add(b); t.position.set(.45, 0, .8); g.add(t);
    return { anime(x) { const c = (x % 5) / 5; const h = c < .12 ? 1 - Math.pow(c / .12, 2) : c < .2 ? 0 : c < .4 ? (c - .2) / .2 : 1; t.position.y = .17 + h * 1.25; marque.visible = c > .12; } };
  },
  cible(g) {
    const c = new T.Group();
    [[1.75, blanc()], [1.35, noir()], [.95, jaune()], [.5, noir()], [.2, jaune()]].forEach((d, i) => { const m = new T.Mesh(new T.CylinderGeometry(d[0], d[0], .16 + i * .05, 48), d[1]); m.rotation.x = Math.PI / 2; c.add(m); });
    c.position.y = 2; g.add(c);
    [-1, 1].forEach(k => { const p = boite(.13, 2.6, .13, gris(), k * .9, .9, -.55); p.rotation.set(.3, 0, k * .22); g.add(p); });
    const e = ecriteau(1.6, .5, "2030", { taille: 150, fond: "#FECF41" }); const s = new T.Group(); s.add(plaque(1.7, .6, .1, .08, jaune())); e.position.z = .06; s.add(e); s.position.set(1.5, .42, 1); s.rotation.y = -.25; g.add(s);
    return {};
  },
  carrefour(g) {
    const p = new T.Mesh(new T.CylinderGeometry(.09, .09, 4, 16), gris()); p.position.y = 2; g.add(p);
    const a = [["DGO", 3.45, .25, jaune(), "#000"], ["PDASR", 2.55, -.55, noir(), "#FECF41"], ["AGIR", 1.65, .7, blanc(), "#000"]].map(d => {
      const q = new T.Group(), f = extrude([[-.3, -.36], [2, -.36], [2.45, 0], [2, .36], [-.3, .36]], .16, d[3], .03); q.add(f);
      [1, -1].forEach(k => { const e = ecriteau(1.9, .6, d[0], { taille: 120, encre: d[4] }); e.position.set(.9, 0, k * .1); if (k < 0) e.rotation.y = Math.PI; q.add(e); });
      q.position.y = d[1]; q.rotation.y = d[2]; g.add(q); return q;
    });
    const s = new T.Mesh(new T.CylinderGeometry(.55, .7, .16, 32), noir()); s.position.y = .08; g.add(s);
    return { anime(t) { a.forEach((q, i) => q.rotation.y = [.25, -.55, .7][i] + Math.sin(t * .7 + i * 2) * .12); } };
  },
  chaine(g) {
    const c = [], ok = [false, false, false, false], ouv = [0, 0, 0, 0];
    for (let i = 0; i < 4; i++) {
      const q = new T.Group(), m = noir(); m.color.set(0x3a3d42);
      const demi = x => { const s = new T.CatmullRomCurve3([[0, .62], [.42 * x, .5], [.46 * x, 0], [.42 * x, -.5], [0, -.62]].map(v => new T.Vector3(v[0], v[1], 0))); return new T.Mesh(new T.TubeGeometry(s, 30, .15, 14), m); };
      const a = demi(1), b = demi(-1); q.add(a, b); q.position.set(-1.5 + i * 1, 2, 0); q.rotation.z = Math.PI / 2; q.rotation.x = i % 2 ? Math.PI / 2 : 0; g.add(q); c.push({ q, a, b, m });
    }
    return { fixe: true, regler(i, v) { ok[i] = v; }, anime(t, dt) {
      const casse = ok.some(Boolean);
      c.forEach((l, i) => { ouv[i] += ((ok[i] ? 1 : 0) - ouv[i]) * Math.min(1, dt * 6); l.a.position.x = ouv[i] * .32; l.b.position.x = -ouv[i] * .32; l.m.color.set(ok[i] ? JAUNE : 0x5a5e64); l.q.position.y = 2 + Math.sin(t * 1.3 + i * .7) * .05 - (casse && !ok[i] ? .22 : 0); });
    } };
  },
  voiture(g) { const v = voiture(); v.scale.setScalar(1.05); v.position.y = .1; g.add(v); return { tour: true, anime(t) { v.userData.roues.forEach(r => r.rotation.z = -t * 2); } }; },
  valise(g) {
    const bas = new T.Group(); bas.add(boite(3.4, 1, 2.1, noir(), 0, .6, 0), boite(3.46, .12, 2.16, jaune(), 0, 1.06, 0));
    const e = ecriteau(2.4, .5, "OUTILS IDSR", { taille: 74, encre: "#FECF41" }); e.position.set(0, .58, 1.06); bas.add(e); g.add(bas);
    const h = new T.Group(); h.position.set(0, 1.12, -1.05); h.add(boite(3.4, .4, 2.1, noir(), 0, .2, 1.05), boite(3, .04, 1.8, jaune(), 0, -.01, 1.05)); g.add(h);
    const o = new T.Group(); const cone = new T.Mesh(new T.ConeGeometry(.38, 1, 28), jaune()); cone.position.set(-.9, 1.5, .1); const bague = new T.Mesh(new T.CylinderGeometry(.17, .24, .2, 28), blanc()); bague.position.set(-.9, 1.5, .1);
    const pan = new T.Group(); const tri = extrude([[-.62, 0], [.62, 0], [0, 1.05]], .1, blanc(), .03); pan.add(tri); const x = ecriteau(.7, .7, "!", { taille: 330 }); x.position.set(0, .38, .06); pan.add(x); pan.position.set(.15, 1.15, .1);
    const lun = new T.Group(); [-1, 1].forEach(k => { const a = new T.Mesh(new T.TorusGeometry(.22, .06, 12, 28), jaune()); a.position.x = k * .28; lun.add(a); }); lun.position.set(1.1, 1.5, .25); o.add(cone, bague, pan, lun); g.add(o);
    return { anime(t) { h.rotation.x = -1.75 + Math.sin(t * .8) * .05; o.position.y = .08 + Math.sin(t * 1.4) * .06; } };
  },
  fourgon(g) { const v = fourgon(); v.scale.setScalar(.92); g.add(v); return { tour: true }; },
  diplome(g) {
    const p = new T.Group(); p.add(plaque(3.6, 2.6, .1, .08, blanc())); const e = ecriteau(3.3, 2.3, [{ t: "ATTESTATION", s: 58, y: .2 }, { t: "DE SUIVI DU PARCOURS", s: 28, y: .37 }, { t: "━━━━━━━━━━━", s: 26, y: .55 }]); e.position.z = .06; p.add(e);
    const m = new T.Mesh(new T.CylinderGeometry(.42, .42, .16, 28), jaune()); m.rotation.x = Math.PI / 2; m.position.set(1.05, -.72, .12); p.add(m);
    [-1, 1].forEach(k => { const r = boite(.22, .8, .04, jaune(), 1.05 + k * .16, -1.25, .06); r.rotation.z = k * .22; p.add(r); }); p.position.y = 1.9; p.rotation.x = -.08; g.add(p); return {};
  },
  borne(g) { const b = borne("D", "IDSR", false); b.scale.setScalar(2); g.add(b); return {}; }
};

export function objet(hote, nom, opt) {
  opt = opt || {};
  const r = moteur(hote, { alpha: true }), s = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, .1, 60);
  s.add(new T.HemisphereLight(0xffffff, 0x40382a, 1.5));
  const cle = new T.DirectionalLight(0xffffff, 2.6); cle.position.set(4, 7, 6); s.add(cle);
  const contre = new T.DirectionalLight(JAUNE, 2.2); contre.position.set(-6, 3, -5); s.add(contre);
  const g = new T.Group(); s.add(g);
  const a = F[nom](g) || {};
  if (!opt.nu) { const d = new T.Mesh(new T.RingGeometry(2.55, 2.68, 72), new T.MeshBasicMaterial({ color: JAUNE, side: T.DoubleSide })); d.rotation.x = -Math.PI / 2; d.position.y = -.02; s.add(d); const o = new T.Mesh(new T.CircleGeometry(2.5, 48), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .05 })); o.rotation.x = -Math.PI / 2; o.position.y = -.04; s.add(o); }
  let ang = -.5, inc = 0, vit = 0, tient = false, x0 = 0, temps = 0;
  function taille() { const w = hote.clientWidth, h = hote.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; cam.position.set(0, opt.nu ? 2.2 : 3.5, (opt.nu ? 9 : 11.2) * Math.max(1, 1.12 / cam.aspect)); cam.lookAt(0, opt.nu ? 2 : 1.75, 0); cam.updateProjectionMatrix(); }
  function dessiner(dt, t) {
    temps += dt;
    if (!tient) { vit *= Math.exp(-dt * 3); ang += vit * dt + (a.tour ? dt * .35 : 0); if (!a.tour && !a.fixe) inc = Math.sin(temps * .5) * .28; }
    g.rotation.y = a.fixe ? Math.sin(temps * .5) * .12 : ang + inc;
    if (a.anime) a.anime(temps, dt || .016);
    r.render(s, cam);
  }
  new ResizeObserver(() => { taille(); dessiner(0, 0); }).observe(hote); taille(); dessiner(0, 0);
  if (!a.fixe) {
    hote.style.touchAction = "pan-y"; hote.style.cursor = "grab";
    hote.addEventListener("pointerdown", e => { tient = true; x0 = e.clientX; hote.setPointerCapture(e.pointerId); hote.style.cursor = "grabbing"; });
    hote.addEventListener("pointermove", e => { if (!tient) return; const d = (e.clientX - x0) * .011; x0 = e.clientX; ang += d; vit = d * 40; if (mouvementReduit()) dessiner(0, 0); });
    ["pointerup", "pointercancel"].forEach(n => hote.addEventListener(n, () => { tient = false; hote.style.cursor = "grab"; }));
  }
  const b = mouvementReduit() || opt.manuel ? null : boucle(hote, dessiner);
  return { dessiner, boucle: b, regler(i, v) { a.regler(i, v); if (!b) for (let k = 0; k < 40; k++) dessiner(.05, 0); } };
}
