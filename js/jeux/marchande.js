// Marchande : payer un jouet. facile pièces de 1 € jusqu'à 5 € ; moyen 1 € et 2 € jusqu'à 10 € ; difficile avec billets de 5 € et 10 € jusqu'à 20 €.
// Trop payer = on recommence la bourse (une erreur, sans pénalité). Aide : réécouter, puis la bonne pièce clignote.
(function () {
  var JOUETS = ["moto", "ballon", "robot", "bateau", "domino", "velo", "livre", "chapeau"];
  function valeur(l) { var i, t = 0; for (i = 0; i < l.length; i++) { t += l[i]; } return t; }

  JN.Jeux.ajouter({
    id: "marchande", mat: "ma", nom: "marchande", consigne: "paie le jouet", icone: "img/jeux/marchande.png",
    generer: function (c) {
      var cfg = c.cfg, prix, essai = 0, deja = [], i, min = cfg.pieces.length > 1 ? 2 : 1;
      for (i = 0; i < c.deja.length; i++) { deja.push(c.deja[i].prix); }
      do { prix = JN.U.entre(min, cfg.max); essai++; } while (JN.U.contient(deja, prix) && essai < 30);
      return { jouet: JN.U.pick(JOUETS), prix: prix, pieces: cfg.pieces };
    },
    rendre: function (zone, q, api) {
      var e = q.e, boutons = {}, haut = JN.U.el("div", "rang"), bourse = JN.U.el("div", "rang"), pieces = JN.U.el("div", "rang"), tot, i;
      if (!e.bourse) { e.bourse = []; }
      haut.style.marginTop = "6px";
      var im = JN.U.img("img/mots/" + q.jouet + ".png", "", q.jouet); im.style.width = "104px"; im.style.height = "104px"; im.style.verticalAlign = "middle";
      var prix = JN.U.el("span", "prix", q.prix + " €"); prix.style.marginLeft = "16px";
      haut.appendChild(im); haut.appendChild(prix); zone.appendChild(haut);
      bourse.style.marginTop = "4px"; zone.appendChild(bourse); pieces.style.marginTop = "6px"; zone.appendChild(pieces);
      var dire = function () { api.jouer(JN.Son.urlConsigne("marchande"), function () {}); };
      api.surReecouter(dire);

      function proche() {         // la meilleure pièce à ajouter : la plus grande qui ne dépasse pas
        var reste = q.prix - valeur(e.bourse), k, best = null;
        for (k = 0; k < q.pieces.length; k++) { if (q.pieces[k] <= reste && (best === null || q.pieces[k] > best)) { best = q.pieces[k]; } }
        return best;
      }
      function dessiner() {
        var k, tot2 = valeur(e.bourse), b;
        JN.U.vider(bourse);
        var zb = JN.U.el("span", "bourse", tot2 + " €"); bourse.appendChild(zb);
        for (k in boutons) { JN.U.delCls(boutons[k], "aide"); }
        if ((e.err || 0) >= 2) { var p = proche(); if (p !== null && boutons[p]) { JN.U.addCls(boutons[p], "aide"); } }
      }
      function ajouter(v) {
        if (e.fini) { return; }
        e.bourse.push(v);
        var t = valeur(e.bourse);
        if (t === q.prix) { dessiner(); api.sauver(); api.reussi(); return; }
        if (t > q.prix) {
          var n = api.erreur(); api.noter("payer " + q.prix, "donné " + t);
          if (n === 1) { api.flash(); dire(); }
          api.msg("Trop ! On recommence.", "doux");
          e.bourse = []; api.sauver(); dessiner(); return;
        }
        api.sauver(); dessiner();
      }
      for (i = 0; i < q.pieces.length; i++) {
        (function (v) {
          var b = JN.U.bouton("piece" + (v >= 5 ? " billet" + (v === 10 ? " b10" : (v === 20 ? " b20" : "")) : ""), v + " €", function () { ajouter(v); });
          if (v < 5) { b.style.backgroundImage = "url(img/ui/" + (v === 1 ? "piece1" : "piece5") + ".png)"; }
          boutons[v] = b; pieces.appendChild(b);
        })(q.pieces[i]);
      }
      var enl = JN.U.bouton("btn", null, function () { if (!e.fini && e.bourse.length) { e.bourse.pop(); api.sauver(); dessiner(); } });
      enl.appendChild(JN.U.img("img/ui/croix.png", "", "enlever")); enl.lastChild.style.width = "44px"; enl.lastChild.style.height = "44px";
      enl.style.marginLeft = "18px"; pieces.appendChild(enl);
      dessiner();
    }
  });
})();
