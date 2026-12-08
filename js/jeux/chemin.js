// Chemin des nombres : placer le nombre manquant. Suite de 1 en 1 ; en difficile, à rebours.
JN.Jeux.ajouter({
  id: "chemin", mat: "ma", nom: "chemin", consigne: "quel nombre manque ?", icone: "img/jeux/chemin.png",
  generer: function (c) {
    var cfg = c.cfg, pas = cfg.pas || 1, L = Math.min(cfg.longueur, Math.floor((cfg.max - cfg.min) / pas) + 1), debut, suite = [], i, trou, rep;
    debut = cfg.min + pas * JN.U.entre(0, Math.floor((cfg.max - cfg.min) / pas) - (L - 1));
    for (i = 0; i < L; i++) { suite.push(debut + i * pas); }
    if (cfg.rebours) { suite.reverse(); }
    trou = JN.U.entre(1, L - 1);
    rep = suite[trou];
    // propositions : des nombres proches qui ne sont pas déjà dans le chemin
    var pool = [], v, opts = [];
    for (v = rep - 4 * pas; v <= rep + 4 * pas; v += pas) { if (v >= 0 && !JN.U.contient(suite, v)) { pool.push(v); } }
    pool.sort(function (a, b) { return Math.abs(a - rep) - Math.abs(b - rep); });
    pool = JN.U.melange(pool.slice(0, 5));
    opts = pool.slice(0, cfg.choix - 1); opts.push(rep);
    return { suite: suite, trou: trou, rep: rep, rebours: cfg.rebours, pas: pas, options: JN.U.melange(opts) };
  },
  rendre: function (zone, q, api) {
    if (q.pas > 1) { api.consigne("de " + q.pas + " en " + q.pas); }
    var rang = JN.U.el("div", "rang"), i, stones = [], fleche = JN.U.el("div", "rang");
    rang.style.marginTop = "34px";
    for (i = 0; i < q.suite.length; i++) {
      (function (k) {
        var s = JN.U.el("span", "pierre" + (k === q.trou ? " vide" : ""), k === q.trou ? "?" : String(q.suite[k]));
        s.style.width = q.suite.length > 5 ? "84px" : "92px"; stones.push(s); rang.appendChild(s);
      })(i);
    }
    zone.appendChild(rang);
    var f = JN.U.img("img/ui/retour.png", "", ""); f.style.width = "70px"; f.style.height = "36px";
    if (!q.rebours) { f.style.webkitTransform = "scaleX(-1)"; f.style.transform = "scaleX(-1)"; }
    fleche.style.marginTop = "4px"; fleche.appendChild(f); zone.appendChild(fleche);
    var bas = JN.U.el("div", "rang"); bas.style.marginTop = "10px"; zone.appendChild(bas);
    var dire = function () { api.jouer(JN.Son.urlConsigne("chemin"), function () {}); };
    api.surReecouter(dire);
    var orig = api.reussi;
    api.reussi = function () { stones[q.trou].firstChild.nodeValue = String(q.rep); stones[q.trou].className = "pierre ok"; orig(); };
    JN.Maths.boutonsNombres(bas, q, api, q.options, q.rep, q.rep, { reecouter: dire });
  }
});
