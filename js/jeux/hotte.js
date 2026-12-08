// Hotte du Père Noël : ajouter ou enlever des cadeaux. facile + jusqu'à 5 ; moyen + et - jusqu'à 10 ; difficile jusqu'à 20.
// Dès le monde 1 : « faire 10 » (combien pour arriver à 10 ?).
JN.Jeux.ajouter({
  id: "hotte", mat: "ma", nom: "hotte", consigne: "j'ajoute des cadeaux", icone: "img/jeux/hotte.png",
  generer: function (c) {
    var cfg = c.cfg, mode, a, b, rep, max = cfg.max;
    if (cfg.faire10 && Math.random() < 0.3) { mode = "10"; a = JN.U.entre(1, 9); b = 10 - a; rep = b; }
    else if (cfg.ops.indexOf("-") >= 0 && Math.random() < 0.5) { mode = "-"; a = JN.U.entre(2, max); b = JN.U.entre(1, a - 1); rep = a - b; }
    else { mode = "+"; a = JN.U.entre(1, max - 1); b = JN.U.entre(1, max - a); rep = a + b; }
    var hi = Math.max(max, mode === "10" ? 10 : max);
    return { mode: mode, a: a, b: b, rep: rep, options: JN.Maths.options(rep, 0, hi, mode === "10" ? 3 : (max <= 5 ? 3 : 4)) };
  },
  rendre: function (zone, q, api) {
    var vis = JN.U.el("div", "rang"), hotte = JN.U.img("img/jeux/hotte.png", "", ""), signe, cons;
    cons = q.mode === "+" ? "j'ajoute des cadeaux" : (q.mode === "-" ? "j'enlève des cadeaux" : "pour faire 10");
    api.consigne(cons);
    vis.style.marginTop = "10px"; vis.style.height = "170px";
    hotte.style.width = "70px"; hotte.style.height = "70px"; hotte.style.verticalAlign = "middle";
    vis.appendChild(hotte);
    var gros = q.a > 20 || q.b > 20;
    function objets(n) {
      if (!gros) { return JN.Maths.cadeaux(n); }
      var t = JN.U.el("span", "grand", String(n)); t.style.verticalAlign = "middle"; t.style.margin = "0 12px"; return t;
    }
    vis.appendChild(objets(q.a));
    signe = JN.U.el("span", "grand", q.mode === "-" ? "−" : "+"); signe.style.verticalAlign = "middle"; vis.appendChild(signe);
    if (q.mode === "10") { var qm = JN.U.el("span", "grand", "?"); qm.style.verticalAlign = "middle"; qm.style.margin = "0 10px"; vis.appendChild(qm); }
    else { vis.appendChild(objets(q.b)); }
    zone.appendChild(vis);
    var bas = JN.U.el("div", "rang"); zone.appendChild(bas);
    var dire = function () { api.jouer(JN.Son.urlConsigne("hotte-" + (q.mode === "+" ? "plus" : (q.mode === "-" ? "moins" : "dix"))), function () {}); };
    api.surReecouter(dire);
    JN.Maths.boutonsNombres(bas, q, api, q.options, q.rep, q.mode === "10" ? "10 = " + q.a + " + ?" : q.a + (q.mode === "-" ? "-" : "+") + q.b, { reecouter: dire });
  }
});
