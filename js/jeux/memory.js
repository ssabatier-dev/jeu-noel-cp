// Memory : paires mot et image. facile 3 paires, moyen 4, difficile 6.
// Une partie = un memory. Étoiles (seuils à ajuster) : erreurs <= paires/2 : 3 étoiles ; erreurs <= paires : 2 étoiles ; sinon 1.
(function () {
  JN.Jeux.ajouter({
    id: "memory", mat: "fr", nom: "memory", consigne: "trouve les paires", icone: "img/jeux/memory.png", nb: 1,
    generer: function (c) {
      var n = [3, 4, 6][JN.U.index(["facile", "moyen", "difficile"], c.niveau)], mots = JN.U.melange(JN.Data.motsJusque(c.monde)).slice(0, n), cartes = [], i;
      for (i = 0; i < mots.length; i++) {
        cartes.push({ w: mots[i].id, k: "img", mot: mots[i] });
        cartes.push({ w: mots[i].id, k: "txt", mot: mots[i] });
      }
      return { n: mots.length, cartes: JN.U.melange(cartes) };
    },
    etoiles: function (r) {
      var q = r.ordre[0], err = q.e.err;
      return err <= Math.floor(q.n / 2) ? 3 : (err <= q.n ? 2 : 1);
    },
    rendre: function (zone, q, api) {
      var e = q.e, cols = q.n === 3 ? 3 : (q.n === 4 ? 4 : 6), boutons = [], ouvertes = [], verrou = false, rang = JN.U.el("div", "rang"), i;
      if (!e.trouves) { e.trouves = []; }
      rang.style.marginTop = (q.n === 6 ? "46px" : "20px"); rang.style.width = (cols * 114) + "px"; rang.style.marginLeft = "auto"; rang.style.marginRight = "auto";
      zone.appendChild(rang);
      api.surReecouter(function () {});
      function montrer(b, c) {
        JN.U.vider(b); b.className = "mem face";
        if (c.k === "img") { b.appendChild(JN.U.img(c.mot.image, "", c.mot.mot)); }
        else { var t = JN.U.el("span", "txt"); t.appendChild(JN.Data.motEnNoeud(c.mot, false)); t.firstChild.style.fontSize = "30px"; t.firstChild.style.letterSpacing = "0"; b.appendChild(t); }
      }
      function cacher(b) { JN.U.vider(b); b.className = "mem"; b.appendChild(JN.U.img("img/ui/etoile.png", "dos", "")); }
      function trouvee(b, c) { montrer(b, c); b.className = "mem trouve"; }
      function aide() {
        var restants = [], k, w;
        for (k = 0; k < q.cartes.length; k++) { if (!JN.U.contient(e.trouves, q.cartes[k].w)) { restants.push(q.cartes[k].w); } }
        if (!restants.length) { return; }
        w = JN.U.pick(restants);
        for (k = 0; k < q.cartes.length; k++) { if (q.cartes[k].w === w) { JN.U.addCls(boutons[k], "aide"); (function (b) { JN.U.attendre(1800, function () { JN.U.delCls(b, "aide"); }); })(boutons[k]); } }
      }
      function clic(k) {
        var c = q.cartes[k], b = boutons[k];
        if (verrou || e.fini || JN.U.contient(e.trouves, c.w) || JN.U.contient(ouvertes, k)) { return; }
        montrer(b, c);
        if (c.k === "txt") { api.jouer(c.mot.son, function () {}); }
        ouvertes.push(k);
        if (ouvertes.length < 2) { return; }
        var a = q.cartes[ouvertes[0]], bb = q.cartes[ouvertes[1]], ba = boutons[ouvertes[0]], bbb = boutons[ouvertes[1]];
        if (a.w === bb.w) {
          e.trouves.push(a.w); trouvee(ba, a); trouvee(bbb, bb); ouvertes = []; api.sauver();
          api.jouer(a.mot.son, function () {});
          if (e.trouves.length >= q.n) { api.reussi(); }
        } else {
          verrou = true;
          var n = api.erreur(); api.noter(a.mot.mot, bb.mot.mot); api.sauver();
          JN.U.attendre(1000, function () { cacher(ba); cacher(bbb); ouvertes = []; verrou = false; if (n % 3 === 0) { aide(); } });
        }
      }
      for (i = 0; i < q.cartes.length; i++) {
        (function (k) {
          var b = JN.U.bouton("mem", null, function () { clic(k); });
          boutons[k] = b; rang.appendChild(b);
          if (JN.U.contient(e.trouves, q.cartes[k].w)) { trouvee(b, q.cartes[k]); } else { cacher(b); }
        })(i);
      }
    }
  });
})();
