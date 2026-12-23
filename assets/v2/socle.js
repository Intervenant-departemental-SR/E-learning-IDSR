/* =========================================================
   E-learning IDSR, version 2 : comportements communs.
   Complète les moteurs des pages sans les remplacer : ce script
   observe le DOM et n'ajoute aucune classe aux .etape
   (ui-parcours.js y verrait un changement d'étape).
   ========================================================= */
(function(){
  "use strict";
  var ICI = document.currentScript.src.replace(/socle\.js.*$/, "");
  var REDUIT = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $$(s, r){ return [].slice.call((r || document).querySelectorAll(s)); }

  window.IDSR_V2 = {reduit:REDUIT};

  var module = document.body.dataset.module, hero = document.querySelector(".module-hero");

  /* ---- modules à étapes ---- */
  var etapes = $$(".etape");
  if(etapes.length){
    var boutons = $$(".step-item");
    var memoire = null;
    try{ memoire = JSON.parse(localStorage.getItem("elearning_idsr_" + module) || "null"); }catch(e){}

    var suivreEtape = function(){
      var a = document.querySelector(".etape.active"); if(!a) return;
      document.body.dataset.etape = a.dataset.etape;
      boutons.forEach(function(b){ b.parentNode.classList.toggle("faite", b.classList.contains("done")); });
      var courant = boutons[+a.dataset.etape], ol = courant && courant.closest("ol");
      if(ol && ol.scrollWidth > ol.clientWidth){ var ro = ol.getBoundingClientRect(), rc = courant.getBoundingClientRect(); ol.scrollLeft += rc.left + rc.width / 2 - ro.left - ro.width / 2; }
      if(!a.dataset.anime){ a.dataset.anime = "1"; animerSchemas(a); }
    };
    var obsE = new MutationObserver(suivreEtape);
    etapes.forEach(function(e){ obsE.observe(e, {attributes:true, attributeFilter:["class"]}); });
    boutons.forEach(function(b){ new MutationObserver(suivreEtape).observe(b, {attributes:true, attributeFilter:["class"]}); });

    /* reprise à l'étape atteinte */
    var but = memoire && typeof memoire.unlocked === "number" ? Math.min(memoire.unlocked, etapes.length - 1) : 0;
    if(but > 0 && !memoire.fini && memoire.unlocked < etapes.length && hero && boutons[but]){
      var p = document.createElement("p"), b = document.createElement("button");
      p.className = "reprise"; b.type = "button"; b.className = "btn btn-primary"; b.textContent = "Reprendre à l'étape " + (but + 1);
      b.addEventListener("click", function(){ boutons[but].click(); p.remove(); });
      p.appendChild(b); hero.querySelector(".wrap").appendChild(p);
    }

    /* compteur de cartes lues */
    $$(".org").forEach(function(org){
      var cartes = $$(".role", org), et = org.closest(".etape"), suite = et && et.querySelector("[data-next]");
      if(!cartes.length) return;
      var n = document.createElement("p"); n.className = "compteur-cartes"; n.setAttribute("role", "status");
      n.innerHTML = '<i aria-hidden="true"><b></b></i><span></span>'; org.parentNode.insertBefore(n, org);
      function maj(){
        var vues = cartes.filter(function(c){ return c.hasAttribute("data-vue"); }).length;
        n.querySelector("b").style.width = (vues / cartes.length * 100) + "%";
        n.querySelector("span").textContent = vues === cartes.length ? "Toutes les cartes sont lues" : vues + " carte" + (vues > 1 ? "s" : "") + " sur " + cartes.length;
      }
      if(suite && !suite.disabled) cartes.forEach(function(c){ c.setAttribute("data-vue", ""); });
      cartes.forEach(function(c){ c.addEventListener("click", function(){ c.setAttribute("data-vue", ""); maj(); }); });
      maj();
    });

    /* questions : le cadenas s'ouvre et le focus reste dans la question */
    $$(".verrou").forEach(function(v){
      var f = v.querySelector(".feedback"); if(!f) return;
      function maj(){ v.classList.toggle("ouvert", f.classList.contains("ok")); }
      new MutationObserver(function(){
        var avant = v.classList.contains("ouvert"); maj();
        if(!avant && v.classList.contains("ouvert") && (document.activeElement === document.body || v.contains(document.activeElement))){
          f.setAttribute("tabindex", "-1"); f.focus({preventScroll:true});
        }
      }).observe(f, {attributes:true, attributeFilter:["class"]});
      maj();
    });
    $$("[data-next]").forEach(function(b){
      new MutationObserver(function(){ if(!b.disabled) b.classList.add("pret"); }).observe(b, {attributes:true, attributeFilter:["disabled"]});
    });
    suivreEtape();
  } else {
    animerSchemas(document);
  }

  /* ---- graphiques : barres et courbes se dessinent à leur première apparition ---- */
  function animerSchemas(racine){
    if(REDUIT || !("IntersectionObserver" in window)) return;
    $$(".schema svg", racine).forEach(function(svg){
      var h = $$("rect", svg).filter(function(r){ return r.getAttribute("fill") && !r.closest("a") && +r.getAttribute("width") > 14 && +r.getAttribute("height") > 9; });
      var gauche = {}, bas = {};
      h.forEach(function(r){ var x = r.getAttribute("x"), y = Math.round(+r.getAttribute("y") + +r.getAttribute("height")); gauche[x] = (gauche[x] || 0) + 1; bas[y] = (bas[y] || 0) + 1; });
      /* au moins trois barres alignées : c'est un graphique, pas un organigramme */
      var bh = h.filter(function(r){ return gauche[r.getAttribute("x")] > 2 && +r.getAttribute("height") < 32; });
      var bv = h.filter(function(r){ return bas[Math.round(+r.getAttribute("y") + +r.getAttribute("height"))] > 2 && +r.getAttribute("height") > 45; });
      var tr = $$("polyline", svg);
      if(!bh.length && !bv.length && !tr.length) return;
      new IntersectionObserver(function(e, o){
        if(!e[0].isIntersecting) return; o.disconnect();
        bh.forEach(function(r){ r.classList.add("barre-anim"); });
        if(!bh.length) bv.forEach(function(r){ r.classList.add("barre-haut"); });
        tr.forEach(function(l){ l.setAttribute("pathLength", "1"); l.classList.add("trace-anim"); });
      }, {threshold:.25}).observe(svg);
    });
  }

  /* ---- introduction lue à voix haute (voix de synthèse, à la demande) ---- */
  var RANG = {m1:1, m2:2, m12:3, m3:4, m4:5, m5:6, m6:7, m7:8, m9v2:9}[module], intro = etapes[0] && etapes[0].querySelector(".lead");
  if(RANG && intro){
    var v = document.createElement("div"), son = new Audio();
    v.className = "voix"; son.preload = "none"; son.src = ICI + "voix/module-" + RANG + ".mp3";
    v.innerHTML = '<button type="button"><i aria-hidden="true"></i><b>Écouter l\'introduction</b></button><span class="voix-barre" aria-hidden="true"><i></i></span><small>Voix de synthèse</small>';
    var bv = v.querySelector("button"), tv = v.querySelector("b"), jv = v.querySelector(".voix-barre i");
    var majV = function(){ var l = !son.paused && !son.ended; v.classList.toggle("lit", l); tv.textContent = l ? "Mettre en pause" : son.currentTime > 0 && !son.ended ? "Reprendre l'écoute" : son.ended ? "Réécouter l'introduction" : "Écouter l'introduction"; };
    bv.addEventListener("click", function(){ if(son.paused){ var p = son.play(); if(p) p.catch(function(){ tv.textContent = "Lecture impossible"; }); } else son.pause(); });
    ["play", "pause", "ended"].forEach(function(k){ son.addEventListener(k, majV); });
    son.addEventListener("timeupdate", function(){ jv.style.transform = "scaleX(" + (son.duration ? son.currentTime / son.duration : 0) + ")"; });
    /* la voix se tait quand on quitte l'introduction */
    new MutationObserver(function(){ if(!etapes[0].classList.contains("active")) son.pause(); }).observe(etapes[0], {attributes:true, attributeFilter:["class"]});
    intro.insertAdjacentElement("afterend", v);
  }
})();
