// Écoute et trouve : entendre un son ou une syllabe, cliquer. 2 / 3 / 4 choix (proches en difficile).
(function () {
  function syllabesJusque(m) {
    var mots = JN.Data.motsJusque(m), r = [], i, j;
    for (i = 0; i < mots.length; i++) { for (j = 0; j < mots[i].syl.length; j++) { if (!JN.U.contient(r, mots[i].syl[j])) { r.push(mots[i].syl[j]); } } }
    return r;
  }
  // ressemblance entre deux syllabes : même début, même fin
  function score(a, b) { return (a.charAt(0) === b.charAt(0) ? 2 : 0) + (a.charAt(a.length - 1) === b.charAt(b.length - 1) ? 1 : 0); }

  JN.Jeux.ajouter({
    id: "ecoute", mat: "fr", nom: "écoute", consigne: "écoute et trouve", icone: "img/jeux/ecoute.png",
    generer: function (c) {
      var nb = ["facile", "moyen", "difficile"], k = JN.U.index(nb, c.niveau) + 2;
      var pool = JN.Data.graphemesJusque(c.monde), nouveaux = JN.Data.monde(c.monde).fr.graphemes, i, cible, type = "g", opts, essai = 0;
      var sylls = c.monde >= 1 ? syllabesJusque(c.monde) : [];
      var deja = [];
      for (i = 0; i < c.deja.length; i++) { deja.push(c.deja[i].cible); }
      do {
        if (sylls.length > 6 && c.niveau !== "facile" && Math.random() < 0.5) { type = "s"; cible = JN.U.pick(sylls); }
        else { type = "g"; cible = JN.U.pick(Math.random() < 0.65 ? nouveaux : pool); }
        essai++;
      } while (JN.U.contient(deja, cible) && essai < 20);
      if (type === "g") {
        opts = JN.Data.choisirDistracteurs(cible, pool, k, c.niveau === "difficile" ? JN.Data.proches(cible, c.monde) : []);
      } else {
        var tri = JN.U.melange(sylls), autres = [];
        for (i = 0; i < tri.length; i++) { if (tri[i] !== cible) { autres.push(tri[i]); } }
        if (c.niveau === "difficile") { autres.sort(function (a, b) { return score(cible, b) - score(cible, a); }); autres = autres.slice(0, 5); autres = JN.U.melange(autres); }
        opts = autres.slice(0, k - 1);
      }
      opts.push(cible);
      return { type: type, cible: cible, options: JN.U.melange(opts) };
    },
    rendre: function (zone, q, api) {
      var url = q.type === "g" ? JN.Son.urlLettre(q.cible) : JN.Son.urlSyl(q.cible);
      function dire() { api.jouer(url, function () { api.indice("(son absent : « " + q.cible + " »)"); }); }
      api.surReecouter(dire);
      var enveloppe = JN.U.el("div", "rang"); enveloppe.style.marginTop = "70px"; zone.appendChild(enveloppe);
      var i, opts = [];
      for (i = 0; i < q.options.length; i++) {
        (function (t) {
          opts.push({ id: t, contenu: function () {
            var s = JN.U.el("span", q.type === "s" ? "syl" : "lettre", t); s.style.fontSize = "64px"; return s;
          } });
        })(q.options[i]);
      }
      JN.Choix.rendre(enveloppe, q, api, { options: opts, correct: q.cible, cible: q.cible, reecouter: dire });
      JN.U.attendre(250, dire);
    }
  });
})();
