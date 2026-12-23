/* =========================================================
   E-learning IDSR, version 2 : scènes illustrées des modules.
   Chaque bloc ne s'exécute que si son repère existe dans la page.
   Aucune bibliothèque, aucun appel extérieur.
   ========================================================= */
(function(){
  "use strict";
  var ICI = document.currentScript.src.replace(/scenes\.js.*$/, "");
  var REDUIT = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(s, r){ return (r || document).querySelector(s); }
  function $$(s, r){ return [].slice.call((r || document).querySelectorAll(s)); }
  function borne(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function fr(n, d){ return n.toLocaleString("fr-FR", {minimumFractionDigits:d || 0, maximumFractionDigits:d || 0}); }

  /* ---- module 3 : une personne en face de l'apprenant ---- */
  var LIEUX = [
    ["Au marché, devant votre stand", "Un homme d'une cinquantaine d'années, sourcils froncés, la main ouverte en signe de protestation"],
    ["À la fête du village", "Un homme souriant et sûr de lui, un verre de bière à la main"],
    ["En réunion publique", "Une femme debout dans la salle, un micro à la main, le regard insistant"],
    ["Devant une classe d'apprentis", "Une jeune femme qui lève la main avec un sourire malicieux"],
    ["Pendant une causerie en atelier", "Un homme en gilet jaune, les bras croisés, l'air méfiant"]
  ];
  var fige = REDUIT;
  window.IDSR_FACE = {
    creer:function(i, phrase){
      var l = LIEUX[i], d = document.createElement("figure"), b = ICI + "face/" + (i + 1);
      d.className = "face" + (fige ? " fige" : "");
      d.innerHTML = '<div class="face-image"><div class="face-plan"><img src="' + b + '.jpg" width="1280" height="720" alt="' + l[1] + '"><img class="face-p" src="' + b + '-p.webp" width="1280" height="720" alt=""><img class="face-ok" src="' + b + '-ok.jpg" width="1280" height="720" alt=""></div>' +
        '<span class="face-lieu">' + l[0] + '</span><button type="button" class="face-pause">' + (fige ? "Animer l'image" : "Figer l'image") + '</button><span class="face-ia">Image générée par IA</span></div><blockquote class="txt">' + phrase + '</blockquote>';
      var p = $(".face-pause", d);
      p.addEventListener("click", function(){ fige = !fige; d.classList.toggle("fige", fige); p.textContent = fige ? "Animer l'image" : "Figer l'image"; });
      if(i < 4){ ["", "-ok"].forEach(function(s){ new Image().src = ICI + "face/" + (i + 2) + s + ".jpg"; }); new Image().src = ICI + "face/" + (i + 2) + "-p.webp"; }
      return d;
    },
    apaiser:function(d){ d.classList.add("apaise"); }
  };

  /* ---- module 7 : la vitesse en hauteur de chute ----
     tour.jpg : 26,2 pixels par mètre (un étage = 3 m = 78,6 px), sol à y = 1934 */
  var T = $("#hauteur-v2");
  if(T){
    var LI = 1152, HI = 2048, PM = 26.2, SOL = 1934, XV = 935;
    var cadre = $(".tour", T), monde = $(".tour-monde", T), voit = $(".tour-voiture", T), fil = $(".tour-fil", T), etq = $(".tour-etiquette", T);
    var cur = $("input", T), sv = $(".h-vitesse", T), sh = $(".h-hauteur", T), se = $(".h-etages", T), rap = $$("[data-kmh]", T);
    var h = 0, but = 0, boucle = 0;
    var chute = function(k){ var m = k / 3.6; return m * m / (2 * 9.81); };
    var poser = function(){
      var W = cadre.clientWidth, H = cadre.clientHeight; if(!W) return;
      /* la caméra recule quand la voiture monte, sans sortir de la photo */
      var vue = borne(h * 1.25 + 9, 20, HI / PM), e = Math.max(H / (vue * PM), W / LI, H / HI);
      var yv = SOL - h * PM, ty = borne(H - (SOL + 1.6 * PM) * e, H - HI * e, 0), tx = borne(W * .62 - XV * e, W - LI * e, 0);
      monde.style.transform = "translate(" + tx + "px," + ty + "px) scale(" + e + ")";
      voit.style.transform = "translate(" + (XV * e + tx) + "px," + (yv * e + ty) + "px) scale(" + (e * 4.1 * PM / 700) + ") translate(-50%,-100%)";
      fil.style.cssText = "left:" + (XV * e + tx) + "px;top:" + (yv * e + ty) + "px;height:" + Math.max(0, h * PM * e) + "px";
      etq.style.transform = "translate(" + (XV * e + tx) + "px," + ((yv + SOL) / 2 * e + ty) + "px) translate(" + (XV * e + tx > W - 80 ? "calc(-100% - 10px)" : "10px") + ",-50%)";
      etq.textContent = fr(h, h < 9.95 ? 1 : 0) + " m";
    };
    var avancer = function(){
      var d = but - h; if(Math.abs(d) < .02 || REDUIT){ h = but; boucle = 0; poser(); return; }
      h += d * .085; poser(); boucle = requestAnimationFrame(avancer);
    };
    var regler = function(){
      var k = +cur.value; but = chute(k); var et = Math.round(but / 3), m = Math.round(but);
      var phrase = "environ " + m + " mètre" + (m > 1 ? "s" : "") + (et < 1 ? ", moins d'un étage" : ", soit " + et + " étage" + (et > 1 ? "s" : ""));
      sv.textContent = k; sh.textContent = m + " m"; se.textContent = et < 1 ? "moins d'un étage" : "environ " + et + " étage" + (et > 1 ? "s" : "");
      cur.setAttribute("aria-valuetext", k + " kilomètres par heure : chute d'" + phrase);
      cur.style.setProperty("--p", (k - cur.min) / (cur.max - cur.min) * 100 + "%");
      rap.forEach(function(b){ b.setAttribute("aria-pressed", String(+b.dataset.kmh === k)); });
      if(!boucle) boucle = requestAnimationFrame(avancer);
    };
    cur.addEventListener("input", regler);
    rap.forEach(function(b){ b.addEventListener("click", function(){ cur.value = b.dataset.kmh; regler(); }); });
    new ResizeObserver(poser).observe(cadre);
    var pe = $(".plein-ecran", T);
    if(T.requestFullscreen){
      pe.hidden = false;
      pe.addEventListener("click", function(){ if(document.fullscreenElement) document.exitFullscreen(); else T.requestFullscreen(); });
      document.addEventListener("fullscreenchange", function(){ pe.textContent = document.fullscreenElement ? "Quitter le plein écran" : "Plein écran pour une causerie"; });
    }
    regler();
  }

  /* ---- module 6 : la tournée à corriger ---- */
  var ch = $("#chaine-v2");
  if(ch){
    var liste = $$(".maillon", ch), verdict = $(".verdict-chaine", ch), fin = $(".fin-tournee", ch), film = $("video", fin), leg = $(".fin-legende", fin), rejouer = $(".fin-rejouer", fin), avant = 0;
    var majCh = function(){
      var ok = liste.filter(function(b){ return b.getAttribute("aria-pressed") === "true"; });
      liste.forEach(function(b){ $(".etat", b).textContent = b.getAttribute("aria-pressed") === "true" ? b.dataset.corrige : b.dataset.degrade; });
      verdict.textContent = !ok.length ? "Les quatre éléments sont dégradés en même temps : la chaîne de l'accident est complète."
        : ok.length === 1 ? "Un seul maillon corrigé (" + $("strong", ok[0]).textContent.toLowerCase() + ") et la chaîne est rompue : l'accident n'a probablement pas lieu."
        : ok.length + " maillons corrigés : la chaîne est rompue, et vous avez une marge de sécurité supplémentaire.";
      fin.classList.toggle("sauve", ok.length > 0);
      leg.textContent = ok.length ? "Le livreur arrive à bon port." : "Un virage, la pluie, un véhicule en face. Tout peut basculer.";
      rejouer.hidden = !ok.length;
      if(ok.length && !avant) jouer();
      if(!ok.length) film.pause();
      avant = ok.length;
    };
    var jouer = function(){ if(REDUIT) return; try{ film.currentTime = 0; }catch(e){} var p = film.play(); if(p) p.catch(function(){}); };
    rejouer.addEventListener("click", function(){ try{ film.currentTime = 0; }catch(e){} var p = film.play(); if(p) p.catch(function(){}); });
    liste.forEach(function(b){ b.addEventListener("click", function(){ b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") === "true" ? "false" : "true"); majCh(); }); });
    majCh();
  }

  /* ---- module 8 : la table d'objets ---- */
  var TB = $("#table-v2");
  if(TB){
    var pts = $$(".table-point", TB), fiches = $$(".fiche-objet", TB), vus = {}, cpt = $(".table-compte", TB);
    pts.forEach(function(b){ b.addEventListener("click", function(){
      pts.forEach(function(x){ x.setAttribute("aria-expanded", String(x === b)); });
      fiches.forEach(function(f){ f.hidden = f.id !== b.getAttribute("aria-controls"); });
      vus[b.getAttribute("aria-controls")] = 1; b.classList.add("vu");
      var n = Object.keys(vus).length;
      cpt.textContent = n === pts.length ? "Les " + n + " objets sont découverts." : n + " objet" + (n > 1 ? "s" : "") + " découvert" + (n > 1 ? "s" : "") + " sur " + pts.length;
      var f = document.getElementById(b.getAttribute("aria-controls")); $$(".tourne", f).forEach(charger);
      if(innerWidth < 880) f.scrollIntoView({block:"nearest", behavior:REDUIT ? "auto" : "smooth"});
    }); });
    /* objet photographié sous plusieurs angles : planche de 6 colonnes */
    var charger = function(t){
      if(t.dataset.pret) return; t.dataset.pret = "1";
      var n = +t.dataset.n, boucle = t.hasAttribute("data-boucle"), i = 0, x0 = null, i0 = 0, lignes = Math.ceil(n / 6);
      t.style.backgroundImage = "url(" + ICI + "table/" + t.dataset.src + ")"; t.style.backgroundSize = "600% " + lignes * 100 + "%";
      var montrer = function(v){
        i = boucle ? ((Math.round(v) % n) + n) % n : borne(Math.round(v), 0, n - 1);
        t.style.backgroundPosition = (i % 6) * 20 + "% " + (lignes > 1 ? Math.floor(i / 6) / (lignes - 1) * 100 : 0) + "%";
        t.setAttribute("aria-valuenow", i + 1); t.setAttribute("aria-valuetext", "Vue " + (i + 1) + " sur " + n);
      };
      t.addEventListener("pointerdown", function(e){ x0 = e.clientX; i0 = i; t.setPointerCapture(e.pointerId); t.classList.add("touche"); });
      t.addEventListener("pointermove", function(e){ if(x0 !== null) montrer(i0 + (x0 - e.clientX) / t.clientWidth * n * +(t.dataset.sens || 1)); });
      ["pointerup", "pointercancel"].forEach(function(k){ t.addEventListener(k, function(){ x0 = null; }); });
      t.addEventListener("keydown", function(e){
        var d = {ArrowRight:1, ArrowUp:1, ArrowLeft:-1, ArrowDown:-1}[e.key]; if(!d) return;
        e.preventDefault(); montrer(i + d); t.classList.add("touche");
      });
      montrer(0);
      /* un aller-retour discret pour montrer que l'objet se tourne */
      if(!REDUIT){ var t0 = performance.now(); (function pas(x){ var p = (x - t0 - 350) / 1500; if(t.classList.contains("touche")) return; if(p < 1){ if(p > 0) montrer(Math.sin(p * Math.PI) * n * .22); requestAnimationFrame(pas); } else montrer(0); })(t0); }
    };
  }

  /* ---- module 2 : la carte en relief ---- */
  var py = $("#pyramide"), carte = $("#carte-v2");
  if(py && carte){
    var vid = $("video", carte), noms = $(".carte-noms", carte), leg2 = $(".carte-legende", carte), arrets = {national:0, regional:2, departemental:4}, txt = {
      national:"La France, sa métropole et ses régions", regional:"La région : ici, les Hauts-de-France", departemental:"Les cinq départements de la région"};
    var cible = 0, anim = 0, niv = "national", tp = 0;
    /* fichier entier en mémoire : le retour en arrière reste possible sur tous les hébergements */
    var pretes = false, preparer = function(){
      if(pretes) return; pretes = true; vid.preload = "auto";
      fetch(vid.dataset.src).then(function(r){ if(!r.ok) throw 0; return r.blob(); }).then(function(b){ vid.addEventListener("error", function(){ vid.src = vid.dataset.src; }, {once:true}); vid.src = URL.createObjectURL(b); }).catch(function(){ vid.src = vid.dataset.src; });
    };
    new IntersectionObserver(function(e, o){ if(e[0].isIntersecting){ o.disconnect(); preparer(); } }, {rootMargin:"600px"}).observe(carte);
    var finir = function(){ vid.pause(); carte.dataset.niv = niv; };
    var suivre = function(t){
      var dt = Math.min(.06, (t - tp) / 1000); tp = t;
      if(vid.currentTime < cible){ if(vid.currentTime >= cible - .04 || vid.ended){ finir(); return; } }
      else { if(vid.currentTime <= cible + .04){ vid.currentTime = cible; finir(); return; } if(!vid.seeking) vid.currentTime = Math.max(cible, vid.currentTime - Math.max(.08, dt * 1.6)); }
      anim = requestAnimationFrame(suivre);
    };
    var aller = function(n){
      niv = n; cible = arrets[n]; leg2.textContent = txt[n]; carte.dataset.niv = ""; cancelAnimationFrame(anim); preparer();
      var go = function(){
        if(REDUIT){ vid.currentTime = Math.min(cible, vid.duration - .02); finir(); return; }
        if(cible > vid.currentTime){ var p = vid.play(); if(p) p.catch(function(){}); } else vid.pause();
        tp = performance.now(); anim = requestAnimationFrame(suivre);
      };
      if(vid.readyState >= 2) go(); else vid.addEventListener("loadeddata", go, {once:true});
    };
    $$(".tier", py).forEach(function(b){ b.addEventListener("click", function(){ aller(b.dataset.niv); }); });
  }

  /* ---- module 4 : cinquante ans de route, calculés sur la courbe de la page ---- */
  var F = $("#film-v2");
  if(F){
    var X = +F.dataset.x0, PX = +F.dataset.px, Y0 = +F.dataset.y0, PY = +F.dataset.py;
    var exact = {1970:15034, 1972:16545, 1980:12384, 1990:10289, 2000:7643, 2002:7242, 2004:5232, 2005:5318, 2010:3992, 2019:3244, 2020:2541, 2025:3263};
    var P = $("polyline", F.closest(".etape")).getAttribute("points").trim().split(/\s+/).map(function(p){
      var c = p.split(","), a = Math.round(1970 + (c[0] - X) / PX); return {a:a, n:exact[a] || Math.round((Y0 - c[1]) / PY / 10) * 10}; });
    var reperes = $$(".role", F.closest(".etape")).map(function(r){ var s = $(".sigle", r).textContent.match(/(\d{4})/); return s && {a:+s[1], t:$(".nom", r).textContent}; }).filter(Boolean);
    var cv = $("canvas", F), g = cv.getContext("2d"), an = $(".film-annee", F), nb = $(".film-nombre", F), rp = $(".film-repere", F), bt = $(".film-lire", F), cu = $("input", F);
    var DUREE = 26000, t = REDUIT ? 1 : 0, joue = false, der = 0;
    var valeur = function(a){ for(var i = 1; i < P.length; i++) if(a <= P[i].a){ var k = (a - P[i - 1].a) / (P[i].a - P[i - 1].a); return P[i - 1].n + (P[i].n - P[i - 1].n) * k; } return P[P.length - 1].n; };
    /* ordre de disparition des points, toujours le même */
    var N = 1655, ordre = [], gr = 7; for(var i = 0; i < N; i++) ordre.push(i);
    for(i = N - 1; i > 0; i--){ gr = (gr * 16807) % 2147483647; var j = gr % (i + 1), z = ordre[i]; ordre[i] = ordre[j]; ordre[j] = z; }
    var rang = []; ordre.forEach(function(c, r){ rang[c] = r; });
    var dessiner = function(){
      var W = cv.clientWidth, H = cv.clientHeight, d = Math.min(2, devicePixelRatio || 1); if(!W) return;
      if(cv.width !== W * d || cv.height !== H * d){ cv.width = W * d; cv.height = H * d; }
      g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H);
      var a = 1970 + 55 * t, n = valeur(a), HF = H * .56, col = Math.ceil(Math.sqrt(N * W / HF)), pas = W / col, r = pas * .36;
      while(Math.ceil(N / col) * pas > HF){ col++; pas = W / col; r = pas * .36; }
      for(var i = 0; i < N; i++){
        var v = borne(n / 10 - rang[i], 0, 1), x = (i % col + .5) * pas, y = (Math.floor(i / col) + .5) * pas;
        g.beginPath(); g.arc(x, y, r, 0, 7);
        if(v > 0){ g.fillStyle = "#17181a"; g.globalAlpha = v; } else { g.fillStyle = "#e9e3d0"; g.globalAlpha = 1; }
        g.fill(); g.globalAlpha = 1;
      }
      var y1 = H - 22, y0 = HF + 26, gx = 6, gw = W - 12, xa = function(q){ return gx + (q - 1970) / 55 * gw; }, ya = function(q){ return y1 - q / 17000 * (y1 - y0); };
      g.strokeStyle = "#cfc8b4"; g.lineWidth = 1; g.beginPath(); g.moveTo(gx, y1 + .5); g.lineTo(gx + gw, y1 + .5); g.stroke();
      g.font = "600 13px 'Public Sans',Arial,sans-serif"; g.fillStyle = "#4a4a4a"; g.textBaseline = "top";
      (W < 480 ? [1970, 1990, 2010] : [1970, 1980, 1990, 2000, 2010, 2020]).forEach(function(q){ g.textAlign = q === 1970 ? "left" : "center"; g.fillText(q, xa(q), y1 + 5); });
      g.beginPath(); g.moveTo(xa(1970), y1); P.forEach(function(p){ if(p.a <= a) g.lineTo(xa(p.a), ya(p.n)); }); g.lineTo(xa(a), ya(n));
      g.lineTo(xa(a), y1); g.closePath(); g.fillStyle = "#fecf41"; g.fill();
      g.beginPath(); P.forEach(function(p, i){ if(p.a <= a) g[i ? "lineTo" : "moveTo"](xa(p.a), ya(p.n)); }); g.lineTo(xa(a), ya(n)); g.strokeStyle = "#000"; g.lineWidth = 3; g.lineJoin = "round"; g.stroke();
      reperes.forEach(function(q){ if(q.a <= a + .01){ g.beginPath(); g.arc(xa(q.a), ya(valeur(q.a)), 6, 0, 7); g.fillStyle = "#fff"; g.fill(); g.strokeStyle = "#000"; g.lineWidth = 2.5; g.stroke(); } });
      var e = Math.floor(a + .001), q = P.filter(function(p){ return p.a === e; })[0];
      an.textContent = e; if(q) nb.textContent = (exact[e] ? "" : "environ ") + fr(q.n) + " personnes tuées";
      var m = reperes.filter(function(q){ return q.a <= e && e - q.a < 5; }).pop();
      rp.textContent = m ? m.a + " : " + m.t : ""; rp.classList.toggle("vide", !m);
      cu.value = e; cu.setAttribute("aria-valuetext", e + " : " + nb.textContent);
    };
    var etat = function(){ bt.textContent = joue ? "Mettre en pause" : t >= 1 ? "Revoir l'animation" : t > 0 ? "Reprendre" : "Lancer l'animation"; };
    var pasF = function(x){ if(!joue) return; t = Math.min(1, t + Math.min(100, x - der) / DUREE); der = x; if(t >= 1) joue = false; dessiner(); etat(); if(joue) requestAnimationFrame(pasF); };
    bt.addEventListener("click", function(){ joue = !joue; if(joue){ if(t >= 1) t = 0; der = performance.now(); requestAnimationFrame(pasF); } etat(); });
    cu.addEventListener("input", function(){ joue = false; t = (cu.value - 1970) / 55; dessiner(); etat(); });
    new ResizeObserver(dessiner).observe(cv);
    dessiner(); etat();
  }
})();
