// Outils de maths communs + jeu « Paquets de 10 » : associer une quantité à un nombre.
// Les dizaines sont toujours montrées par des paquets (barres) de 10 cubes alignés, les unités à part.
JN.Maths = {
  NIV: ["facile", "moyen", "difficile"],
  // dessin d'un nombre : barres de 10 cubes (dizaines) + cubes isolés (unités)
  paquets: function (n) {
    var t = JN.U.el("div", "tas"), dz = Math.floor(n / 10), u = n % 10, i, g, b, k;
    if (dz > 0) {
      for (i = 0; i < dz; i++) {
        if (i % 5 === 0) { g = JN.U.el("div", ""); g.style.display = "inline-block"; g.style.verticalAlign = "middle"; g.style.margin = "0 12px"; t.appendChild(g); }
        b = JN.U.el("div", "barre"); for (k = 0; k < 10; k++) { b.appendChild(JN.U.el("span", "cube")); } g.appendChild(b);
      }
    }
    if (u > 0 || n === 0) {
      g = JN.U.el("div", ""); g.style.display = "inline-block"; g.style.verticalAlign = "middle"; g.style.width = (u > 5 ? 5 : u) * 30 + 8 + "px"; g.style.minHeight = "34px";
      if (n === 0) { g.style.width = "70px"; g.style.height = "50px"; g.style.border = "4px dashed #90a4ae"; g.style.borderRadius = "10px"; }
      for (i = 0; i < u; i++) { g.appendChild(JN.U.el("span", "cube u")); }
      t.appendChild(g);
    }
    return t;
  },
  // N propositions numériques dont la bonne réponse ; des « proches » d'abord, dans les limites données
  options: function (rep, lo, hi, n, extra) {
    var c = [rep - 1, rep + 1, rep - 2, rep + 2], i, res = [], v;
    if (extra) { c = c.concat(extra); }
    if (rep >= 10) { c.push(rep - 10); c.push(rep + 10); c.push((rep % 10) * 10 + Math.floor(rep / 10)); }
    c = JN.U.melange(c);
    for (i = 0; i < c.length && res.length < n - 1; i++) {
      v = c[i];
      if (v !== rep && v >= lo && v <= hi && !JN.U.contient(res, v)) { res.push(v); }
    }
    for (v = lo; v <= hi && res.length < n - 1; v++) {   // complète si la plage est petite
      var w = JN.U.entre(lo, hi);
      if (w !== rep && !JN.U.contient(res, w)) { res.push(w); }
      if (v > hi + 40) { break; }
    }
    for (v = hi + 1; res.length < n - 1; v++) { if (v !== rep && !JN.U.contient(res, v)) { res.push(v); } }
    res.push(rep);
    return JN.U.melange(res);
  },
  boutonsNombres: function (zone, q, api, opts, correct, cible, extraOpts) {
    var o = [], i;
    for (i = 0; i < opts.length; i++) {
      (function (v) { o.push({ id: v, contenu: function () { return document.createTextNode(String(v)); } }); })(opts[i]);
    }
    var obj = { options: o, correct: correct, cible: cible };
    if (extraOpts) { for (i in extraOpts) { obj[i] = extraOpts[i]; } }
    return JN.Choix.rendre(zone, q, api, obj);
  },
  cadeaux: function (n, couleurBord) {
    var d = JN.U.el("div", ""), i;
    d.style.display = "inline-block"; d.style.verticalAlign = "middle"; d.style.width = (Math.min(n, 5) * 38 + 4) + "px"; d.style.margin = "0 8px";
    for (i = 0; i < n; i++) { d.appendChild(JN.U.img("img/ui/cadeau.png", "petit-cad", "")); }
    return d;
  }
};

(function () {
  JN.Jeux.ajouter({
    id: "paquets", mat: "ma", nom: "paquets de 10", consigne: "combien de cubes ?", icone: "img/jeux/paquets.png",
    generer: function (c) {
      var cfg = c.cfg, i, n, essai = 0, deja = [];
      for (i = 0; i < c.deja.length; i++) { deja.push(c.deja[i].n); }
      do { n = JN.U.entre(cfg.min, cfg.max); essai++; } while (JN.U.contient(deja, n) && essai < 30);
      return { n: n, options: JN.Maths.options(n, 0, Math.max(cfg.max, 5), cfg.choix) };
    },
    rendre: function (zone, q, api) {
      var vis = JN.U.el("div", "rang"); vis.style.marginTop = "14px"; vis.style.height = "170px"; vis.style.paddingTop = "10px";
      vis.appendChild(JN.Maths.paquets(q.n));
      zone.appendChild(vis);
      var bas = JN.U.el("div", "rang"); zone.appendChild(bas);
      api.surReecouter(function () { api.jouer(JN.Son.urlConsigne("paquets"), function () {}); });
      JN.Maths.boutonsNombres(bas, q, api, q.options, q.n, q.n, { reecouter: function () { api.jouer(JN.Son.urlConsigne("paquets"), function () {}); } });
    }
  });
})();
