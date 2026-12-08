// Train des syllabes : cliquer les wagons dans l'ordre.
// facile : image + 2 syllabes ; moyen : image + 3 syllabes ; difficile : petite phrase à remettre en ordre.
(function () {
  function melangeDifferent(n) {
    var o = [], i, m, ok;
    for (i = 0; i < n; i++) { o.push(i); }
    for (var essai = 0; essai < 30; essai++) {
      m = JN.U.melange(o); ok = false;
      for (i = 0; i < n; i++) { if (m[i] !== i) { ok = true; } }
      if (ok) { return m; }
    }
    return o.reverse();
  }

  JN.Jeux.ajouter({
    id: "train", mat: "fr", nom: "train", consigne: "les wagons dans l'ordre", icone: "img/jeux/train.png",
    generer: function (c) {
      var i, deja = [];
      for (i = 0; i < c.deja.length; i++) { deja.push(c.deja[i].cle); }
      if (c.niveau === "difficile") {
        var ph = JN.Data.phrasesJusque(c.monde), p, essai = 0, cle;
        do { p = JN.U.pick(ph); cle = "p:" + p.mots[0].mot + p.mots[1].mot; essai++; } while (JN.U.contient(deja, cle) && essai < 20);
        var morceaux = []; for (i = 0; i < p.mots.length; i++) { morceaux.push(p.mots[i].mot); }
        return { type: "phrase", cle: cle, morceaux: morceaux, wag: melangeDifferent(morceaux.length) };
      }
      var mots = JN.Data.motsJusque(c.monde), n = c.niveau === "facile" ? 2 : 3, cand = [], m, essai2 = 0, cle2;
      for (i = 0; i < mots.length; i++) { if (mots[i].syl.length === n) { cand.push(mots[i]); } }
      if (!cand.length) { for (i = 0; i < mots.length; i++) { if (mots[i].syl.length >= 2) { cand.push(mots[i]); } } }
      do { m = JN.U.pick(cand); cle2 = "m:" + m.id; essai2++; } while (JN.U.contient(deja, cle2) && essai2 < 20);
      return { type: "mot", cle: cle2, mot: m, morceaux: m.syl, wag: melangeDifferent(m.syl.length) };
    },
    rendre: function (zone, q, api) {
      var morceaux = q.morceaux, n = morceaux.length, e = q.e, boutons = {}, rail = JN.U.el("div", "rang"), voie = JN.U.el("div", "rang"), i;
      if (!e.pris) { e.pris = []; }
      function dire() { if (q.type === "mot") { api.jouer(q.mot.son, function () { api.indice("(son absent : « " + q.mot.mot + " »)"); }); } }
      api.surReecouter(dire);
      var haut = JN.U.el("div", "rang"); haut.style.height = "112px"; haut.style.paddingTop = "4px";
      if (q.type === "mot") { var im = JN.U.img(q.mot.image, "", q.mot.mot); im.style.width = "104px"; im.style.height = "104px"; haut.appendChild(im); }
      zone.appendChild(haut); rail.style.marginTop = "0"; voie.style.marginTop = "10px";
      zone.appendChild(rail); zone.appendChild(voie);

      function attendu() { return morceaux[e.pris.length]; }
      function dessinerRail() {
        JN.U.vider(rail);
        var k, s;
        for (k = 0; k < n; k++) {
          if (k < e.pris.length) { s = JN.U.el("span", "wagon pris", morceaux[k]); }
          else { s = JN.U.el("span", "rail"); }
          rail.appendChild(s);
        }
      }
      function dessinerVoie() {
        var k, b; JN.U.vider(voie); boutons = {};
        for (k = 0; k < n; k++) {
          if (JN.U.contient(e.pris, q.wag[k])) { continue; }
          (function (pos) {
            var idx = q.wag[pos];
            b = JN.U.bouton("wagon", morceaux[idx], function () { clic(idx); });
            boutons[idx] = b; voie.appendChild(b);
          })(k);
        }
        majAide();
      }
      function majAide() {
        var bons = [], k;
        for (k in boutons) { if (morceaux[k] === attendu()) { bons.push(k); } }
        JN.Pas.appliquer(q, boutons, bons);
      }
      function clic(idx) {
        if (e.fini) { return; }
        var bons = [], k;
        for (k in boutons) { if (morceaux[k] === attendu()) { bons.push(k); } }
        if (morceaux[idx] === attendu()) {
          e.pris.push(idx); JN.Pas.reset(q); api.sauver(); dessinerRail();
          if (q.type === "mot" && e.pris.length === n) { dire(); }
          if (e.pris.length === n) { api.reussi(); } else { dessinerVoie(); }
        } else {
          JN.Pas.faux(q, api, boutons, bons, attendu(), morceaux[idx], dire);
        }
      }
      // reprise : retrouver les wagons déjà posés (par leurs positions d'origine)
      var recup = [], k2;
      for (k2 = 0; k2 < e.pris.length; k2++) { recup.push(e.pris[k2]); }
      e.pris = recup;
      dessinerRail(); dessinerVoie();
      if (q.type === "mot") { JN.U.attendre(300, dire); }
    }
  });
})();
