// Fusée-mystère (pendu sans pendu) : trouver les lettres manquantes ; la fusée se construit et ne recule jamais.
// facile : image + 1 trou ; moyen : image + 2 ou 3 trous ; difficile : sans image, indice sonore.
(function () {
  JN.Jeux.ajouter({
    id: "fusee", mat: "fr", nom: "fusée", consigne: "trouve les lettres", icone: "img/jeux/fusee.png",
    generer: function (c) {
      var mots = JN.Data.motsJusque(c.monde), deja = [], i, m, essai = 0;
      for (i = 0; i < c.deja.length; i++) { deja.push(c.deja[i].mot.id); }
      var nbTrous = c.niveau === "facile" ? 1 : JN.U.entre(2, 3);
      do { m = JN.U.pick(mots); essai++; } while ((JN.U.contient(deja, m.id) || m.g.length < nbTrous + 1) && essai < 40);
      if (m.g.length < nbTrous + 1) { nbTrous = 1; }
      var cand = [], trous = [], k = JN.U.index(["facile", "moyen", "difficile"], c.niveau) + 2;
      for (i = 0; i < m.g.length; i++) { if (!JN.U.contient(m.muettes, i)) { cand.push(i); } }
      cand = JN.U.melange(cand);
      for (i = 0; i < nbTrous && i < cand.length; i++) { trous.push(cand[i]); }
      trous.sort(function (a, b) { return a - b; });
      var pool = JN.Data.graphemesJusque(c.monde), opts = [], t, o;
      for (i = 0; i < trous.length; i++) {
        t = m.g[trous[i]];
        o = JN.Data.choisirDistracteurs(t, pool, k + 1 > 4 ? 4 : k + 1, c.niveau === "difficile" ? JN.Data.proches(t, c.monde) : []);
        o.push(t); opts.push(JN.U.melange(o));
      }
      return { mot: m, trous: trous, opts: opts, sansImage: c.niveau === "difficile" };
    },
    rendre: function (zone, q, api) {
      var e = q.e, m = q.mot, boutons = {}, mothaut = JN.U.el("div", "rang"), choix = JN.U.el("div", "rang"), cote = JN.U.el("div", ""), imgMot = null, fus;
      if (e.trouves === undefined) { e.trouves = 0; }
      function dire() { api.jouer(m.son, function () { api.indice("(son absent : « " + m.mot + " »)"); if (imgMot) { imgMot.style.visibility = "visible"; } }); }
      api.surReecouter(dire);
      // fusée à gauche, image au centre
      cote.style.position = "absolute"; cote.style.left = "20px"; cote.style.top = "10px"; cote.style.width = "150px";
      fus = JN.U.img("img/ui/fusee-0.png", "", "fusée"); fus.style.width = "150px"; fus.style.height = "150px";
      cote.appendChild(fus); zone.appendChild(cote);
      var centre = JN.U.el("div", ""); centre.style.position = "absolute"; centre.style.left = "190px"; centre.style.top = "0"; centre.style.width = "510px"; centre.style.textAlign = "center";
      zone.appendChild(centre);
      imgMot = JN.U.img(m.image, "", m.mot); imgMot.style.width = "112px"; imgMot.style.height = "112px";
      if (q.sansImage) { imgMot.style.visibility = "hidden"; var ic = JN.U.img("img/ui/haut-parleur.png", "", ""); ic.style.width = "70px"; ic.style.height = "70px"; ic.style.position = "absolute"; ic.style.left = "220px"; ic.style.top = "20px"; centre.appendChild(ic); imgMot.style.position = "absolute"; imgMot.style.left = "200px"; imgMot.style.top = "0"; }
      centre.appendChild(imgMot);
      mothaut.style.marginTop = q.sansImage ? "112px" : "6px";
      centre.appendChild(mothaut); centre.appendChild(choix); choix.style.marginTop = "6px";

      function dessiner() {
        var i, p, n = e.trouves, s, cell;
        JN.U.vider(mothaut);
        for (i = 0; i < m.g.length; i++) {
          p = JN.U.index(q.trous, i);
          if (p >= 0 && p >= n) { cell = JN.U.el("span", "trou" + (p === n ? " cur" : ""), "?"); }
          else { cell = JN.U.el("span", "mot" + (JN.U.contient(m.muettes, i) ? " mu" : ""), m.g[i]); cell.style.display = "inline-block"; cell.style.margin = "0 2px"; }
          mothaut.appendChild(cell);
        }
        var stage = Math.ceil(3 * n / q.trous.length);
        fus.src = "img/ui/fusee-" + stage + ".png";
        JN.U.vider(choix); boutons = {};
        if (n >= q.trous.length) { return; }
        var cible = m.g[q.trous[n]], opts = q.opts[n], j;
        for (j = 0; j < opts.length; j++) {
          (function (t) {
            var b = JN.U.bouton("btn", t, function () { clic(t, cible); });
            b.style.fontSize = "48px"; boutons[t] = b; choix.appendChild(b);
          })(opts[j]);
        }
        JN.Pas.appliquer(q, boutons, [cible]);
      }
      function clic(t, cible) {
        if (e.fini) { return; }
        if (t === cible) {
          e.trouves++; JN.Pas.reset(q); api.sauver(); dessiner();
          if (e.trouves >= q.trous.length) { dire(); api.reussi(); }
        } else { JN.Pas.faux(q, api, boutons, [cible], cible, t, dire); }
      }
      dessiner();
      JN.U.attendre(300, dire);
    }
  });
})();
