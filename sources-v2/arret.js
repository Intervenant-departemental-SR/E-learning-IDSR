/* Simulateur de distance d'arrêt : « 27 mètres ».
   La physique reste dans la page (outil-distance-arret.html) ; ici, uniquement l'image. */
import { T, JAUNE, mat, boite, voiture, ecriteau, moteur, boucle, mouvementReduit } from "./commun.js";

export function positionA(t, p) {            /* p : v0 (m/s), tr, a, elan */
  const te = p.elan / p.v0;
  if (t <= te + p.tr) return { x: p.v0 * t, v: p.v0, phase: t <= te ? "elan" : "reaction" };
  const u = t - te - p.tr, tf = p.v0 / p.a, w = Math.min(u, tf);
  return { x: p.elan + p.v0 * p.tr + p.v0 * w - p.a * w * w / 2, v: p.v0 - p.a * w, phase: u >= tf ? "arret" : "freinage" };
}

export function arret(hote, opt) {
  opt = opt || {};
  const r = moteur(hote), s = new T.Scene();
  const ciel = new T.Color(0xdfe5e8), gris = new T.Color(0xaab4ba); s.background = ciel.clone(); s.fog = new T.Fog(0xdfe5e8, 45, 150);
  const cam = new T.PerspectiveCamera(45, 1, .1, 300);
  const hemi = new T.HemisphereLight(0xffffff, 0x8c8a82, 2.1); s.add(hemi);
  const sol = new T.DirectionalLight(0xfff3d6, 1.9); sol.position.set(-30, 40, 25); s.add(sol);
  const L = 230, X0 = -40;                    /* route le long de +x */
  const bitume = mat(0x7d8286, { roughness: .95 }); s.add(boite(L, .1, 7, bitume, X0 + L / 2, -.05, 0));
  const trot = mat(0xd6d3cb, { roughness: 1 }); [-1, 1].forEach(c => s.add(boite(L, .22, 4, trot, X0 + L / 2, .06, c * 5.5)));
  s.add(boite(L, .02, 60, mat(0xb9bdb4, { roughness: 1 }), X0 + L / 2, -.12, 0));
  const bl = mat(0xffffff); for (let x = X0; x < X0 + L; x += 6) s.add(boite(3, .012, .14, bl, x, .008, 0));
  let gr = 11; const al = () => (gr = (gr * 16807) % 2147483647) / 2147483647;
  const facs = [0xf3f1ea, 0xe4e1d8, 0xd2d0c9, 0xc3c5c5].map(c => mat(c, { roughness: .95 })), fen = mat(0x59636b, { roughness: .3 }), cotes = [];
  [-1, 1].forEach(c => { const vr = [], cote = new T.Group(); s.add(cote); cotes.push(cote); let x = X0; while (x < X0 + L) { const l = 7 + al() * 6, h = 6 + al() * 6; cote.add(boite(l - .15, h, 8, facs[Math.floor(al() * 4)], x + l / 2, h / 2, c * 11.6));
    for (let e = 1.7; e < h - 1; e += 2.7) for (let k = 1.4; k < l - 1; k += 2.2) vr.push([x + k, e + .3, c * 7.58]); x += l; }
  const iv = new T.InstancedMesh(new T.BoxGeometry(1, 1.5, .06), fen, vr.length), M = new T.Object3D(); vr.forEach((q, i) => { M.position.set(...q); M.updateMatrix(); iv.setMatrixAt(i, M.matrix); }); cote.add(iv); });

  /* repères au sol : 0 = le conducteur voit l'enfant */
  const E = opt.elan, O = opt.obstacle;
  const DECAL = 2.1;                          /* l'avant de la voiture est à +2,1 m de son centre */
  for (let d = 0; d <= 120; d += 5) { s.add(boite(d % 10 ? .08 : .16, .015, d % 10 ? .5 : .9, bl, E + d, .01, 3)); if (d % 10 === 0 && d) { const e = ecriteau(2.6, 1, d + " m", { taille: 170, encre: "#1a1a1a" }); e.rotation.x = -Math.PI / 2; e.position.set(E + d, .19, 4.4); s.add(e); } }
  const bN = boite(1, .02, 1.5, new T.MeshBasicMaterial({ color: 0x050505 }), 0, .012, 1.75), bJ = boite(1, .02, 1.5, new T.MeshBasicMaterial({ color: JAUNE }), 0, .013, 1.75); s.add(bN, bJ);
  function bande(b, a, z) { b.visible = z - a > .05; b.scale.x = Math.max(.01, z - a); b.position.x = (a + z) / 2; }

  /* enfant stylisé, sans visage, et son ballon */
  const enf = new T.Group(), b1 = mat(0xffffff, { roughness: .5 }); const tete = new T.Mesh(new T.SphereGeometry(.16, 24, 18), b1); tete.position.y = 1.08;
  const corps = new T.Mesh(new T.CapsuleGeometry(.15, .34, 8, 18), b1); corps.position.y = .7; enf.add(tete, corps);
  [-1, 1].forEach(k => { const j = new T.Mesh(new T.CapsuleGeometry(.06, .34, 6, 12), b1); j.position.set(0, .26, k * .08); enf.add(j); const m = new T.Mesh(new T.CapsuleGeometry(.045, .3, 6, 12), b1); m.position.set(0, .72, k * .22); m.rotation.x = -k * .35; enf.add(m); }); s.add(enf);
  const ballon = new T.Mesh(new T.IcosahedronGeometry(.14, 2), mat(JAUNE)); s.add(ballon);
  const gare = voiture({ couleur: 0xb9bdc1 }); gare.position.set(E + O - 4.4, 0, 4.35); s.add(gare);
  const gare2 = voiture({ couleur: 0x6d7378 }); gare2.position.set(E + O - 10, 0, 4.35); s.add(gare2);

  const v = voiture(); v.position.z = 1.75; s.add(v);
  const f = voiture({ couleur: 0xffffff, fantome: true }); f.position.z = -1.75; f.visible = false; s.add(f);
  const plot = new T.Group(); const pc = new T.Mesh(new T.ConeGeometry(.3, .85, 24), mat(0xffffff)); pc.position.y = .45; const pb = new T.Mesh(new T.CylinderGeometry(.13, .2, .2, 24), mat(0x000000)); pb.position.y = .5; plot.add(pc, pb, boite(.7, .06, .7, mat(0x000000), 0, .03, 0)); plot.position.set(E + 20, 0, .35); s.add(plot);
  const np = 420, pg = new T.BufferGeometry(), pp = new Float32Array(np * 6); for (let i = 0; i < np; i++) { const x = al() * 36 - 12, y = al() * 12, z = al() * 20 - 10; pp.set([x, y, z, x - .05, y - .5, z], i * 6); } pg.setAttribute("position", new T.BufferAttribute(pp, 3));
  if (opt.sansEnfant) [enf, ballon, gare, gare2, plot].forEach(o => o.visible = false);
  const pluie = new T.LineSegments(pg, new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .55 })); pluie.visible = false; s.add(pluie);

  let P = null, F2 = null, t = 0, enCours = false, dessus = false, bas = 0, fini = null, larg = 1.6, vueLibre = null;
  const camP = new T.Vector3(), camV = new T.Vector3(), a1 = new T.Vector3(), a2 = new T.Vector3();
  function taille() { const w = hote.clientWidth, h = hote.clientHeight; if (!w || !h) return; r.setSize(w, h, false); larg = w / h; cam.aspect = larg; cam.updateProjectionMatrix(); }
  const li = (x, a, b) => Math.max(0, Math.min(1, (x - a) / (b - a))), douce = x => x * x * (3 - 2 * x);

  function image(dt) {
    const e = P ? positionA(t, P) : { x: 0, v: 0, phase: "attente" }, limite = E + O - .3;
    let x = e.x; if (P && P.choc) x = Math.min(x, limite);
    v.position.x = x - DECAL; v.userData.roues.forEach(q => q.rotation.z = -x / .33);
    v.userData.feu.emissiveIntensity = e.phase === "freinage" || e.phase === "arret" ? 4 : .4;
    v.rotation.z = e.phase === "freinage" ? -.022 : 0;
    if (F2) { const g = positionA(t, F2); f.position.x = g.x - DECAL; }
    const te = P ? E / P.v0 : 1, sort = P ? li(t, te - .12, te + .3) : 0;
    enf.position.set(E + O, .02, 4.6 - 2.85 * douce(sort)); enf.rotation.y = 0; ballon.position.set(E + O + .5, .16, 3.9 - 3.4 * douce(P ? li(t, te - .3, te + .6) : 0)); ballon.rotation.x = -ballon.position.z * 4;
    const reac = P ? Math.min(x, E + P.v0 * P.tr) : E; bande(bN, E, Math.max(E, reac)); bande(bJ, reac, P && x > E + P.v0 * P.tr ? x : reac);
    /* caméra */
    const d = e.phase;
    if (dessus) { const m = Math.max(E + 12, x - 4); camP.set(m, larg < 1 ? 46 : 27, 9); camV.set(m, 0, 1); }
    else if (d === "attente") { camP.set(-9.5, 2.9, 5.2 - 3); camV.set(8, .9, 1.2); }
    else if (d === "elan") { const k = douce(li(t, te - .5, te)); camP.set(x - 8.4, 2.6, 2.1); a1.set(x - 1.75, 1.22, 1.4); camP.lerp(a1, k); camV.set(x + 10, 1, 1.6); a2.set(x + 14, .9, 1.7); camV.lerp(a2, k); }
    else if (d === "reaction") { camP.set(x - 1.75, 1.22, 1.4); camV.set(x + 14, .9, 1.7); }
    else { const u = douce(li(t - te - P.tr, 0, .8)), c = E + Math.max(O, x - E) / 2; camP.set(x - 1.75, 1.22, 1.4); a1.set(c, 9.5, 21 * Math.max(1, 1.5 / larg) + Math.max(0, x - E - 30) * .45); camP.lerp(a1, u); camV.set(x + 14, .9, 1.7); a2.set(c, 0, 0); camV.lerp(a2, u); }
    if (vueLibre) { camP.set(...vueLibre.slice(0, 3)); camV.set(...vueLibre.slice(3)); }
    cotes[1].visible = camP.y < 4;               /* les façades du premier plan s'effacent en vue latérale */
    v.children.forEach(c => c.visible = true); if (!dessus && !vueLibre && (d === "reaction" || (d === "elan" && t > te - .16))) v.children.forEach((c, i) => { if (i === 1 || i === 2 || (i > 2 && i < 9)) c.visible = false; });
    cam.position.copy(camP); cam.lookAt(camV);
    if (pluie.visible) { pluie.position.x = camP.x + 8; pluie.position.y = -((t * 14 + bas) % 3); bas += dt; }
    r.render(s, cam);
    return { x, phase: d, v: e.v };
  }
  function pas(dt) {
    if (!enCours) { if (pluie.visible) image(dt); return; }
    t += dt; const e = image(dt); if (opt.surPhase) opt.surPhase(e, t);
    if (P.choc && e.x >= E + O - .3 || e.phase === "arret" && (!F2 || positionA(t, F2).phase === "arret")) { enCours = false; if (fini) fini(!!P.choc); }
  }
  new ResizeObserver(() => { taille(); image(0); }).observe(hote); taille(); image(0);
  const b = opt.manuel ? null : boucle(hote, pas);
  const params = c => ({ v0: c.v / 3.6, tr: c.tr, a: c.mu * 9.81, elan: E });
  return {
    regler(c) { pluie.visible = c.mu < .8 && !mouvementReduit(); const g = c.mu < .8 ? gris : ciel; s.background.copy(g); s.fog.color.copy(g); hemi.intensity = c.mu < .8 ? 1.5 : 2.1; sol.intensity = c.mu < .8 ? .5 : 1.9; bitume.color.set(c.mu < .8 ? 0x565c61 : 0x7d8286); bitume.roughness = c.mu < .8 ? .35 : .95; if (!enCours) { P = null; F2 = null; f.visible = false; t = 0; image(0); } },
    pari(d) { plot.position.x = E + d; if (!enCours) image(0); },
    vue(q) { vueLibre = q; },
    dessus(x) { dessus = x; image(0); },
    lancer(c, apres) {
      P = params(c); P.choc = c.choc; F2 = c.fantome ? params({ v: 30, tr: c.tr, mu: c.mu }) : null; f.visible = !!F2; fini = apres; t = 0;
      if (mouvementReduit()) { t = 60; image(0); enCours = false; apres(!!P.choc); return; }
      enCours = true;
    },
    a(x, c) { if (c) { P = params(c); P.choc = c.choc; } t = x; return image(.04); }
  };
}
