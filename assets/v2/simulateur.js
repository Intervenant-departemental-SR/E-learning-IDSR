/* =========================================================
   E-learning IDSR, version 2 : simulateur de distance d'arrêt.
   Deux vues, une seule physique :
   - la place du conducteur : une vidéo de rue dont la vitesse de
     lecture suit la vitesse calculée, un enfant placé dans la même
     perspective, un habitacle par-dessus ;
   - la rue vue de dessus, à l'échelle.
   L'avance de la caméra dans la vidéo a été mesurée image par image :
   AVANCE donne les mètres parcourus tous les quarts de seconde.
   Aucun choc n'est montré : l'image se coupe avant l'enfant.
   ========================================================= */
window.IDSR_ARRET = function(boite, bande, o){
  "use strict";
  var ICI = "assets/v2/simulateur/", G = 9.81, CAPOT = 2.2, REDUIT = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var AVANCE = [0,1.8,3.68,5.63,7.64,9.71,11.83,14,16.2,18.43,20.69,22.99,25.3,27.65,30.01,32.4,34.81,37.23,39.68,42.15,44.63,47.12,49.62,52.13,54.64,57.15,59.65];
  var ENFANT = o.elan + o.obstacle + CAPOT;       /* m, depuis la position de départ de la caméra */
  /* image de la rue : point de fuite, focale et hauteur de caméra, en fraction de l'image */
  var FX = .475, FY = .512, FOC = .98, HAUT = 1.2, LV = 1600 * 1.17, HV = 900 * 1.17, PX = 640, PY = 387;
  var FENETRE = {x:1.45, z:48.9};                 /* arrière gauche de la voiture blanche derrière laquelle l'enfant apparaît */

  function metres(t){ var i = Math.max(0, Math.min(AVANCE.length - 2, Math.floor(t * 4))); return AVANCE[i] + (AVANCE[i + 1] - AVANCE[i]) * (t * 4 - i); }
  function temps(m){ for(var i = 0; i < AVANCE.length - 2 && AVANCE[i + 1] < m; i++){} return (i + (m - AVANCE[i]) / (AVANCE[i + 1] - AVANCE[i])) / 4; }
  function image(nom){ var i = new Image(); i.src = ICI + nom; return i; }

  /* ---------- vue du conducteur ---------- */
  var toile = document.createElement("canvas"), ctx = toile.getContext("2d"), habitacle = image("habitacle.webp"), cadran = document.createElement("span");
  toile.className = "rue"; habitacle.className = "habitacle"; habitacle.alt = ""; cadran.className = "cadran-vitesse";
  boite.insertBefore(cadran, boite.firstChild); boite.insertBefore(habitacle, boite.firstChild); boite.insertBefore(toile, boite.firstChild);
  var poses = [image("enfant-1.webp"), image("enfant-2.webp"), image("enfant-3.webp")];
  var videos = {}, absente = {}, route = "seche", ech = 1, ox = 0, oy = 0, etat = {v:50, mu:.8, tr:1}, dessus = false, panne = false, enCours = false;
  var cam = {x:0, freine:0, enfant:-1, secousse:0};

  function video(nom){
    if(videos[nom] || absente[nom]) return videos[nom];
    var v = document.createElement("video"); v.muted = v.playsInline = true; v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.preload = "auto"; v.image = 0;
    var adresse = ICI + "rue-" + nom + ".mp4", direct = function(){ v.src = adresse; };
    /* sans animation, on saute droit à l'image finale : il faut la vidéo entière, même si le serveur ne sait pas en servir un morceau */
    if(REDUIT && window.fetch && location.protocol !== "file:") fetch(adresse).then(function(r){ return r.blob(); }).then(function(b){ v.src = URL.createObjectURL(b); }).catch(direct); else direct();
    v.addEventListener("loadeddata", dessiner); v.addEventListener("seeked", function(){ v.image = v.currentTime; if(!enCours) dessiner(); });
    v.addEventListener("error", function(){ if(nom === "seche"){ panne = true; montrer(); } else { absente[nom] = true; delete videos[nom]; dessiner(); } });
    if(v.requestVideoFrameCallback){ var suivre = function(n, m){ v.image = m.mediaTime; v.requestVideoFrameCallback(suivre); }; v.requestVideoFrameCallback(suivre); }
    else v.sansImage = true;
    return videos[nom] = v;
  }
  function aller(v, t){ var s = v.seekable; if(t === 0 || s.length && s.end(s.length - 1) >= t) v.currentTime = t; }
  function film(){ return videos[route] && videos[route].readyState > 1 ? videos[route] : videos.seche; }

  function mesurer(){
    var l = boite.clientWidth, h = boite.clientHeight, d = Math.min(2, devicePixelRatio || 1); if(!l) return;
    if(toile.width !== Math.round(l * d) || toile.height !== Math.round(h * d)){ toile.width = Math.round(l * d); toile.height = Math.round(h * d); }
    ech = Math.max(l / 1600, h / 900); ox = Math.min(0, Math.max(l - 1600 * ech, l * .44 - PX * ech)); oy = h - 900 * ech;
    habitacle.style.cssText = "left:" + ox + "px;top:" + oy + "px;width:" + 1600 * ech + "px;height:" + 900 * ech + "px";
    cadran.style.cssText = "left:" + (ox + 560 * ech) + "px;top:" + (oy + 826 * ech) + "px;font-size:" + Math.max(13, 40 * ech) + "px";
    ctx.setTransform(ech * d, 0, 0, ech * d, ox * d, oy * d);
  }
  /* un point du monde (x à droite de la caméra, z devant elle) vers la scène de 1600 × 900 */
  function projeter(x, z){ var f = FOC * LV; return {x:PX + x * f / z, y:PY + HAUT * f / z, f:f / z}; }

  function dessiner(){
    if(dessus || panne || !boite.clientWidth) return;
    mesurer();
    /* si la vidéo de la route mouillée manque, la rue sèche est au moins assombrie */
    toile.classList.toggle("gris", route !== "seche" && film() !== videos[route]);
    var v = film(), t = v ? v.currentTime : 0, base = v && !v.sansImage ? Math.min(v.image, t) : Math.floor(t * 24) / 24;
    /* entre deux images de la vidéo, un léger zoom prolonge l'avance */
    var reste = Math.max(0, Math.min(.6, metres(t) - metres(base))), z = 1 + reste / 14, saut = cam.secousse, py = PY - cam.freine * 12 + saut;
    if(v && v.readyState > 1) ctx.drawImage(v, PX - FX * LV * z, py - FY * HV * z, LV * z, HV * z);
    if(cam.enfant >= 0){
      var loin = ENFANT - metres(t);
      if(loin > 1){
        var X = Math.max(.12, 2.1 - cam.enfant * 1.9), marche = X > .13, p = projeter(X, loin), s = marche ? poses[Math.floor(cam.enfant * 5) % 2] : poses[2];
        var h = 1.36 * p.f, l = h * .75, bas = p.y - PY + py;
        ctx.save();
        if(marche && loin > ENFANT - FENETRE.z + .5){ ctx.beginPath(); ctx.rect(0, 0, projeter(FENETRE.x, Math.max(1, FENETRE.z - metres(t))).x, 900); ctx.clip(); }
        ctx.save(); ctx.translate(p.x + .04 * p.f, bas - .01 * p.f); ctx.scale(1, .17); var r = .5 * p.f, o_ = ctx.createRadialGradient(0, 0, 0, 0, 0, r); o_.addColorStop(0, "rgba(15,18,22,.5)"); o_.addColorStop(.5, "rgba(15,18,22,.26)"); o_.addColorStop(1, "rgba(15,18,22,0)"); ctx.fillStyle = o_; ctx.fillRect(-r, -r, 2 * r, 2 * r); ctx.restore();
        if(s.complete && s.naturalWidth) ctx.drawImage(s, p.x - l * (marche ? .47 : .52), bas - h * (marche ? .955 : .975), l, h);
        ctx.restore();
      }
    }
    habitacle.style.transform = "translateY(" + (cam.freine * 7 - saut * .4) * ech + "px)";
  }

  /* ---------- vue de dessus : 62,6 m de rue sur 1500 unités ---------- */
  var M = 1500 / 62.6, X0 = 28, NS = "http://www.w3.org/2000/svg";
  function el(n, a, dans){ var e = document.createElementNS(NS, n); for(var k in a) e.setAttribute(k, a[k]); (dans || bande).appendChild(e); return e; }
  function px(m){ return (X0 + m) * M; }          /* m : distance depuis le point où l'enfant surgit */
  bande.setAttribute("viewBox", "0 0 1500 333");
  el("image", {href:ICI + "rue-dessus.jpg", width:1500, height:334, preserveAspectRatio:"none"});
  var YV = 199, sReac = el("rect", {x:px(0), y:YV + 32, width:0, height:14, fill:"#000"}), sFrein = el("rect", {x:px(0), y:YV + 32, width:0, height:14, fill:"#FECF41"});
  var pluie = el("rect", {width:1500, height:333, fill:"#3d5a75", opacity:0});
  el("line", {x1:px(0), x2:px(0), y1:YV - 34, y2:YV + 52, stroke:"#fff", "stroke-width":5, "stroke-dasharray":"12 8"});
  var gPari = el("g", {visibility:"hidden"}); el("line", {y1:YV - 66, y2:YV + 52, stroke:"#c0392b", "stroke-width":7}, gPari); el("path", {d:"M0 " + (YV - 66) + "h46l-12 14 12 14H0z", fill:"#c0392b"}, gPari);
  var fantome = el("image", {href:ICI + "voiture-dessus.webp", width:4.3 * M, height:2.1 * M, y:YV - 1.05 * M, opacity:.5, visibility:"hidden", style:"filter:grayscale(1)"});
  var auto = el("image", {href:ICI + "voiture-dessus.webp", width:4.3 * M, height:2.1 * M, y:YV - 1.05 * M});
  var gosse = el("g", {}); el("ellipse", {rx:15, ry:11, fill:"rgba(0,0,0,.3)", cx:3, cy:4}, gosse); el("ellipse", {rx:13, ry:9, fill:"#f2c40f", stroke:"#8a6d00", "stroke-width":1.5}, gosse); el("rect", {x:5, y:-7, width:9, height:14, rx:3, fill:"#22315a"}, gosse); el("circle", {r:6.5, fill:"#4b3524"}, gosse);
  function placer(m, t){
    auto.setAttribute("x", px(m) - 4.3 * M);
    var d = etat.v / 3.6 * etat.tr, r = Math.max(0, Math.min(m, d)); sReac.setAttribute("width", r * M); sFrein.setAttribute("x", px(r)); sFrein.setAttribute("width", Math.max(0, m - d) * M);
    var y = t < 0 ? YV + 78 : Math.max(YV, YV + 58 - t * 1.9 * M); gosse.setAttribute("transform", "translate(" + (px(o.obstacle) + 14) + "," + y + ") rotate(-90)");
  }

  /* ---------- déroulé ---------- */
  function montrer(){ boite.hidden = dessus || panne; if(!boite.hidden) dessiner(); }
  function flou(oui){ toile.classList.toggle("flou", oui); }
  function repos(){
    cam = {x:0, freine:0, enfant:-1, secousse:0}; flou(false); placer(-o.elan, -1); fantome.setAttribute("visibility", "hidden"); cadran.textContent = etat.v;
    var v = film(); if(v && v.currentTime) v.currentTime = 0; dessiner();
  }
  function lancer(c, fini){
    var a = c.mu * G, v0 = c.v / 3.6, dr = v0 * c.tr, arret = dr + v0 * v0 / (2 * a), film_ = null;
    repos(); enCours = true;
    if(c.fantome){ var w = 30 / 3.6; fantome.setAttribute("x", px(w * c.tr + w * w / (2 * a)) - 4.3 * M); }
    /* l'état exact à l'instant t, par la formule et non par petits pas */
    function a_l_instant(t){
      var te = o.elan / v0, tf = te + c.tr, u;
      if(t < te) return {phase:"elan", x:v0 * t, v:v0, e:-1};
      if(t < tf) return {phase:"reaction", x:v0 * t, v:v0, e:t - te};
      u = Math.min(t - tf, v0 / a); return {phase:u < v0 / a ? "freinage" : "arret", x:o.elan + dr + v0 * u - a * u * u / 2, v:v0 - a * u, e:t - te};
    }
    function terminer(e){
      var choc = c.choc; enCours = false; if(film_) film_.pause(); flou(false);
      if(c.fantome) fantome.setAttribute("visibility", "visible");
      cam.freine = 0; cam.secousse = 0; cadran.textContent = choc ? "" : "0";
      placer(Math.min(e.x - o.elan, choc ? o.obstacle - 1.2 : 1e9), 9);
      if(!choc && film_){ var but = temps(e.x); if(Math.abs(film_.currentTime - but) > .02) aller(film_, but); }
      cam.enfant = choc ? -1 : 9; dessiner(); if(choc) flou(true); fini(choc);
    }
    function pas(t, reel){
      var e = a_l_instant(t), f = e.phase === "freinage";
      if(c.choc && e.x >= o.elan + o.obstacle - 4 && reel !== false){ o.surPhase(e); terminer({x:o.elan + o.obstacle}); return false; }
      cam.x = e.x; cam.enfant = e.e; cam.freine += ((f ? 1 : 0) - cam.freine) * .16; cam.secousse = Math.sin(t * 31) * Math.min(1.6, e.v / 14) + (f ? Math.sin(t * 74) * 1.3 : 0);
      if(c.tr > 1) flou(e.phase === "reaction" && e.e < c.tr - 1);
      if(film_){
        var tv = film_.currentTime, i = Math.max(.02, metres(tv + .05) - metres(tv - .05)) / .1, r = e.v / i + (temps(e.x) - tv) * 3;
        if(r < .07) film_.pause(); else { film_.playbackRate = Math.min(8, r); if(film_.paused){ var pr = film_.play(); if(pr) pr.catch(function(){}); } }
      }
      cadran.textContent = Math.round(e.v * 3.6); placer(e.x - o.elan, e.e); dessiner(); o.surPhase(e);
      if(e.phase === "arret"){ terminer(e); return false; }
      return true;
    }
    if(REDUIT){ var fin = c.choc ? {x:o.elan + o.obstacle} : {x:o.elan + arret}; film_ = dessus || panne ? null : film() || null; terminer(fin); return; }
    function partir(){
      var debut = null;
      (function boucle(){ requestAnimationFrame(function(n){ if(debut === null) debut = n; if(pas((n - debut) / 1000)) boucle(); }); })();
    }
    var v = dessus || panne ? null : video(route); if(!v) return partir();
    /* la route mouillée peut être encore en chargement : on l'attend au plus trois secondes */
    var parti = false; function go(){ if(parti) return; parti = true; film_ = film() || null; if(!film_) return partir(); film_.currentTime = 0; film_.playbackRate = 1; var p = film_.play(); if(p) p.then(partir, partir); else partir(); }
    if(v.readyState > 2) go(); else { v.addEventListener("canplay", go, {once:true}); setTimeout(go, 3000); }
  }

  video("seche"); habitacle.addEventListener("load", dessiner); poses.forEach(function(p){ p.addEventListener("load", dessiner); });
  if(window.ResizeObserver) new ResizeObserver(function(){ if(!enCours) dessiner(); }).observe(boite); else addEventListener("resize", dessiner);
  montrer();
  return {
    regler:function(e){ etat = {v:e.v, mu:e.mu, tr:e.tr}; route = e.mu < .8 ? "mouillee" : "seche"; pluie.setAttribute("opacity", e.mu < .8 ? .28 : 0); if(route !== "seche" && !dessus && !panne) video(route); if(!enCours) repos(); },
    pari:function(m){ gPari.setAttribute("visibility", px(m) < 1450 ? "visible" : "hidden"); gPari.setAttribute("transform", "translate(" + px(m) + ",0)"); },
    dessus:function(oui){ dessus = oui; montrer(); },
    lancer:lancer
  };
};
