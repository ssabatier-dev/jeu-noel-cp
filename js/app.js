// Navigation et écrans. Accueil > Matière > Monde > Jeu > Niveau > Partie > Résultat. Annexes : sapin, parent.
// Les boutons Maison et Retour (colonne de gauche) sont à la même place sur tous les écrans, y compris en pleine partie.
var JN = window.JN = window.JN || {};

JN.Nav = {
  pile: [],
  actuel: function () { var p = JN.Nav.pile; return p.length ? p[p.length - 1].nom : ""; },
  aller: function (nom, params) { JN.Nav.pile.push({ nom: nom, params: params || {} }); JN.Nav.rendre(); },
  remplacer: function (nom, params) { JN.Nav.pile[JN.Nav.pile.length - 1] = { nom: nom, params: params || {} }; JN.Nav.rendre(); },
  reconstruire: function (p) { JN.Nav.pile = p; JN.Nav.rendre(); },
  maison: function () { JN.Nav.pile = [{ nom: "accueil", params: {} }]; JN.Nav.rendre(); },
  retour: function () { if (JN.Nav.pile.length > 1) { JN.Nav.pile.pop(); } JN.Nav.rendre(); },
  rendre: function () {
    var zone = JN.U.vider(document.getElementById("contenu")), t = JN.Nav.pile[JN.Nav.pile.length - 1], neige = document.getElementById("neige");
    JN.U.vider(neige);
    JN.Son.arreter();
    document.onkeydown = null;
    document.body.className = JN.etat.reglages.animations ? "" : "sans-anim";
    JN.Ecrans.majLateral();
    JN.Ecrans[t.nom](zone, t.params);
    if ((t.nom === "accueil" || t.nom === "sapin") && JN.Theme.neige) { JN.Ecrans.neige(neige); }
  }
};

JN.Ecrans = {
  // ---------- briques communes ----------
  carte: function (o) {
    var b = JN.U.bouton("carte" + (o.petite ? " petite" : "") + (o.mini ? " mini" : "") + (o.off ? " off" : ""), null, function () { if (!o.off && o.clic) { o.clic(); } });
    if (o.largeur) { b.style.width = o.largeur + "px"; }
    b.appendChild(JN.U.img(o.img, "", ""));
    b.appendChild(JN.U.el("span", "lib", o.lib));
    if (o.det) { b.appendChild(JN.U.el("span", "det", o.det)); }
    if (o.etoiles !== undefined) { b.appendChild(JN.Ecrans.ligneEtoiles(o.etoiles)); }
    return b;
  },
  ligneEtoiles: function (n, anim) {
    var s = JN.U.el("span", "etoiles-ligne"), i, im;
    for (i = 0; i < 3; i++) {
      im = JN.U.img(i < n ? "img/ui/etoile.png" : "img/ui/etoile-vide.png", (anim && i < n) ? "etoile-anim" : "", "");
      if (anim && i < n) { im.style.webkitAnimationDelay = (i * 0.35) + "s"; im.style.animationDelay = (i * 0.35) + "s"; }
      s.appendChild(im);
    }
    return s;
  },
  titre: function (zone, t) { zone.appendChild(JN.U.el("h1", "titre", t)); },
  neige: function (n) {
    if (!JN.etat.reglages.animations) { return; }
    var i, f;
    for (i = 0; i < JN.Theme.nbFlocons; i++) {
      f = JN.U.img(JN.Theme.imgFlocon, "flocon", ""); f.style.left = JN.U.rnd(680) + "px";
      f.style.webkitAnimationDelay = "-" + JN.U.rnd(9) + "s"; f.style.animationDelay = "-" + JN.U.rnd(9) + "s";
      f.style.webkitAnimationDuration = (7 + JN.U.rnd(5)) + "s"; f.style.animationDuration = (7 + JN.U.rnd(5)) + "s";
      n.appendChild(f);
    }
  },
  majLateral: function () {
    var son = document.getElementById("b-son"), t = document.getElementById("total"), r = document.getElementById("b-retour");
    JN.U.vider(son).appendChild(JN.U.img(JN.etat.reglages.son ? "img/ui/haut-parleur.png" : "img/ui/muet.png", "", ""));
    JN.U.vider(t);
    t.appendChild(JN.U.img("img/ui/etoile.png", "", ""));
    t.appendChild(document.createTextNode(String(JN.Etoiles.total())));
    r.style.opacity = JN.Nav.pile.length > 1 ? "1" : "0.4";
  },
  nomMatiere: function (m) { return m === "fr" ? "français" : "maths"; },

  // ---------- accueil ----------
  accueil: function (zone) {
    var r = JN.etat.reprise, pend = JN.Etoiles.cadeauxEnAttente(), rang = JN.U.el("div", "rang");
    JN.Ecrans.titre(zone, JN.Theme.titre);
    rang.style.marginTop = "36px";
    if (r) {
      var jr = JN.Jeux.trouver(r.matiere, r.jeu);
      rang.appendChild(JN.Ecrans.carte({ img: jr.icone, lib: "continuer", det: JN.Ecrans.nomMatiere(r.matiere), largeur: 156, clic: function () { JN.Partie.reprendre(); } }));
    }
    rang.appendChild(JN.Ecrans.carte({ img: "img/ui/etoile.png", lib: "jouer", largeur: 156, clic: function () { JN.Nav.aller("matiere"); } }));
    rang.appendChild(JN.Ecrans.carte({ img: "img/ui/sapin.png", lib: "mon sapin", largeur: 156, clic: function () { JN.Nav.aller("sapin"); } }));
    if (pend > 0) {
      var c = JN.Ecrans.carte({ img: JN.Theme.imgCadeau, lib: "cadeau !", largeur: 156, clic: function () { JN.Nav.aller("cadeau"); } });
      c.getElementsByTagName("img")[0].className = "secoue";
      rang.appendChild(c);
    }
    zone.appendChild(rang);
    var p = JN.U.bouton("btn", JN.U.img("img/ui/cadenas.png", "", ""), function () { JN.Nav.aller("parent-porte"); });
    p.style.position = "absolute"; p.style.right = "8px"; p.style.bottom = "8px"; p.style.width = "80px"; p.style.height = "80px"; p.style.padding = "0"; p.style.opacity = "0.55";
    p.getElementsByTagName("img")[0].style.width = "48px"; p.getElementsByTagName("img")[0].style.height = "48px";
    zone.appendChild(p);
  },

  // ---------- matière ----------
  matiere: function (zone) {
    var rang = JN.U.el("div", "rang");
    JN.Ecrans.titre(zone, "choisis");
    rang.style.marginTop = "34px";
    rang.appendChild(JN.Ecrans.carte({ img: "img/ui/livre-fr.png", lib: "français", clic: function () { JN.Nav.aller("monde", { mat: "fr" }); } }));
    rang.appendChild(JN.Ecrans.carte({ img: "img/ui/cubes.png", lib: "maths", clic: function () { JN.Nav.aller("monde", { mat: "ma" }); } }));
    zone.appendChild(rang);
  },

  // ---------- monde ----------
  monde: function (zone, p) {
    var rang = JN.U.el("div", "rang"), m;
    JN.Ecrans.titre(zone, JN.Ecrans.nomMatiere(p.mat) + " : quel monde ?");
    rang.style.marginTop = "26px";
    function une(m) {
      var ouvert = JN.Etoiles.mondeOuvert(p.mat, m), d = JN.Data.monde(m);
      var det = p.mat === "fr" ? d.fr.titre : d.maths.titre;
      var c = JN.Ecrans.carte({ img: ouvert ? "img/ui/etoile.png" : "img/ui/cadenas.png", lib: String(m), det: det, off: !ouvert, largeur: 104, petite: true,
        clic: function () { JN.Nav.aller("jeux", { mat: p.mat, monde: m }); } });
      c.getElementsByTagName("span")[0].style.fontSize = "46px"; c.getElementsByTagName("span")[1].style.fontSize = "15px";
      return c;
    }
    for (m = 0; m < JN.Data.NB_MONDES; m++) { rang.appendChild(une(m)); }
    zone.appendChild(rang);
  },

  // ---------- jeux d'un monde ----------
  jeux: function (zone, p) {
    var rang = JN.U.el("div", "rang"), liste = JN.Jeux.duMonde(p.mat, p.monde), i;
    JN.Ecrans.titre(zone, "monde " + p.monde);
    rang.style.marginTop = liste.length > 5 ? "6px" : "22px";
    function un(j) {
      var tot = 0, k;
      for (k = 0; k < 3; k++) { tot += JN.Etoiles.obtenues(p.mat, p.monde, j.id, JN.Etoiles.NIVEAUX[k]); }
      return JN.Ecrans.carte({ img: j.icone, lib: j.nom, det: tot + " / 9", petite: true, mini: liste.length > 5,
        clic: function () { JN.Nav.aller("niveau", { mat: p.mat, monde: p.monde, jeu: j.id }); } });
    }
    for (i = 0; i < liste.length; i++) { rang.appendChild(un(liste[i])); }
    zone.appendChild(rang);
  },

  // ---------- niveau ----------
  niveau: function (zone, p) {
    var rang = JN.U.el("div", "rang"), j = JN.Jeux.trouver(p.mat, p.jeu), k;
    JN.Ecrans.titre(zone, j.nom);
    rang.style.marginTop = "26px";
    function un(n) {
      var ouvert = JN.Etoiles.niveauOuvert(p.mat, p.monde, p.jeu, n);
      return JN.Ecrans.carte({ img: ouvert ? j.icone : "img/ui/cadenas.png", lib: n, off: !ouvert, largeur: 200,
        etoiles: JN.Etoiles.obtenues(p.mat, p.monde, p.jeu, n),
        clic: function () { JN.Partie.demarrer(p.mat, p.monde, p.jeu, n); } });
    }
    for (k = 0; k < 3; k++) { rang.appendChild(un(JN.Etoiles.NIVEAUX[k])); }
    zone.appendChild(rang);
  },

  // ---------- partie ----------
  partie: function (zone) { JN.Partie.afficher(zone); },

  // ---------- résultat ----------
  resultat: function (zone, p) {
    var pend = JN.Etoiles.cadeauxEnAttente(), rang = JN.U.el("div", "rang"), s;
    JN.Ecrans.titre(zone, JN.Theme.textes.bravo);
    s = JN.U.el("div", "rang"); s.style.marginTop = "0"; s.style.transform = "scale(1.6)"; s.style.webkitTransform = "scale(1.6)"; s.style.height = "70px"; s.style.paddingTop = "10px";
    s.appendChild(JN.Ecrans.ligneEtoiles(p.etoiles, true));
    zone.appendChild(s);
    zone.appendChild(JN.U.el("p", "sous", p.gain > 0 ? ("+ " + p.gain + (p.gain > 1 ? " étoiles" : " étoile")) : "ton meilleur score est gardé"));
    if (pend > 0) {
      var g = JN.U.bouton("btn", null, function () { JN.Nav.aller("cadeau"); });
      g.appendChild(JN.U.img(JN.Theme.imgCadeau, "secoue", "")); g.lastChild.style.width = "64px"; g.lastChild.style.height = "64px";
      g.appendChild(document.createTextNode(" ouvre ton cadeau"));
      g.style.fontSize = "30px"; g.style.margin = "4px";
      var gr = JN.U.el("div", "rang"); gr.appendChild(g); zone.appendChild(gr);
    }
    rang.style.marginTop = "0";
    rang.appendChild(JN.Ecrans.carte({ img: "img/ui/coche.png", lib: "rejouer", petite: true, clic: function () { JN.Partie.demarrer(p.mat, p.monde, p.jeu, p.niveau); } }));
    rang.appendChild(JN.Ecrans.carte({ img: JN.Jeux.trouver(p.mat, p.jeu).icone, lib: "suite", petite: true, clic: function () { JN.Nav.retour(); } }));
    rang.appendChild(JN.Ecrans.carte({ img: "img/ui/sapin.png", lib: "sapin", petite: true, clic: function () { JN.Nav.aller("sapin"); } }));
    rang.lastChild.style.height = "140px"; rang.childNodes[0].style.height = "140px"; rang.childNodes[1].style.height = "140px";
    zone.appendChild(rang);
  },

  // ---------- cadeau ----------
  cadeau: function (zone) {
    var etat = { ouvert: false };
    function ecran() {
      JN.U.vider(zone);
      var pend = JN.Etoiles.cadeauxEnAttente();
      if (!etat.ouvert) {
        if (pend < 1) { JN.Ecrans.titre(zone, "pas de cadeau"); return; }
        JN.Ecrans.titre(zone, JN.Theme.textes.cadeau);
        var b = JN.U.bouton("btn", null, function () {
          var c = JN.Etoiles.ouvrirCadeau();
          etat.ouvert = true; etat.c = c; ecran();
        });
        b.style.border = "0"; b.style.background = "transparent"; b.style.marginTop = "20px";
        b.appendChild(JN.U.img(JN.Theme.imgCadeau, "secoue", "")); b.lastChild.style.width = "220px"; b.lastChild.style.height = "220px";
        zone.appendChild(JN.U.el("div", "rang")).appendChild(b);
        zone.appendChild(JN.U.el("p", "sous", "clique sur le cadeau"));
      } else {
        JN.Ecrans.titre(zone, "tu as gagné");
        var r = JN.U.el("div", "rang"), d = JN.U.img(JN.Etoiles.imageCadeau(etat.c), "ouvre", "");
        d.style.width = "190px"; d.style.height = "190px"; d.style.marginTop = "10px";
        r.appendChild(d); zone.appendChild(r);
        zone.appendChild(JN.U.el("p", "sous", JN.Etoiles.nomCadeau(etat.c)));
        var bas = JN.U.el("div", "rang");
        bas.appendChild(JN.U.bouton("btn", "mon sapin", function () { JN.Nav.aller("sapin"); }));
        if (JN.Etoiles.cadeauxEnAttente() > 0) { bas.appendChild(JN.U.bouton("btn", "un autre", function () { etat.ouvert = false; ecran(); })); }
        zone.appendChild(bas);
      }
    }
    ecran();
  }
};

// ---------- démarrage ----------
(function () {
  function adapter() {
    var sc = document.getElementById("scene"), w = window.innerWidth || document.documentElement.clientWidth, h = window.innerHeight || document.documentElement.clientHeight;
    var s = Math.min(w / 800, h / 450);
    sc.style.webkitTransform = "scale(" + s + ")"; sc.style.transform = "scale(" + s + ")";
    sc.style.left = Math.max(0, (w - 800 * s) / 2) + "px"; sc.style.top = Math.max(0, (h - 450 * s) / 2) + "px";
  }
  window.JN_demarrer = function () {
    JN.Theme.appliquer();
    JN.Sauvegarde.charger();
    adapter(); window.onresize = adapter;
    document.getElementById("b-maison").onclick = function () { JN.Nav.maison(); };
    document.getElementById("b-retour").onclick = function () { JN.Nav.retour(); };
    document.getElementById("b-son").onclick = function () {
      JN.etat.reglages.son = !JN.etat.reglages.son; if (!JN.etat.reglages.son) { JN.Son.arreter(); }
      JN.Sauvegarde.sauver(); JN.Ecrans.majLateral();
    };
    JN.Nav.maison();
  };
})();
