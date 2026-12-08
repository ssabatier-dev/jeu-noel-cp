// Bataille des quantités : cliquer le plus grand ou le plus petit. Objets (facile), puis nombres.
JN.Jeux.ajouter({
  id: "bataille", mat: "ma", nom: "bataille", consigne: "le plus grand", icone: "img/jeux/bataille.png",
  generer: function (c) {
    var cfg = c.cfg, lo = cfg.mode === "objets" ? 1 : cfg.min, a = JN.U.entre(lo, cfg.max), b, essai = 0;
    do { b = JN.U.entre(lo, cfg.max); essai++; } while (b === a && essai < 50);
    if (b === a) { b = a === cfg.max ? a - 1 : a + 1; }
    return { a: a, b: b, mode: cfg.mode, cherche: Math.random() < 0.6 ? "plus" : "moins" };
  },
  rendre: function (zone, q, api) {
    var rang = JN.U.el("div", "rang"), grand = q.a > q.b ? "a" : "b", petit = grand === "a" ? "b" : "a", rep = q.cherche === "plus" ? grand : petit;
    api.consigne(q.cherche === "plus" ? "clique le plus grand" : "clique le plus petit");
    rang.style.marginTop = "40px";
    function contenu(n) {
      return function () {
        if (q.mode === "objets") { return JN.Maths.cadeaux(n); }
        var s = JN.U.el("span", "grand", String(n)); s.style.lineHeight = "170px"; return s;
      };
    }
    zone.appendChild(rang);
    var dire = function () { api.jouer(JN.Son.urlConsigne("bataille-" + q.cherche), function () {}); };
    api.surReecouter(dire);
    var o = JN.Choix.rendre(rang, q, api, {
      cls: "zone-q", correct: rep, cible: (q.cherche === "plus" ? "plus grand " : "plus petit ") + Math.max(q.a, q.b) + "/" + Math.min(q.a, q.b),
      options: [{ id: "a", etiquette: q.a, contenu: contenu(q.a) }, { id: "b", etiquette: q.b, contenu: contenu(q.b) }], reecouter: dire
    });
    if (q.mode === "objets") {
      o.boutons.a.style.paddingTop = "16px"; o.boutons.b.style.paddingTop = "16px";
      o.boutons.a.style.verticalAlign = "middle"; o.boutons.b.style.verticalAlign = "middle";
    }
    JN.U.attendre(250, dire);
  }
});
