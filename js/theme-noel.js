// THÈME DE NOËL : tout ce qui change l'ambiance est ici (couleurs, neige, décorations, textes).
// Après Noël : copier ce fichier en theme-printemps.js, changer les valeurs, et changer UNE ligne dans index.html.
// La progression (étoiles, cadeaux) est indépendante : elle est enregistrée avec des numéros, pas des noms.
var JN = window.JN = window.JN || {};

JN.Theme = {
  nom: "noel",
  titre: "Le jeu de Noël",
  neige: true,
  nbFlocons: 12,
  imgFlocon: "img/ui/flocon.png",
  imgCadeau: "img/ui/cadeau.png",
  imgCadeauOuvert: "img/ui/cadeau-ouvert.png",
  imgSapin: ["img/sapin/sapin-0.png", "img/sapin/sapin-1.png", "img/sapin/sapin-2.png", "img/sapin/sapin-3.png"],
  paliersLumiere: [10, 25, 50],          // étoiles nécessaires pour allumer le sapin par paliers
  etoilesParCadeau: 5,
  // Décorations : 12 modèles x 4 variantes de couleur = 48 cadeaux différents.
  // Le cadeau numéro n est toujours le même modèle : jamais deux fois le même pour les mêmes étoiles.
  nbModeles: 12,
  nbVariantes: 12,
  imgDeco: function (modele, variante) { return "img/noel/deco-" + modele + "-" + variante + ".png"; },
  nomsDeco: ["une boule", "une boule bleue", "une boule dorée", "une guirlande", "une étoile", "un renne",
             "un bonhomme de neige", "un lutin", "un traîneau", "une cloche", "un sucre d'orge", "une chaussette"],
  couleurs: {
    fond: "#fff8e1", lateral: "#8e1b1b", banniere: "#ffecb3", bandeBanniere: "#ffb300",
    bouton: "#ffffff", bordure: "#263238", bon: "#2e7d32", doux: "#e65100", ecranAccueil: "#e3f2fd"
  },
  textes: { bravo: "Bravo !", encore: "Essaie encore", cadeau: "Un cadeau !" },
  // Injecte les couleurs (sans variables CSS, pour les vieux navigateurs).
  appliquer: function () {
    var c = JN.Theme.couleurs, css =
      "#scene{background:" + c.fond + "}#lateral{background:" + c.lateral + "}" +
      ".banniere{background:" + c.banniere + ";border-bottom-color:" + c.bandeBanniere + "}" +
      ".btn,.carte,.btn-lat,.reecouter{border-color:" + c.bordure + "}";
    var s = document.createElement("style");
    s.setAttribute("type", "text/css");
    if (s.styleSheet) { s.styleSheet.cssText = css; } else { s.appendChild(document.createTextNode(css)); }
    document.getElementsByTagName("head")[0].appendChild(s);
  }
};
