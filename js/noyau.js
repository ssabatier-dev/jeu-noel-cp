// Outils communs : DOM, hasard, accès aux données, son. ES5 uniquement.
var JN = window.JN = window.JN || {};

JN.U = {
  el: function (tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) { n.className = cls; }
    if (txt !== undefined && txt !== null) { n.appendChild(document.createTextNode(txt)); }
    return n;
  },
  vider: function (n) { while (n.firstChild) { n.removeChild(n.firstChild); } return n; },
  img: function (src, cls, alt) {
    var i = document.createElement("img"); i.src = src; i.alt = alt || ""; if (cls) { i.className = cls; } return i;
  },
  rnd: function (n) { return Math.floor(Math.random() * n); },
  entre: function (a, b) { return a + JN.U.rnd(b - a + 1); },
  pick: function (t) { return t[JN.U.rnd(t.length)]; },
  copie: function (t) { return t.slice(0); },
  melange: function (t) {
    var a = t.slice(0), i, j, x;
    for (i = a.length - 1; i > 0; i--) { j = JN.U.rnd(i + 1); x = a[i]; a[i] = a[j]; a[j] = x; }
    return a;
  },
  index: function (t, v) { var i; for (i = 0; i < t.length; i++) { if (t[i] === v) { return i; } } return -1; },
  contient: function (t, v) { return JN.U.index(t, v) >= 0; },
  addCls: function (n, c) { if ((" " + n.className + " ").indexOf(" " + c + " ") < 0) { n.className += " " + c; } },
  delCls: function (n, c) { n.className = (" " + n.className + " ").replace(" " + c + " ", " ").replace(/^\s+|\s+$/g, ""); },
  // bouton cliquable : clic simple uniquement
  bouton: function (cls, contenu, clic) {
    var b = document.createElement("button");
    b.type = "button"; b.className = cls;
    if (typeof contenu === "string") { b.appendChild(document.createTextNode(contenu)); }
    else if (contenu) { b.appendChild(contenu); }
    b.onclick = clic;
    return b;
  },
  // même pas de glisser-déposer : on évite aussi la sélection de texte
  attendre: function (ms, f) { return setTimeout(f, ms); }
};

// Données des mondes (data/monde*.js)
JN.Data = {
  NB_MONDES: 6,
  monde: function (m) { return window.JN_DONNEES[m]; },
  graphemesJusque: function (m) {
    var r = [], i, j, g;
    for (i = 0; i <= m; i++) { g = JN.Data.monde(i).fr.graphemes; for (j = 0; j < g.length; j++) { r.push(g[j]); } }
    return r;
  },
  motsJusque: function (m) {
    var r = [], i, j, w;
    for (i = 0; i <= m; i++) { w = JN.Data.monde(i).fr.mots; for (j = 0; j < w.length; j++) { w[j].monde = i; r.push(w[j]); } }
    return r;
  },
  phrasesJusque: function (m) {
    var r = [], i, j, p;
    for (i = 0; i <= m; i++) { p = JN.Data.monde(i).fr.phrases; for (j = 0; j < p.length; j++) { r.push(p[j]); } }
    return r;
  },
  // groupes de graphèmes qui se ressemblent (utilisés pour les choix « proches »)
  proches: function (g, m) {
    var r = [], i, j, k, grp;
    for (i = 0; i <= m; i++) {
      grp = JN.Data.monde(i).fr.proches;
      for (j = 0; j < grp.length; j++) {
        if (JN.U.contient(grp[j], g)) { for (k = 0; k < grp[j].length; k++) { if (grp[j][k] !== g) { r.push(grp[j][k]); } } }
      }
    }
    return r;
  },
  reglagesMaths: function (m, jeu, niveau) { return JN.Data.monde(m).maths.jeux[jeu][niveau]; },
  maxMaths: function (m) { return JN.Data.monde(m).maths.max; },
  // N choix dont la bonne réponse, parmi un ensemble ; les « proches » d'abord (niveau difficile)
  choisirDistracteurs: function (cible, pool, n, proches) {
    var res = [], i, c, autres = [];
    for (i = 0; i < proches.length; i++) { if (proches[i] !== cible && JN.U.contient(pool, proches[i]) && !JN.U.contient(res, proches[i])) { res.push(proches[i]); } }
    res = JN.U.melange(res);
    for (i = 0; i < pool.length; i++) { if (pool[i] !== cible && !JN.U.contient(res, pool[i]) && !JN.U.contient(autres, pool[i])) { autres.push(pool[i]); } }
    autres = JN.U.melange(autres);
    c = res.concat(autres);
    return c.slice(0, n - 1);
  },
  // texte d'un mot avec les lettres muettes grisées : retourne un noeud
  motEnNoeud: function (mot, avecSyllabes) {
    var s = JN.U.el("span", "mot"), i, t, ch;
    if (avecSyllabes && mot.syl) {
      var pos = 0, k, sy, g;
      for (k = 0; k < mot.syl.length; k++) {
        sy = JN.U.el("span", "syl");
        var reste = mot.syl[k].length, txt = "";
        while (pos < mot.g.length && txt.length < mot.syl[k].length) {
          g = JN.U.el("span", JN.U.contient(mot.muettes, pos) ? "mu" : "", mot.g[pos]);
          sy.appendChild(g); txt += mot.g[pos]; pos++;
        }
        s.appendChild(sy);
      }
      return s;
    }
    for (i = 0; i < mot.g.length; i++) {
      ch = JN.U.el("span", JN.U.contient(mot.muettes, i) ? "mu" : "", mot.g[i]); s.appendChild(ch);
    }
    return s;
  }
};

// Son : voix enregistrée par le parent (MP3). Sans fichier ou en sourdine, le jeu continue sans erreur.
JN.Son = {
  courant: null,
  manquants: {},
  versWav: {},
  CORR: { "é": "e-aigu", "è": "e-grave", "ê": "e-circ", "ë": "e-trema", "ç": "c-cedille", "œ": "oe", "à": "a-grave", "ù": "u-grave",
          "â": "a-circ", "î": "i-circ", "ô": "o-circ", "û": "u-circ", "ï": "i-trema" },
  slug: function (t) {
    var r = "", i, c; t = t.toLowerCase();
    for (i = 0; i < t.length; i++) {
      c = t.charAt(i);
      if (JN.Son.CORR[c]) { r += JN.Son.CORR[c]; } else if (/[a-z0-9]/.test(c)) { r += c; } else { r += "_"; }
    }
    return r;
  },
  urlMot: function (id) { return "son/mot-" + id + ".mp3"; },
  urlSyl: function (s) { return "son/syl-" + JN.Son.slug(s) + ".mp3"; },
  urlLettre: function (g) { return "son/lettre-" + JN.Son.slug(g) + ".mp3"; },
  urlConsigne: function (id) { return "son/consigne-" + id + ".mp3"; },
  actif: function () { return !!(JN.etat && JN.etat.reglages.son); },
  arreter: function () { try { if (JN.Son.courant) { JN.Son.courant.pause(); } } catch (e) {} JN.Son.courant = null; },
  // apresManque : appelé si le son ne peut pas être joué (fichier absent, sourdine, pas de lecteur)
  jouer: function (url, apresManque) {
    var a;
    function manque() { JN.Son.manquants[url] = true; if (apresManque) { apresManque(); } }
    if (!JN.Son.actif()) { if (apresManque) { apresManque(); } return; }
    if (JN.Son.manquants[url]) { if (apresManque) { apresManque(); } return; }
    try {
      JN.Son.arreter();
      a = window.Audio ? new Audio() : document.createElement("audio");
      if (!a.play) { manque(); return; }
      a.volume = 0.8;
      // un enregistrement .mp3 est prioritaire ; sinon on essaie le .wav de la voix de synthèse
      var wav = url.replace(/\.mp3$/, ".wav");
      if (wav === url || JN.Son.versWav[url]) { a.onerror = manque; }
      else {
        a.onerror = function () {
          JN.Son.versWav[url] = true; a.onerror = manque; a.src = wav;
          var p2 = a.play(); if (p2 && p2.then) { p2.then(null, function () {}); }
        };
      }
      a.src = JN.Son.versWav[url] ? wav : url;
      JN.Son.courant = a;
      var p = a.play();
      if (p && p.then) { p.then(null, function () {}); }
    } catch (e) { manque(); }
  }
};

// Registre des jeux
JN.Jeux = {
  liste: [],
  ajouter: function (j) { JN.Jeux.liste.push(j); },
  trouver: function (mat, id) {
    var i; for (i = 0; i < JN.Jeux.liste.length; i++) { if (JN.Jeux.liste[i].mat === mat && JN.Jeux.liste[i].id === id) { return JN.Jeux.liste[i]; } }
    return null;
  },
  // jeux proposés dans un monde
  duMonde: function (mat, monde) {
    var r = [], i, j, ids;
    if (mat === "fr") {
      ids = JN.Data.monde(monde).fr.jeux;
      for (i = 0; i < ids.length; i++) { j = JN.Jeux.trouver("fr", ids[i]); if (j) { r.push(j); } }
    } else {
      ids = JN.Data.monde(monde).maths.liste;
      for (i = 0; i < ids.length; i++) { j = JN.Jeux.trouver("ma", ids[i]); if (j) { r.push(j); } }
    }
    return r;
  }
};
