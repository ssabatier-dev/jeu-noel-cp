// Étoiles, déblocages et cadeaux de Noël.
var JN = window.JN = window.JN || {};

JN.Etoiles = {
  NIVEAUX: ["facile", "moyen", "difficile"],
  cle: function (mat, monde, jeu, niveau) { return mat + ".m" + monde + "." + jeu + "." + niveau; },
  // Règle du cahier : partie terminée = 1 étoile ; 3 justes du premier coup = 2 ; 4 ou plus = 3. Jamais 0.
  calculer: function (justesPremierCoup) { return justesPremierCoup >= 4 ? 3 : (justesPremierCoup >= 3 ? 2 : 1); },
  obtenues: function (mat, monde, jeu, niveau) { return JN.etat.etoiles[JN.Etoiles.cle(mat, monde, jeu, niveau)] || 0; },
  total: function () { var k, t = 0; for (k in JN.etat.etoiles) { t += JN.etat.etoiles[k]; } return t; },
  // On garde toujours le meilleur score. Rejouer sans progresser ne donne rien.
  enregistrer: function (cle, n) {
    var avant = JN.etat.etoiles[cle] || 0, gain = 0;
    if (n > avant) { JN.etat.etoiles[cle] = n; gain = n - avant; }
    JN.Sauvegarde.sauver();
    return gain;
  },
  // Niveau moyen avec 2 étoiles en facile, difficile avec 2 étoiles en moyen.
  niveauOuvert: function (mat, monde, jeu, niveau) {
    var i = JN.U.index(JN.Etoiles.NIVEAUX, niveau);
    if (i === 0) { return true; }
    return JN.Etoiles.obtenues(mat, monde, jeu, JN.Etoiles.NIVEAUX[i - 1]) >= 2;
  },
  // Un monde s'ouvre quand chaque jeu du monde précédent a au moins 2 étoiles en facile.
  // L'espace parent peut ouvrir un monde (réglage mondeDebloqueFr / mondeDebloqueMa = plus grand monde ouvert).
  mondeOuvert: function (mat, monde) {
    var reg = JN.etat.reglages[mat === "fr" ? "mondeDebloqueFr" : "mondeDebloqueMa"], jeux, i;
    if (monde <= reg) { return true; }
    jeux = JN.Jeux.duMonde(mat, monde - 1);
    if (!jeux.length || !JN.Etoiles.mondeOuvert(mat, monde - 1)) { return false; }
    for (i = 0; i < jeux.length; i++) { if (JN.Etoiles.obtenues(mat, monde - 1, jeux[i].id, "facile") < 2) { return false; } }
    return true;
  },
  // Toutes les 5 nouvelles étoiles : un cadeau.
  cadeauxDus: function () { return Math.floor(JN.Etoiles.total() / JN.Theme.etoilesParCadeau); },
  cadeauxEnAttente: function () { return Math.max(0, JN.Etoiles.cadeauxDus() - JN.etat.cadeaux.length); },
  // Ouvre le prochain cadeau : le n-ième donne toujours la même décoration.
  ouvrirCadeau: function () {
    if (JN.Etoiles.cadeauxEnAttente() < 1) { return null; }
    var n = JN.etat.cadeaux.length, c = { n: n, x: null, y: null };
    JN.etat.cadeaux.push(c);
    JN.Sauvegarde.sauver();
    return c;
  },
  modele: function (c) { return c.n % JN.Theme.nbModeles; },
  variante: function (c) { return Math.floor(c.n / JN.Theme.nbModeles) % JN.Theme.nbVariantes; },
  imageCadeau: function (c) { return JN.Theme.imgDeco(JN.Etoiles.modele(c), JN.Etoiles.variante(c)); },
  nomCadeau: function (c) { return JN.Theme.nomsDeco[JN.Etoiles.modele(c)]; },
  niveauLumiere: function () {
    var t = JN.Etoiles.total(), p = JN.Theme.paliersLumiere, n = 0, i;
    for (i = 0; i < p.length; i++) { if (t >= p[i]) { n = i + 1; } }
    return n;
  },
  // erreurs fréquentes (espace parent)
  noterConfusion: function (mat, cible, choisi) {
    var k = mat + "|" + cible + "|" + choisi, c = JN.etat.confusions, n = 0, i, ks = [];
    c[k] = (c[k] || 0) + 1;
    for (i in c) { ks.push(i); n++; }
    if (n > 60) {                                   // on garde peu d'entrées : on retire la moins fréquente
      var pire = ks[0];
      for (i = 0; i < ks.length; i++) { if (c[ks[i]] < c[pire]) { pire = ks[i]; } }
      delete c[pire];
    }
  }
};
