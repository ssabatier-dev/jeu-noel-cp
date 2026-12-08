// Mots fléchés en images : une grille, des images comme définitions, des lettres à cliquer.
// facile : 2 mots ; moyen : 3 mots ; difficile : 4 mots croisés.
// Une grille = une partie. Étoiles : 3 avec au plus 1 erreur, 2 avec au plus 4 erreurs, sinon 1 (seuils à ajuster).
(function () {
  function cle(x, y) { return x + "," + y; }

  // Essaie de placer des mots qui se croisent. Retourne la disposition ou null.
  function disposer(mots) {
    var lettres = {}, indices = {}, places = [], i, j, k;
    function valide(mot, x, y, dir) {
      var dx = dir === 0 ? 1 : 0, dy = dir === 0 ? 0 : 1, cr = 0, i2, cx, cy, ex;
      if (lettres[cle(x - dx, y - dy)] || indices[cle(x - dx, y - dy)]) { return -1; }
      if (lettres[cle(x + dx * mot.g.length, y + dy * mot.g.length)]) { return -1; }
      for (i2 = 0; i2 < mot.g.length; i2++) {
        cx = x + dx * i2; cy = y + dy * i2; ex = lettres[cle(cx, cy)];
        if (ex) {
          if (ex.g !== mot.g[i2] || ex.dirs[dir]) { return -1; }
          cr++;
        } else {
          if (indices[cle(cx, cy)]) { return -1; }
          if (lettres[cle(cx + dy, cy + dx)] || lettres[cle(cx - dy, cy - dx)]) { return -1; }
        }
      }
      return cr;
    }
    function poser(mot, x, y, dir) {
      var dx = dir === 0 ? 1 : 0, dy = dir === 0 ? 0 : 1, i2, k2, c, cells = [];
      for (i2 = 0; i2 < mot.g.length; i2++) {
        k2 = cle(x + dx * i2, y + dy * i2);
        if (!lettres[k2]) { lettres[k2] = { g: mot.g[i2], dirs: {} }; }
        lettres[k2].dirs[dir] = true;
        cells.push({ x: x + dx * i2, y: y + dy * i2 });
      }
      indices[cle(x - dx, y - dy)] = true;
      places.push({ mot: mot, x: x, y: y, dir: dir, cells: cells, clue: { x: x - dx, y: y - dy } });
    }
    poser(mots[0], 1, 1, 0);
    for (i = 1; i < mots.length; i++) {
      var cands = [], mot = mots[i], p, c2, dir, x0, y0, cells, cr;
      for (j = 0; j < places.length; j++) {
        p = places[j]; dir = 1 - p.dir;
        for (k = 0; k < p.cells.length; k++) {
          c2 = p.cells[k];
          for (var a = 0; a < mot.g.length; a++) {
            if (mot.g[a] !== lettres[cle(c2.x, c2.y)].g) { continue; }
            x0 = dir === 0 ? c2.x - a : c2.x; y0 = dir === 0 ? c2.y : c2.y - a;
            cr = valide(mot, x0, y0, dir);
            if (cr >= 1) { cands.push([x0, y0, dir]); }
          }
        }
      }
      if (!cands.length) { return null; }
      c2 = JN.U.pick(cands); poser(mot, c2[0], c2[1], c2[2]);
    }
    // limites de la grille (lettres et cases d'indice)
    var minx = 99, miny = 99, maxx = -99, maxy = -99;
    for (i = 0; i < places.length; i++) {
      var pts = places[i].cells.concat([places[i].clue]);
      for (j = 0; j < pts.length; j++) {
        minx = Math.min(minx, pts[j].x); maxx = Math.max(maxx, pts[j].x); miny = Math.min(miny, pts[j].y); maxy = Math.max(maxy, pts[j].y);
      }
    }
    if (maxx - minx + 1 > 9 || maxy - miny + 1 > 7) { return null; }
    var res = [];
    for (i = 0; i < places.length; i++) {
      var cs = [], pp = places[i];
      for (j = 0; j < pp.cells.length; j++) { cs.push([pp.cells[j].x - minx, pp.cells[j].y - miny]); }
      res.push({ mot: pp.mot, dir: pp.dir, cells: cs, clue: [pp.clue.x - minx, pp.clue.y - miny] });
    }
    return { mots: res, cols: maxx - minx + 1, rows: maxy - miny + 1 };
  }

  JN.Jeux.ajouter({
    id: "grille", mat: "fr", nom: "mots fléchés", consigne: "complète la grille", icone: "img/jeux/grille.png", nb: 1,
    generer: function (c) {
      var n = JN.U.index(["facile", "moyen", "difficile"], c.niveau) + 2, mots = JN.Data.motsJusque(c.monde), essai, d, choisis, k, i;
      var k2 = n === 2 ? 3 : (n === 3 ? 3 : 4);
      for (essai = 0; essai < 400; essai++) {
        choisis = JN.U.melange(mots).slice(0, n);
        d = disposer(choisis);
        if (d) { break; }
      }
      if (!d) {                                  // repli : mots l'un sous l'autre sans croisement
        d = { mots: [], cols: 0, rows: 0 };
        for (i = 0; i < n; i++) {
          var cs = []; for (k = 0; k < choisis[i].g.length; k++) { cs.push([1 + k, i * 2]); }
          d.mots.push({ mot: choisis[i], dir: 0, cells: cs, clue: [0, i * 2] });
          d.cols = Math.max(d.cols, choisis[i].g.length + 1); d.rows = i * 2 + 1;
        }
      }
      var pool = JN.Data.graphemesJusque(c.monde), opts = [], t;
      return { grille: d, nChoix: k2, niveau: c.niveau, monde: c.monde };
    },
    etoiles: function (r) { var err = r.ordre[0].e.err; return err <= 1 ? 3 : (err <= 4 ? 2 : 1); },
    rendre: function (zone, q, api) {
      var g = q.grille, e = q.e, cs = Math.min(64, Math.floor(330 / g.rows), Math.floor(420 / g.cols)), cells = {}, boutons = {};
      if (!e.faits) { e.faits = {}; }
      var pool = JN.Data.graphemesJusque(q.monde), grille = JN.U.el("div", "grille"), panneau = JN.U.el("div", ""), imgBox = JN.U.el("div", "rang"), choix = JN.U.el("div", "rang"), i, j;
      grille.style.position = "absolute"; grille.style.left = "10px"; grille.style.top = (10 + Math.floor((330 - g.rows * cs) / 2)) + "px"; grille.style.width = (g.cols * cs) + "px";
      panneau.style.position = "absolute"; panneau.style.left = "460px"; panneau.style.top = "0"; panneau.style.width = "240px";
      zone.appendChild(grille); zone.appendChild(panneau); panneau.appendChild(imgBox); panneau.appendChild(choix);

      function pos(x, y) { return { left: (x * cs) + "px", top: (y * cs) + "px", width: cs + "px", height: cs + "px" }; }
      function creer(x, y, cls, contenu) {
        var d = JN.U.el("div", "cel " + cls), p = pos(x, y), k;
        for (k in p) { d.style[k] = p[k]; }
        d.style.fontSize = Math.floor(cs * 0.6) + "px"; d.style.lineHeight = (cs - 6) + "px";
        if (contenu) { d.appendChild(contenu); }
        grille.appendChild(d); return d;
      }
      for (i = 0; i < g.mots.length; i++) {
        var w = g.mots[i], im = JN.U.img(w.mot.image, "", w.mot.mot);
        creer(w.clue[0], w.clue[1], "indic", im);
        for (j = 0; j < w.cells.length; j++) {
          var k = cle(w.cells[j][0], w.cells[j][1]);
          if (!cells[k]) { cells[k] = creer(w.cells[j][0], w.cells[j][1], "", null); }
        }
      }
      // étape courante : premier mot non terminé, première case vide
      function suivant() {
        var a, b, w2;
        for (a = 0; a < g.mots.length; a++) {
          w2 = g.mots[a];
          for (b = 0; b < w2.cells.length; b++) { if (!e.faits[cle(w2.cells[b][0], w2.cells[b][1])]) { return { mot: a, case: b }; } }
        }
        return null;
      }
      function dire(w3) { api.jouer(w3.mot.son, function () { api.indice("(son absent : « " + w3.mot.mot + " »)"); }); }
      function dessiner() {
        var a, b, k3, s = suivant(), w3, c, cible;
        for (k3 in cells) {
          JN.U.delCls(cells[k3], "cour");
          if (e.faits[k3]) { JN.U.vider(cells[k3]); cells[k3].appendChild(document.createTextNode(lettreDe(k3))); }
        }
        JN.U.vider(imgBox); JN.U.vider(choix); boutons = {};
        if (!s) { return; }
        w3 = g.mots[s.mot];
        for (b = 0; b < w3.cells.length; b++) { if (!e.faits[cle(w3.cells[b][0], w3.cells[b][1])]) { JN.U.addCls(cells[cle(w3.cells[b][0], w3.cells[b][1])], "cour"); } }
        var im2 = JN.U.img(w3.mot.image, "", w3.mot.mot); im2.style.width = "100px"; im2.style.height = "100px"; imgBox.appendChild(im2);
        cible = w3.mot.g[s.case];
        var opts = JN.Data.choisirDistracteurs(cible, pool, q.nChoix, q.niveau === "difficile" ? JN.Data.proches(cible, q.monde) : []);
        opts.push(cible); opts = JN.U.melange(opts);
        if (!e.ordreChoix) { e.ordreChoix = {}; }
        var ck = s.mot + "." + s.case;
        if (!e.ordreChoix[ck]) { e.ordreChoix[ck] = opts; } else { opts = e.ordreChoix[ck]; }
        for (a = 0; a < opts.length; a++) {
          (function (t) {
            var bt = JN.U.bouton("btn", t, function () { clic(t, cible, w3, s); }); bt.style.fontSize = "46px"; bt.style.minWidth = "84px";
            boutons[t] = bt; choix.appendChild(bt);
          })(opts[a]);
        }
        JN.Pas.appliquer(q, boutons, [cible]);
      }
      function lettreDe(k3) {
        var a, b, w4;
        for (a = 0; a < g.mots.length; a++) { w4 = g.mots[a]; for (b = 0; b < w4.cells.length; b++) { if (cle(w4.cells[b][0], w4.cells[b][1]) === k3) { return w4.mot.g[b]; } } }
        return "";
      }
      function clic(t, cible, w4, s) {
        if (e.fini) { return; }
        if (t === cible) {
          e.faits[cle(w4.cells[s.case][0], w4.cells[s.case][1])] = true; JN.Pas.reset(q); api.sauver();
          var fini = true, b2; for (b2 = 0; b2 < w4.cells.length; b2++) { if (!e.faits[cle(w4.cells[b2][0], w4.cells[b2][1])]) { fini = false; } }
          if (fini) { dire(w4); }
          dessiner();
          if (!suivant()) { api.reussi(); }
        } else { JN.Pas.faux(q, api, boutons, [cible], cible, t, function () { var s2 = suivant(); if (s2) { dire(g.mots[s2.mot]); } }); }
      }
      api.surReecouter(function () { var s3 = suivant(); if (s3) { dire(g.mots[s3.mot]); } });
      dessiner();
      var s0 = suivant(); if (s0) { JN.U.attendre(300, function () { dire(g.mots[s0.mot]); }); }
    }
  });
})();
