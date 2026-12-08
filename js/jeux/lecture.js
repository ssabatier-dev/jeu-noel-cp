// Jeux de lecture : l'enfant lit (il n'a pas besoin d'écouter). Le son reste une aide : « réécouter ».
//  - « lis » : un mot (ou une lettre au monde 0) à lire, on clique la bonne image (ou la même lettre).
//  - « phrase » : une image, on clique la phrase qui la décrit.
(function () {
  var NIV = ["facile", "moyen", "difficile"];

  function motPar(id) {
    var l = JN.Data.motsJusque(JN.Data.NB_MONDES - 1), i;
    for (i = 0; i < l.length; i++) { if (l[i].id === id) { return l[i]; } }
    return null;
  }
  // ressemblance entre deux mots : même première lettre, même nombre de lettres
  function proche(a, b) {
    return (a.mot.charAt(0) === b.mot.charAt(0) ? 2 : 0) + (a.g.length === b.g.length ? 1 : 0);
  }

  JN.Jeux.ajouter({
    id: "lis", mat: "fr", nom: "je lis", consigne: "lis et trouve", icone: "img/jeux/lis.png",
    generer: function (c) {
      var k = JN.U.index(NIV, c.niveau) + 2, i, deja = [], essai = 0;
      for (i = 0; i < c.deja.length; i++) { deja.push(c.deja[i].cible); }
      if (c.monde === 0) {                      // aucun mot possible : on reconnaît la lettre
        var pool = JN.Data.graphemesJusque(0), cible;
        do { cible = JN.U.pick(pool); essai++; } while (JN.U.contient(deja, cible) && essai < 20);
        var opts = JN.Data.choisirDistracteurs(cible, pool, k, JN.Data.proches(cible, 0));
        opts.push(cible);
        return { type: "l", cible: cible, options: JN.U.melange(opts), niv: c.niveau };
      }
      var mots = JN.Data.motsJusque(c.monde), nouveaux = [], m, autres = [];
      for (i = 0; i < mots.length; i++) { if (mots[i].monde === c.monde) { nouveaux.push(mots[i]); } }
      do { m = JN.U.pick(Math.random() < 0.65 && nouveaux.length ? nouveaux : mots); essai++; } while (JN.U.contient(deja, m.id) && essai < 30);
      for (i = 0; i < mots.length; i++) { if (mots[i].id !== m.id) { autres.push(mots[i]); } }
      autres = JN.U.melange(autres);
      if (c.niveau === "difficile") { autres.sort(function (a, b) { return proche(m, b) - proche(m, a); }); autres = autres.slice(0, 6); autres = JN.U.melange(autres); }
      var ids = [], j;
      for (j = 0; j < k - 1 && j < autres.length; j++) { ids.push(autres[j].id); }
      ids.push(m.id);
      return { type: "m", cible: m.id, options: JN.U.melange(ids), niv: c.niveau };
    },
    rendre: function (zone, q, api) {
      var haut = JN.U.el("div", "rang"), i, opts = [], bas, dire;
      haut.style.marginTop = "10px"; haut.style.height = "110px";
      zone.appendChild(haut);
      bas = JN.U.el("div", "rang"); bas.style.marginTop = "14px"; zone.appendChild(bas);
      if (q.type === "l") {
        var L = JN.U.el("span", "lecture", q.cible); L.style.fontSize = "100px"; haut.appendChild(L);
        dire = function () { api.jouer(JN.Son.urlLettre(q.cible), function () { api.indice("(son absent : « " + q.cible + " »)"); }); };
        api.consigne("trouve la même lettre");
        for (i = 0; i < q.options.length; i++) {
          (function (t) { opts.push({ id: t, contenu: function () { var s = JN.U.el("span", "lettre", t); s.style.fontSize = "64px"; return s; } }); })(q.options[i]);
        }
        api.surReecouter(dire);
        JN.Choix.rendre(bas, q, api, { options: opts, correct: q.cible, cible: q.cible, reecouter: dire });
        return;
      }
      var mot = motPar(q.cible);
      var noeud = JN.Data.motEnNoeud(mot, q.niv === "facile");
      noeud.className += " lecture"; haut.appendChild(noeud);
      dire = function () { api.jouer(JN.Son.urlMot(mot.id), function () { api.indice("(son absent : « " + mot.mot + " »)"); }); };
      api.surReecouter(dire);
      for (i = 0; i < q.options.length; i++) {
        (function (id) {
          var w = motPar(id);
          opts.push({ id: id, etiquette: w.mot, contenu: function () { var im = JN.U.img(w.image, "", ""); im.style.width = "110px"; im.style.height = "110px"; return im; } });
        })(q.options[i]);
      }
      JN.Choix.rendre(bas, q, api, { options: opts, correct: q.cible, cible: mot.mot, reecouter: dire });
    }
  });

  // ---------------------------------------------------------------- phrases
  function texte(p) { var t = [], i; for (i = 0; i < p.mots.length; i++) { t.push(p.mots[i].mot); } return t.join(" "); }
  // mots de la phrase qui ont une image
  function cles(p, monde) {
    var l = JN.Data.motsJusque(monde), r = [], i, j;
    for (i = 0; i < p.mots.length; i++) { for (j = 0; j < l.length; j++) { if (l[j].mot === p.mots[i].mot) { r.push(l[j].id); } } }
    return r;
  }
  function contientMot(t, m) { return (" " + t + " ").indexOf(" " + m + " ") >= 0; }

  JN.Jeux.ajouter({
    id: "phrase", mat: "fr", nom: "je lis une phrase", consigne: "quelle phrase ?", icone: "img/jeux/phrase.png",
    generer: function (c) {
      var k = JN.U.index(NIV, c.niveau) + 2, phr = JN.Data.phrasesJusque(c.monde), mon = JN.Data.monde(c.monde).fr.phrases, i, deja = [], essai = 0, p, ks, id, w, bons = [], mauvais = [];
      for (i = 0; i < c.deja.length; i++) { deja.push(c.deja[i].cible); }
      do {
        p = JN.U.pick(Math.random() < 0.7 && mon.length ? mon : phr); ks = cles(p, c.monde); essai++;
      } while ((!ks.length || JN.U.contient(deja, texte(p))) && essai < 40);
      id = JN.U.pick(ks); w = motPar(id);
      for (i = 0; i < phr.length; i++) {
        if (texte(phr[i]) === texte(p)) { continue; }
        if (contientMot(texte(phr[i]), w.mot)) { continue; }          // pas d'ambiguïté : une seule phrase contient le mot
        mauvais.push(texte(phr[i]));
      }
      mauvais = JN.U.melange(mauvais);
      if (c.niveau === "difficile") {                               // phrases qui ressemblent : mêmes premiers mots
        var deb = texte(p).split(" ")[0];
        mauvais.sort(function (a, b) { return (b.split(" ")[0] === deb ? 1 : 0) - (a.split(" ")[0] === deb ? 1 : 0); });
      }
      bons = mauvais.slice(0, k - 1); bons.push(texte(p));
      return { cible: texte(p), mot: id, options: JN.U.melange(bons) };
    },
    rendre: function (zone, q, api) {
      var w = motPar(q.mot), haut = JN.U.el("div", "rang"), bas = JN.U.el("div", "rang"), i, opts = [];
      haut.style.marginTop = "0"; haut.style.height = "106px";
      var im = JN.U.img(w.image, "", w.mot); im.style.width = "100px"; im.style.height = "100px"; haut.appendChild(im);
      zone.appendChild(haut); bas.style.marginTop = "4px"; zone.appendChild(bas);
      var dire = function () { api.jouer(JN.Son.urlConsigne("phrase"), function () {}); };
      api.surReecouter(dire);
      for (i = 0; i < q.options.length; i++) {
        (function (t) { opts.push({ id: t, contenu: function () { return document.createTextNode(t); } }); })(q.options[i]);
      }
      JN.Choix.rendre(bas, q, api, { options: opts, correct: q.cible, cible: w.mot, cls: "phr", reecouter: dire });
    }
  });
})();
