import * as T from "three";
export { T };

export const JAUNE = 0xFECF41, NOIR = 0x0b0b0c, BLANC = 0xf6f5f0;

export function mat(couleur, opt) {
  return new T.MeshStandardMaterial(Object.assign({ color: couleur, roughness: .55, metalness: .05 }, opt || {}));
}
export function boite(l, h, p, m, x = 0, y = 0, z = 0) {
  const o = new T.Mesh(new T.BoxGeometry(l, h, p), m);
  o.position.set(x, y, z);
  return o;
}
/* Forme 2D extrudée, centrée sur son épaisseur */
export function extrude(points, epaisseur, m, biseau = .05) {
  const s = new T.Shape();
  points.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1]));
  s.closePath();
  const g = new T.ExtrudeGeometry(s, { depth: epaisseur - 2 * biseau, bevelEnabled: biseau > 0, bevelSize: biseau, bevelThickness: biseau, bevelSegments: 3 });
  g.translate(0, 0, -(epaisseur - 2 * biseau) / 2);
  return new T.Mesh(g, m);
}
export function rectArrondi(l, h, r) {
  const s = new T.Shape(), x = -l / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + l - r, y); s.quadraticCurveTo(x + l, y, x + l, y + r);
  s.lineTo(x + l, y + h - r); s.quadraticCurveTo(x + l, y + h, x + l - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
export function plaque(l, h, p, r, m) {
  const b = Math.min(.03, p / 4);
  const g = new T.ExtrudeGeometry(rectArrondi(l - 2 * b, h - 2 * b, r), { depth: p - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: 10 });
  g.translate(0, 0, -(p - 2 * b) / 2);
  return new T.Mesh(g, m);
}
/* Texture dessinée sur un canvas : dessin(ctx, l, h) */
export function texture(l, h, dessin) {
  const c = document.createElement("canvas"); c.width = l; c.height = h;
  dessin(c.getContext("2d"), l, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
export const POLICE = '"Public Sans","Marianne",Arial,sans-serif';
export function ecriteau(l, h, texte, opt) {
  const o = Object.assign({ fond: null, encre: "#000", taille: 90, px: 512 }, opt || {});
  const t = texture(o.px, Math.round(o.px * h / l), (c, w, hh) => {
    if (o.fond) { c.fillStyle = o.fond; c.fillRect(0, 0, w, hh); }
    c.fillStyle = o.encre; c.textAlign = "center"; c.textBaseline = "middle";
    const lignes = [].concat(texte);
    lignes.forEach((s, i) => {
      const f = typeof s === "string" ? { t: s, s: o.taille } : s;
      c.font = "800 " + f.s + "px " + POLICE; c.fillStyle = f.c || o.encre;
      c.fillText(f.t, w / 2, f.y !== undefined ? f.y * hh : hh * (i + .5) / lignes.length);
    });
  });
  return new T.Mesh(new T.PlaneGeometry(l, h), new T.MeshBasicMaterial({ map: t, transparent: !o.fond, toneMapped: false }));
}

/* Voiture compacte, 4,2 m de long, avant vers +x, roues posées sur y = 0 */
export function voiture(opt) {
  const o = Object.assign({ couleur: JAUNE, fantome: false }, opt || {});
  const g = new T.Group();
  const f = o.fantome ? { transparent: true, opacity: .35, depthWrite: false } : {};
  const caisse = mat(o.couleur, Object.assign({ roughness: .32, metalness: .15 }, f));
  const vitre = mat(0x14181c, Object.assign({ roughness: .12, metalness: .5 }, f));
  const sombre = mat(0x111214, Object.assign({ roughness: .8 }, f));
  g.add(extrude([[-2.05, .32], [2.02, .32], [2.08, .55], [2.0, .78], [1.15, .95], [-1.95, 1.0], [-2.08, .82]], 1.74, caisse, .07));
  g.add(extrude([[1.02, .95], [.28, 1.42], [-1.3, 1.45], [-1.92, .98]], 1.5, vitre, .05));
  g.add(extrude([[.3, 1.42], [.2, 1.5], [-1.3, 1.52], [-1.42, 1.43]], 1.46, caisse, .04));
  [[.3, .95, 1.42], [-.52, .95, 1.46], [-1.35, .95, 1.44]].forEach(p => {
    [-1, 1].forEach(c => { const m = boite(.08, .5, .03, caisse, p[0], 1.2, c * .765); m.rotation.z = p[0] > 0 ? .9 : (p[0] < -1 ? -.55 : 0); g.add(m); });
  });
  const roues = [];
  [[1.3, .78], [1.3, -.78], [-1.3, .78], [-1.3, -.78]].forEach(p => {
    const r = new T.Group();
    const pneu = new T.Mesh(new T.CylinderGeometry(.33, .33, .22, 24), sombre); pneu.rotation.x = Math.PI / 2; r.add(pneu);
    const jante = new T.Mesh(new T.CylinderGeometry(.19, .19, .24, 5), mat(0xc9c9c9, Object.assign({ metalness: .6, roughness: .3 }, f))); jante.rotation.x = Math.PI / 2; r.add(jante);
    r.position.set(p[0], .33, p[1]); g.add(r); roues.push(r);
  });
  g.add(boite(.06, .16, 1.5, sombre, 2.1, .46, 0));
  const phare = new T.MeshBasicMaterial(Object.assign({ color: 0xfff6d8 }, f));
  const feu = new T.MeshStandardMaterial(Object.assign({ color: 0x7a0f0a, emissive: 0xff2a1a, emissiveIntensity: .6 }, f));
  [-1, 1].forEach(c => {
    g.add(boite(.08, .13, .38, phare, 2.06, .7, c * .6));
    g.add(boite(.08, .16, .34, feu, -2.09, .82, c * .64));
    g.add(boite(.16, .1, .14, caisse, .72, 1.02, c * .95));
  });
  g.add(boite(.02, .13, .5, new T.MeshBasicMaterial(Object.assign({ color: 0xf4f4f4 }, f)), -2.14, .55, 0));
  g.userData = { roues, feu };
  return g;
}

/* Borne départementale : pierre blanche, tête jaune */
export function borne(numero, mention, valide) {
  const g = new T.Group();
  const pierre = mat(0xf1efe8, { roughness: .85 }), tete = mat(JAUNE, { roughness: .6, emissive: JAUNE, emissiveIntensity: valide ? .55 : .12 });
  const corps = new T.Shape(); corps.moveTo(-.55, 0); corps.lineTo(.55, 0); corps.lineTo(.55, 1.05); corps.lineTo(-.55, 1.05); corps.closePath();
  const haut = new T.Shape(); haut.moveTo(-.55, 1.05); haut.lineTo(.55, 1.05); haut.absarc(0, 1.05, .55, 0, Math.PI, false);
  [[corps, pierre], [haut, tete]].forEach(([s, m]) => {
    const e = new T.ExtrudeGeometry(s, { depth: .46, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 2, curveSegments: 24 });
    e.translate(0, 0, -.23); g.add(new T.Mesh(e, m));
  });
  const n = ecriteau(1, .72, [{ t: String(numero), s: 270, y: .52 }], { px: 420 }); n.position.set(0, .6, .27); g.add(n);
  const t = ecriteau(.9, .3, [{ t: valide ? "✓ VALIDÉ" : mention, s: 82, y: .5 }], { px: 420 }); t.position.set(0, 1.24, .27); g.add(t);
  return g;
}

export function moteur(hote, opt) {
  const o = Object.assign({ alpha: false, dpr: 1.6 }, opt || {});
  const r = new T.WebGLRenderer({ antialias: true, alpha: o.alpha, powerPreference: "low-power" });
  r.setPixelRatio(Math.min(window.devicePixelRatio || 1, o.dpr));
  r.outputColorSpace = T.SRGBColorSpace;
  r.domElement.setAttribute("aria-hidden", "true");
  hote.appendChild(r.domElement);
  return r;
}
export const mouvementReduit = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Boucle qui s'arrête hors écran, onglet masqué ou à la demande */
export function boucle(element, pas) {
  let visible = false, id = 0, avant = 0, pause = false;
  function tour(t) { id = 0; const dt = Math.min(.05, (t - avant) / 1000 || 0); avant = t; pas(dt, t / 1000); relancer(); }
  function relancer() { if (!id && visible && !pause && !document.hidden) id = requestAnimationFrame(tour); }
  new IntersectionObserver(e => { visible = e[0].isIntersecting; relancer(); }).observe(element);
  document.addEventListener("visibilitychange", relancer);
  return { pause(v) { pause = v; relancer(); } };
}
