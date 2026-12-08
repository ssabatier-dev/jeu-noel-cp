// Jeux de maths des mondes 3 à 5 : doubles et moitiés, horloge, longueurs, droite graduée, petits problèmes.
(function () {
  var NIV = ["facile", "moyen", "difficile"];
  function dejaListe(c, champ) { var r = [], i; for (i = 0; i < c.deja.length; i++) { r.push(c.deja[i][champ]); } return r; }

  // ---------------------------------------------------------------- doubles et moitiés
  JN.Jeux.ajouter({
    id: "doubles", mat: "ma", nom: "doubles", consigne: "le double", icone: "img/jeux/doubles.png",
    generer: function (c) {
      var cfg = c.cfg, deja = dejaListe(c, "n"), n, essai = 0, mode = "double", rep;
      if (cfg.moitie && cfg.hmax >= 4 && Math.random() < 0.4) { mode = "moitie"; }
      do {
        n = mode === "moitie" ? 2 * JN.U.entre(1, Math.floor(cfg.hmax / 2)) : JN.U.entre(1, Math.max(1, cfg.dmax));
        essai++;
      } while (JN.U.contient(deja, n) && essai < 30);
      rep = mode === "moitie" ? n / 2 : n * 2;
      return { mode: mode, n: n, rep: rep, options: JN.Maths.options(rep, 0, rep + 6, cfg.choix) };
    },
    rendre: function (zone, q, api) {
      var vis = JN.U.el("div", "rang"), bas = JN.U.el("div", "rang"), s;
      api.consigne(q.mode === "moitie" ? "la moitié de " + q.n : "le double de " + q.n);
      vis.style.marginTop = "16px"; vis.style.height = "150px";
      if (q.mode === "double" && q.n <= 5) {
        vis.appendChild(JN.Maths.cadeaux(q.n)); s = JN.U.el("span", "grand", "+"); s.style.verticalAlign = "middle"; vis.appendChild(s); vis.appendChild(JN.Maths.cadeaux(q.n));
      } else if (q.mode === "double") {
        s = JN.U.el("span", "grand", q.n + " + " + q.n); s.style.lineHeight = "150px"; vis.appendChild(s);
      } else {
        s = JN.U.el("span", "grand", String(q.n)); s.style.lineHeight = "150px"; vis.appendChild(s);
      }
      zone.appendChild(vis); zone.appendChild(bas);
      var dire = function () { api.jouer(JN.Son.urlConsigne("doubles-" + q.mode), function () {}); };
      api.surReecouter(dire);
      JN.Maths.boutonsNombres(bas, q, api, q.options, q.rep, (q.mode === "moitie" ? "moitié " : "double ") + q.n, { reecouter: dire });
    }
  });

  // ---------------------------------------------------------------- horloge
  function heure(h, m) { return m === 0 ? h + " h" : h + " h " + m; }
  JN.Jeux.ajouter({
    id: "horloge", mat: "ma", nom: "horloge", consigne: "quelle heure ?", icone: "img/jeux/horloge.png",
    generer: function (c) {
      var k = JN.U.index(NIV, c.niveau), perm = k === 0 ? [0] : (k === 1 ? [0, 30] : [0, 15, 30, 45]), nb = k + 2;
      var deja = dejaListe(c, "txt"), h, m, essai = 0, txt, cand = [], i, res = [];
      do { h = JN.U.entre(1, 12); m = JN.U.pick(perm); txt = heure(h, m); essai++; } while (JN.U.contient(deja, txt) && essai < 30);
      for (i = 0; i < perm.length; i++) { if (perm[i] !== m) { cand.push(heure(h, perm[i])); } }
      cand.push(heure(h % 12 + 1, m)); cand.push(heure((h + 10) % 12 + 1, m));
      // confusion classique : on lit la petite aiguille comme la grande
      var echange = h * 5 % 60;
      if (m % 5 === 0 && m > 0 && JN.U.contient(perm, echange) && heure(m / 5, echange) !== txt) { cand.push(heure(m / 5, echange)); }
      cand = JN.U.melange(cand);
      for (i = 0; i < cand.length && res.length < nb - 1; i++) { if (cand[i] !== txt && !JN.U.contient(res, cand[i])) { res.push(cand[i]); } }
      res.push(txt);
      return { h: h, m: m, txt: txt, options: JN.U.melange(res) };
    },
    rendre: function (zone, q, api) {
      var S = 150, C = S / 2, cad = JN.U.el("div", "horloge"), i, a, bas = JN.U.el("div", "rang");
      cad.style.width = S + "px"; cad.style.height = S + "px"; cad.style.marginTop = "2px";
      var im = JN.U.img("img/ui/horloge.png", "", ""); im.style.width = S + "px"; im.style.height = S + "px"; cad.appendChild(im);
      for (i = 1; i <= 12; i++) {
        a = (i * 30 - 90) * Math.PI / 180;
        var nb = JN.U.el("span", "", String(i));
        nb.style.position = "absolute"; nb.style.width = "28px"; nb.style.height = "24px"; nb.style.lineHeight = "24px"; nb.style.textAlign = "center";
        nb.style.fontSize = "16px"; nb.style.fontWeight = "bold";
        nb.style.left = Math.round(C + 43 * Math.cos(a) - 14) + "px"; nb.style.top = Math.round(C + 43 * Math.sin(a) - 12) + "px";
        cad.appendChild(nb);
      }
      function aiguille(long, ep, deg, coul) {
        var d = JN.U.el("div", "aig"), r = "rotate(" + deg + "deg)";
        d.style.left = C + "px"; d.style.top = C + "px"; d.style.width = long + "px"; d.style.height = ep + "px"; d.style.marginTop = (-ep / 2) + "px";
        d.style.background = coul; d.style.webkitTransform = r; d.style.transform = r; cad.appendChild(d);
      }
      aiguille(33, 8, (q.h % 12) * 30 + q.m * 0.5 - 90, "#263238");
      aiguille(52, 5, q.m * 6 - 90, "#c62828");
      zone.appendChild(cad); bas.style.marginTop = "6px"; zone.appendChild(bas);
      var dire = function () { api.jouer(JN.Son.urlConsigne("horloge"), function () {}); };
      api.surReecouter(dire);
      var opts = [];
      for (i = 0; i < q.options.length; i++) { (function (t) { opts.push({ id: t, contenu: function () { return document.createTextNode(t); } }); })(q.options[i]); }
      var ob = JN.Choix.rendre(bas, q, api, { options: opts, correct: q.txt, cible: q.txt, reecouter: dire }), kk;
      for (kk in ob.boutons) { ob.boutons[kk].style.fontSize = "32px"; ob.boutons[kk].style.margin = "4px"; ob.boutons[kk].style.padding = "0 12px"; }
    }
  });

  // ---------------------------------------------------------------- longueurs
  JN.Jeux.ajouter({
    id: "longueurs", mat: "ma", nom: "longueurs", consigne: "le plus long", icone: "img/jeux/longueurs.png",
    generer: function (c) {
      var cfg = c.cfg, i, essai = 0, lens, ok, j;
      if (cfg.mode === "mesurer") {
        var len = JN.U.entre(2, cfg.max), deja = dejaListe(c, "len");
        while (JN.U.contient(deja, len) && essai < 20) { len = JN.U.entre(2, cfg.max); essai++; }
        return { mode: "mesurer", len: len, max: cfg.max, options: JN.Maths.options(len, 1, cfg.max, cfg.choix) };
      }
      do {
        lens = []; for (i = 0; i < cfg.nb; i++) { lens.push(JN.U.entre(2, cfg.max)); }
        ok = true;
        for (i = 0; i < lens.length; i++) { for (j = i + 1; j < lens.length; j++) { if (Math.abs(lens[i] - lens[j]) < 2) { ok = false; } } }
        essai++;
      } while (!ok && essai < 200);
      if (!ok) { lens = [3, 6, 9, 12].slice(0, cfg.nb); }
      return { mode: "comparer", lens: lens, long: Math.random() < 0.6 };
    },
    rendre: function (zone, q, api) {
      var i, o, bas = JN.U.el("div", "rang"), dire = function () { api.jouer(JN.Son.urlConsigne("longueurs-" + (q.mode === "mesurer" ? "mesurer" : (q.long ? "long" : "court"))), function () {}); };
      api.surReecouter(dire);
      if (q.mode === "mesurer") {
        api.consigne("quelle longueur ?");
        var w = Math.min(46, Math.floor(620 / (q.max + 1))), total = w * q.max, reg = JN.U.el("div", "reglet");
        reg.style.width = (total + 60) + "px"; reg.style.marginTop = "34px"; reg.style.height = "130px";
        var b = JN.U.el("div", "barre-l"); b.style.position = "absolute"; b.style.left = "30px"; b.style.top = "0"; b.style.width = (q.len * w) + "px"; reg.appendChild(b);
        var ligne = JN.U.el("div", ""); ligne.style.position = "absolute"; ligne.style.left = "30px"; ligne.style.top = "56px"; ligne.style.width = total + "px"; ligne.style.height = "4px"; ligne.style.background = "#263238"; reg.appendChild(ligne);
        for (i = 0; i <= q.max; i++) {
          var g = JN.U.el("div", "grad"); g.style.left = (30 + i * w) + "px"; g.style.top = "46px"; reg.appendChild(g);
          var n = JN.U.el("div", "grad-n", String(i)); n.style.left = (30 + i * w) + "px"; n.style.top = "74px"; n.style.fontSize = w < 38 ? "20px" : "26px"; n.style.width = "40px"; n.style.marginLeft = "-20px"; reg.appendChild(n);
        }
        var cw = JN.U.el("div", "rang"); cw.appendChild(reg); zone.appendChild(cw);
        bas.style.marginTop = "6px"; zone.appendChild(bas);
        JN.Maths.boutonsNombres(bas, q, api, q.options, q.len, "longueur " + q.len, { reecouter: dire });
        return;
      }
      api.consigne(q.long ? "le plus long" : "le plus court");
      var cibleIdx = 0, opts = [], couleurs = ["#ef5350", "#42a5f5", "#66bb6a", "#ffa726"];
      for (i = 1; i < q.lens.length; i++) { if (q.long ? q.lens[i] > q.lens[cibleIdx] : q.lens[i] < q.lens[cibleIdx]) { cibleIdx = i; } }
      for (i = 0; i < q.lens.length; i++) {
        (function (k) {
          opts.push({ id: String(k), etiquette: q.lens[k], contenu: function () {
            var d = JN.U.el("div", "barre-l"); d.style.width = (q.lens[k] * 38) + "px"; d.style.background = couleurs[k]; d.style.borderColor = "#263238"; return d;
          } });
        })(i);
      }
      bas.style.marginTop = "10px"; zone.appendChild(bas);
      o = JN.Choix.rendre(bas, q, api, { options: opts, correct: String(cibleIdx), cible: (q.long ? "plus long " : "plus court ") + q.lens.join("/"), reecouter: dire });
      for (i in o.boutons) { o.boutons[i].style.display = "block"; o.boutons[i].style.margin = "6px auto"; o.boutons[i].style.width = "520px"; o.boutons[i].style.minHeight = "64px"; o.boutons[i].style.textAlign = "left"; o.boutons[i].style.padding = "8px 12px"; }
    }
  });

  // ---------------------------------------------------------------- droite graduée
  JN.Jeux.ajouter({
    id: "droite", mat: "ma", nom: "droite graduée", consigne: "quel nombre ?", icone: "img/jeux/droite.png",
    generer: function (c) {
      var cfg = c.cfg, k = JN.U.index(NIV, c.niveau), n = Math.round((cfg.max - cfg.min) / cfg.pas), cands = [], i, idx, essai = 0, deja = dejaListe(c, "idx");
      for (i = 1; i < n; i++) {
        if (k === 0 || (k === 1 && i % 2 === 1) || (k === 2 && i !== Math.round(n / 2))) { cands.push(i); }
      }
      do { idx = JN.U.pick(cands); essai++; } while (JN.U.contient(deja, idx) && essai < 20);
      var rep = cfg.min + idx * cfg.pas, pool = [], d, res = [];
      for (d = -3; d <= 3; d++) { var v = rep + d * cfg.pas; if (d !== 0 && v >= cfg.min && v <= cfg.max) { pool.push(v); } }
      pool.sort(function (a, b) { return Math.abs(a - rep) - Math.abs(b - rep); });
      pool = JN.U.melange(pool.slice(0, 4));
      res = pool.slice(0, cfg.choix - 1); res.push(rep);
      return { min: cfg.min, max: cfg.max, pas: cfg.pas, n: n, idx: idx, rep: rep, k: k, options: JN.U.melange(res) };
    },
    rendre: function (zone, q, api) {
      var reg = JN.U.el("div", ""), i, x0 = 84, ec = 54, bas = JN.U.el("div", "rang");
      reg.style.position = "relative"; reg.style.height = "130px"; reg.style.marginTop = "56px";
      var li = JN.U.el("div", ""); li.style.position = "absolute"; li.style.left = x0 + "px"; li.style.top = "10px"; li.style.width = (q.n * ec) + "px"; li.style.height = "4px"; li.style.background = "#263238"; reg.appendChild(li);
      for (i = 0; i <= q.n; i++) {
        var g = JN.U.el("div", "grad"); g.style.left = (x0 + i * ec) + "px"; reg.appendChild(g);
        var mil = Math.round(q.n / 2), etiq = (i === 0 || i === q.n) || (q.k === 0 && i !== q.idx) || (q.k === 1 && i % 2 === 0) || (q.k === 2 && i === mil);
        if (etiq) { var t = JN.U.el("div", "grad-n", String(q.min + i * q.pas)); t.style.left = (x0 + i * ec) + "px"; reg.appendChild(t); }
        if (i === q.idx) { var r = JN.U.el("div", "repere", "▼"); r.style.left = (x0 + i * ec + 1) + "px"; r.style.top = "-30px"; reg.appendChild(r); }
      }
      zone.appendChild(reg); bas.style.marginTop = "10px"; zone.appendChild(bas);
      var dire = function () { api.jouer(JN.Son.urlConsigne("droite"), function () {}); };
      api.surReecouter(dire);
      JN.Maths.boutonsNombres(bas, q, api, q.options, q.rep, "droite " + q.rep, { reecouter: dire });
    }
  });

  // ---------------------------------------------------------------- petits problèmes
  var CHOSES = ["cadeaux", "bonbons", "étoiles", "boules", "biscuits", "bougies"];
  JN.Jeux.ajouter({
    id: "problemes", mat: "ma", nom: "problèmes", consigne: "lis, puis calcule", icone: "img/jeux/problemes.png",
    generer: function (c) {
      var cfg = c.cfg, mode = (cfg.ops.indexOf("-") >= 0 && Math.random() < 0.5) ? "-" : "+", a, b, rep, chose = JN.U.pick(CHOSES), deja = dejaListe(c, "txt"), essai = 0, lignes;
      do {
        if (mode === "+") { a = JN.U.entre(2, cfg.max - 2); b = JN.U.entre(2, cfg.max - a); rep = a + b; }
        else { a = JN.U.entre(4, cfg.max); b = JN.U.entre(2, a - 1); rep = a - b; }
        essai++;
      } while (JN.U.contient(deja, a + mode + b) && essai < 30);
      if (mode === "+") { lignes = ["il y a " + a + " " + chose + ".", "on en ajoute " + b + ".", "combien en tout ?"]; }
      else { lignes = ["il y a " + a + " " + chose + ".", "on en enlève " + b + ".", "combien en reste-t-il ?"]; }
      return { mode: mode, a: a, b: b, rep: rep, txt: a + mode + b, lignes: lignes, options: JN.Maths.options(rep, 0, cfg.max, cfg.choix) };
    },
    rendre: function (zone, q, api) {
      var h = JN.U.el("div", ""), i, bas = JN.U.el("div", "rang");
      h.style.marginTop = "14px"; h.style.minHeight = "140px";
      for (i = 0; i < q.lignes.length; i++) { h.appendChild(JN.U.el("div", "histoire", q.lignes[i])); }
      zone.appendChild(h); bas.style.marginTop = "12px"; zone.appendChild(bas);
      var dire = function () { api.jouer(JN.Son.urlConsigne("problemes"), function () {}); };
      api.surReecouter(dire);
      JN.Maths.boutonsNombres(bas, q, api, q.options, q.rep, q.txt, { reecouter: dire });
    }
  });
})();
