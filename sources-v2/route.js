/* Accueil : la route départementale de nuit. La position suit le défilement. */
import { T, JAUNE, mat, boite, voiture, borne, ecriteau, moteur, boucle, mouvementReduit } from "./commun.js";

const PAS = 34, DEPART = 0, LARG = 3.5;
const cx = z => Math.sin(z * .021) * 7 + Math.sin(z * .0075) * 9;
const cy = z => Math.sin(z * .017 + 1) * 1.1;
const cap = z => Math.atan2(cx(z + .5) - cx(z - .5), 1);

function ruban(a, b, z0, z1, h, m, pas = 1.5) {
  const p = [], idx = []; let n = 0;
  for (let z = z0; z <= z1 + .001; z += pas) {
    const c = cap(z), px = Math.cos(c), pz = -Math.sin(c);
    p.push(cx(z) + a * px, cy(z) + h, -(z + a * pz), cx(z) + b * px, cy(z) + h, -(z + b * pz));
    if (n) { const i = (n - 1) * 2; idx.push(i, i + 1, i + 2, i + 1, i + 3, i + 2); }
    n++;
  }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals();
  return new T.Mesh(g, m);
}
function poser(o, z, lateral, h = 0) {
  const c = cap(z);
  o.position.set(cx(z) + lateral * Math.cos(c), cy(z) + h, -(z - lateral * Math.sin(c)));
  o.rotation.y = -c;
  return o;
}

export function route(hote, opt) {
  const etats = opt.valides || [], nb = etats.length, FIN = DEPART + PAS * (nb + 1) + 26;
  const r = moteur(hote);
  const s = new T.Scene(); s.background = new T.Color(0x08090b); s.fog = new T.Fog(0x08090b, 24, 105);
  const cam = new T.PerspectiveCamera(48, 1, .1, 400);
  s.add(new T.HemisphereLight(0x8a96ab, 0x15130e, .75));
  const lune = new T.DirectionalLight(0xb9c6dd, .7); lune.position.set(-20, 30, -20); s.add(lune);

  /* ciel : étoiles et lueur d'horizon */
  let graine = 7; const al = () => (graine = (graine * 16807) % 2147483647) / 2147483647;
  const et = []; for (let i = 0; i < 420; i++) { const a = al() * Math.PI * 2, e = .08 + al() * 1.1; et.push(Math.cos(a) * Math.cos(e) * 180, Math.sin(e) * 180, Math.sin(a) * Math.cos(e) * 180); }
  const eg = new T.BufferGeometry(); eg.setAttribute("position", new T.Float32BufferAttribute(et, 3));
  const etoiles = new T.Points(eg, new T.PointsMaterial({ color: 0xffffff, size: 1.4, sizeAttenuation: false, transparent: true, opacity: .65, fog: false })); s.add(etoiles);
  const lueur = new T.Mesh(new T.PlaneGeometry(420, 70), new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: false,
    vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: "varying vec2 u;void main(){float a=pow(1.-abs(u.y-.42)*2.,3.)*(1.-pow(abs(u.x-.5)*2.,2.));gl_FragColor=vec4(1.,.76,.2,clamp(a,0.,1.)*.34);}" }));
  s.add(lueur);

  /* sol et route */
  const z0 = -40, z1 = FIN + 130;
  s.add(ruban(-90, 90, z0, z1, -.12, mat(0x12160f, { roughness: 1 }), 6));
  s.add(ruban(-LARG - .9, LARG + .9, z0, z1, -.03, mat(0x26241f, { roughness: 1 })));
  s.add(ruban(-LARG, LARG, z0, z1, 0, mat(0x24262a, { roughness: .8 })));
  const blanc = new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: .18 });
  s.add(ruban(-LARG + .18, -LARG + .32, z0, z1, .012, blanc), ruban(LARG - .32, LARG - .18, z0, z1, .012, blanc));
  s.add(ruban(-.09, .09, z0, z1, .014, new T.MeshStandardMaterial({ color: JAUNE, emissive: JAUNE, emissiveIntensity: .75 })));

  /* balises et arbres instanciés */
  const M = new T.Object3D(), nbB = Math.floor((z1 - z0) / 11) * 2;
  const poteau = new T.InstancedMesh(new T.BoxGeometry(.12, .95, .1), mat(0xe9e9e9), nbB);
  const reflet = new T.InstancedMesh(new T.BoxGeometry(.13, .16, .11), new T.MeshBasicMaterial({ color: JAUNE }), nbB);
  for (let i = 0; i < nbB; i++) { poser(M, z0 + Math.floor(i / 2) * 11, (i % 2 ? 1 : -1) * (LARG + .8), .47); M.updateMatrix(); poteau.setMatrixAt(i, M.matrix); M.position.y += .28; M.updateMatrix(); reflet.setMatrixAt(i, M.matrix); }
  s.add(poteau, reflet);
  const nbA = 230, tronc = new T.InstancedMesh(new T.CylinderGeometry(.14, .2, 1.6, 6), mat(0x2a221a), nbA);
  const feuil = new T.InstancedMesh(new T.IcosahedronGeometry(1.15, 1), mat(0x1d2a1c, { roughness: 1, flatShading: true }), nbA);
  for (let i = 0; i < nbA; i++) {
    const z = z0 + al() * (z1 - z0), l = (al() < .5 ? -1 : 1) * (10 + al() * 30), e = .8 + al() * 1.1;
    poser(M, z, l, .7); M.scale.setScalar(1); M.updateMatrix(); tronc.setMatrixAt(i, M.matrix);
    M.position.y += 2.1 * e; M.scale.set(e * .9, e * 2.1, e * .9); M.updateMatrix(); feuil.setMatrixAt(i, M.matrix);
  }
  s.add(tronc, feuil);

  /* éclairage doux qui accompagne la caméra : bornes et carrosserie restent lisibles */
  const suivi = new T.PointLight(0xfff1d0, 95, 46, 1.6); s.add(suivi);

  /* bornes des modules : à droite puis à gauche, la fiche étant de l'autre côté */
  etats.forEach((v, i) => { const b = borne(i + 1, "MODULE", v); poser(b, DEPART + PAS * (i + 1), (i % 2 ? -1 : 1) * (LARG + 1.9)); b.scale.setScalar(1.75); b.rotation.y += (i % 2 ? 1 : -1) * .28; s.add(b); });

  /* portique d'arrivée */
  const p = new T.Group(), acier = mat(0x8d9196, { metalness: .6, roughness: .4 });
  p.add(boite(.28, 6, .28, acier, -5, 3, 0), boite(.28, 6, .28, acier, 5, 3, 0), boite(10.3, .28, .28, acier, 0, 6, 0));
  p.add(boite(7.4, 1.9, .12, mat(JAUNE, { emissive: JAUNE, emissiveIntensity: .5 }), 0, 5, .16));
  const e = ecriteau(7.2, 1.7, [{ t: "MODULE FINAL", s: 118, y: .34 }, { t: "ATTESTATION DE SUIVI", s: 60, y: .74 }], { px: 1024 }); e.position.set(0, 5, .24); p.add(e);
  poser(p, DEPART + PAS * (nb + 1) + 14, 0); s.add(p);

  /* voiture et phares */
  const pivot = new T.Group(), v = voiture(); v.rotation.y = Math.PI / 2; pivot.add(v); s.add(pivot);
  v.userData.feu.emissiveIntensity = 1.6;
  [-1, 1].forEach(c => {
    const sp = new T.SpotLight(0xfff0c9, 260, 60, .42, .7, 1.7); sp.position.set(c * .6, .8, -2.1); sp.target.position.set(c * 1.6, -.4, -22); pivot.add(sp, sp.target);
    const cone = new T.Mesh(new T.ConeGeometry(2.6, 15, 24, 1, true), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
      vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: "varying vec2 u;void main(){gl_FragColor=vec4(1.,.9,.62,pow(u.y,2.5)*.085);}" }));
    cone.rotation.x = Math.PI / 2; cone.position.set(c * .6, .75, -9.6); pivot.add(cone);
  });
  const halo = new T.PointLight(0xff3b22, 5, 7, 2); halo.position.set(0, .35, 4.4); pivot.add(halo);

  let cible = 0, pos = 0, intro = mouvementReduit() ? 1 : 0, large = 1, vue = 0;
  function taille() {
    const w = hote.clientWidth, h = hote.clientHeight; if (!w || !h) return;
    r.setSize(w, h, false); large = w / h; cam.aspect = large; cam.fov = large < .8 ? 62 : 48; cam.updateProjectionMatrix();
  }
  new ResizeObserver(() => { taille(); dessiner(0, 0); }).observe(hote); taille();

  function dessiner(dt, t) {
    if (intro < 1) intro = Math.min(1, intro + dt / 2.6);
    const doux = 1 - Math.pow(1 - intro, 3);
    pos += (cible - pos) * (mouvementReduit() ? 1 : 1 - Math.exp(-dt * 4.2));
    const avant = pos;
    const zv = DEPART + pos * PAS - 7 - (1 - doux) * 24;
    poser(pivot, zv, 1.7); pivot.position.y += Math.sin(t * 9) * .006;
    v.userData.roues.forEach(q => q.rotation.z = -zv / .33);
    /* la caméra glisse du côté opposé à la fiche affichée */
    const i = Math.round(avant), cote = i < 1 || i > nb ? 0 : (i % 2 ? 1 : -1);
    vue += (cote - vue) * (1 - Math.exp(-dt * 2.5));
    const recul = large < .8 ? 10.5 : 8.6, zc = zv - recul, c = cap(zc);
    const lat = .6 + vue * 1.0;
    cam.position.set(cx(zc) + lat * Math.cos(c), cy(zc) + 2.9 + (1 - doux) * 2.5, -(zc - lat * Math.sin(c)));
    const zl = zv + 13, cl = cap(zl), decal = large < .8 ? 0 : (pos < .5 ? -4.2 * (1 - pos * 2) : 0);
    const haut = large < .8 ? -2.2 : 1.1;
    cam.lookAt(cx(zl) + decal * Math.cos(cl), cy(zl) + haut, -zl);
    suivi.position.set(cam.position.x, cam.position.y + 3.5, cam.position.z + 1);
    lueur.position.set(cam.position.x, cam.position.y + 6, cam.position.z - 175); etoiles.position.copy(cam.position);
    r.render(s, cam);
  }
  const b = opt.manuel ? null : boucle(hote, dessiner);
  return { aller(x) { cible = x; if (mouvementReduit()) dessiner(.05, 0); }, dessiner, fixer(x) { cible = pos = x; intro = 1; const j = Math.round(x); vue = j < 1 || j > nb ? 0 : (j % 2 ? 1 : -1); }, boucle: b };
}
