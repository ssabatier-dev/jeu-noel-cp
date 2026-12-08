// Espace parent : accès par une addition d'adulte. Réglages, tableau des étoiles, erreurs fréquentes, réinitialisation.
// Aucune donnée n'est envoyée sur internet : tout reste dans le navigateur de l'appareil.
JN.Ecrans["parent-porte"] = function (zone) {
  var a = JN.U.entre(11, 49), b = JN.U.entre(11, 49), saisie = "", aff = JN.U.el("div", "grand", ""), msg = JN.U.el("div", "sous", "");
  var q = JN.U.el("div", ""); q.style.position = "absolute"; q.style.left = "20px"; q.style.top = "60px"; q.style.width = "320px"; q.style.textAlign = "center";
  q.appendChild(JN.U.el("p", "sous", "espace des parents"));
  q.appendChild(JN.U.el("div", "grand", a + " + " + b + " ="));
  aff.style.minHeight = "100px"; aff.style.color = "#1565c0"; q.appendChild(aff); q.appendChild(msg);
  zone.appendChild(q);
  var pave = JN.U.el("div", ""); pave.style.position = "absolute"; pave.style.left = "370px"; pave.style.top = "20px"; pave.style.width = "300px";
  function maj() { JN.U.vider(aff); aff.appendChild(document.createTextNode(saisie || "?")); }
  function chiffre(d) { if (saisie.length < 3) { saisie += d; maj(); } }
  function valider() {
    if (parseInt(saisie, 10) === a + b) { JN.Nav.remplacer("parent", {}); }
    else { saisie = ""; maj(); JN.U.vider(msg); msg.appendChild(document.createTextNode("non, essaie encore")); }
  }
  function effacer() { saisie = saisie.slice(0, -1); maj(); }
  var ordre = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "<", "0", "ok"], i;
  for (i = 0; i < ordre.length; i++) {
    (function (t) {
      var b2 = JN.U.bouton("btn", t === "<" ? "effacer" : t, function () { if (t === "<") { effacer(); } else if (t === "ok") { valider(); } else { chiffre(t); } });
      b2.style.width = "92px"; b2.style.height = "80px"; b2.style.margin = "4px"; b2.style.padding = "0";
      if (t === "<") { b2.style.fontSize = "17px"; }
      pave.appendChild(b2);
    })(ordre[i]);
  }
  zone.appendChild(pave);
  // le clavier du PC marche aussi ; il est coupé en quittant l'écran
  document.onkeydown = function (ev) {
    var k = ev.key || "", c = ev.keyCode;
    if (k >= "0" && k <= "9" && k.length === 1) { chiffre(k); }
    else if (c === 8) { effacer(); } else if (c === 13) { valider(); }
  };
  maj();
};

JN.Ecrans.parent = function (zone) {
  var onglet = "reglages", conf = 0;

  function ligne(txt) { var p = JN.U.el("p", "liste-parent", txt); return p; }
  function tableauEtoiles(mat) {
    var t = document.createElement("table"), tr, th, td, m, n, j, jeux = {}, ids = [], k;
    t.className = "tab-etoiles";
    tr = document.createElement("tr"); th = JN.U.el("th", "", mat === "fr" ? "français" : "maths"); tr.appendChild(th);
    for (m = 0; m < JN.Data.NB_MONDES; m++) { th = JN.U.el("th", "", "m" + m); tr.appendChild(th); }
    t.appendChild(tr);
    var liste = [];
    for (m = 0; m < JN.Data.NB_MONDES; m++) {
      var l = JN.Jeux.duMonde(mat, m);
      for (j = 0; j < l.length; j++) { if (!jeux[l[j].id]) { jeux[l[j].id] = l[j]; ids.push(l[j].id); } }
    }
    for (k = 0; k < ids.length; k++) {
      tr = document.createElement("tr"); tr.appendChild(JN.U.el("td", "", jeux[ids[k]].nom));
      for (m = 0; m < JN.Data.NB_MONDES; m++) {
        var dispo = false, l2 = JN.Jeux.duMonde(mat, m), s = [];
        for (j = 0; j < l2.length; j++) { if (l2[j].id === ids[k]) { dispo = true; } }
        if (dispo) { for (n = 0; n < 3; n++) { s.push(JN.Etoiles.obtenues(mat, m, ids[k], JN.Etoiles.NIVEAUX[n]) || "·"); } }
        tr.appendChild(JN.U.el("td", "", dispo ? s.join(" / ") : "–"));
      }
      t.appendChild(tr);
    }
    return t;
  }

  function dessiner() {
    JN.U.vider(zone);
    var tabs = JN.U.el("div", "rang"), noms = [["reglages", "réglages"], ["etoiles", "étoiles"], ["erreurs", "erreurs"], ["effacer", "effacer"]], i, corps = JN.U.el("div", "");
    tabs.style.marginTop = "4px";
    for (i = 0; i < noms.length; i++) {
      (function (id, nom) { tabs.appendChild(JN.U.bouton("btn onglet" + (onglet === id ? " sel" : ""), nom, function () { onglet = id; conf = 0; dessiner(); })); })(noms[i][0], noms[i][1]);
    }
    zone.appendChild(tabs); zone.appendChild(corps);
    var r = JN.etat.reglages;

    if (onglet === "reglages") {
      var rg = JN.U.el("div", "rang");
      rg.appendChild(JN.U.bouton("btn", "son : " + (r.son ? "oui" : "non"), function () { r.son = !r.son; JN.Sauvegarde.sauver(); JN.Ecrans.majLateral(); dessiner(); }));
      rg.appendChild(JN.U.bouton("btn", "animations : " + (r.animations ? "oui" : "non"), function () { r.animations = !r.animations; JN.Sauvegarde.sauver(); document.body.className = r.animations ? "" : "sans-anim"; dessiner(); }));
      rg.firstChild.style.fontSize = "28px"; rg.lastChild.style.fontSize = "28px";
      corps.appendChild(rg);
      [["mondeDebloqueFr", "français"], ["mondeDebloqueMa", "maths"]].forEach(function (cm) {
        var l = JN.U.el("div", "rang"); var lab = JN.U.el("div", "sous", cm[1] + " : ouvert jusqu'au monde"); lab.style.fontSize = "22px"; l.appendChild(lab);
        var m2;
        for (m2 = 0; m2 < JN.Data.NB_MONDES; m2++) {
          (function (mm) {
            var b = JN.U.bouton("btn" + (r[cm[0]] === mm ? " sel" : ""), String(mm), function () { r[cm[0]] = mm; JN.Sauvegarde.sauver(); dessiner(); });
            b.style.minHeight = "56px"; b.style.minWidth = "64px"; b.style.fontSize = "28px"; b.style.margin = "2px"; l.appendChild(b);
          })(m2);
        }
        corps.appendChild(l);
      });
      corps.appendChild(ligne("Stockage : " + JN.Sauvegarde.mode + ". Aucune donnée n'est envoyée sur internet."));
    } else if (onglet === "etoiles") {
      var def = JN.U.el("div", ""); def.style.height = "280px"; def.style.overflowY = "auto"; def.style.webkitOverflowScrolling = "touch";
      var c1 = JN.U.el("div", "rang"); c1.style.marginTop = "4px";
      c1.appendChild(tableauEtoiles("fr")); def.appendChild(c1);
      var c2 = JN.U.el("div", "rang"); c2.style.marginTop = "8px"; c2.appendChild(tableauEtoiles("ma")); def.appendChild(c2);
      corps.appendChild(def);
      corps.appendChild(ligne("m0 à m5 = les mondes. Dans chaque case : facile / moyen / difficile. Total : " + JN.Etoiles.total() + " étoiles."));
    } else if (onglet === "erreurs") {
      var lst = [], k;
      for (k in JN.etat.confusions) { var p = k.split("|"); lst.push({ mat: p[0], cible: p[1], choisi: p[2], n: JN.etat.confusions[k] }); }
      lst.sort(function (a, b) { return b.n - a.n; });
      corps.appendChild(ligne(lst.length ? "Erreurs les plus fréquentes :" : "Pas encore d'erreur enregistrée."));
      for (k = 0; k < Math.min(9, lst.length); k++) {
        corps.appendChild(ligne((lst[k].mat === "fr" ? "français" : "maths") + " : « " + lst[k].cible + " » pris pour « " + lst[k].choisi + " » : " + lst[k].n + " fois"));
      }
    } else {
      var e = JN.U.el("div", "rang"); e.style.marginTop = "30px";
      if (conf === 0) {
        e.appendChild(JN.U.el("p", "sous", "Efface les étoiles, les cadeaux et la partie en cours."));
        e.appendChild(JN.U.bouton("btn", "effacer tout", function () { conf = 1; dessiner(); }));
      } else if (conf === 1) {
        e.appendChild(JN.U.el("p", "sous", "Es-tu sûr ?"));
        e.appendChild(JN.U.bouton("btn", "oui", function () { conf = 2; dessiner(); }));
        e.appendChild(JN.U.bouton("btn", "non", function () { conf = 0; dessiner(); }));
      } else {
        e.appendChild(JN.U.el("p", "sous", "Vraiment tout effacer ? On ne peut pas revenir en arrière."));
        e.appendChild(JN.U.bouton("btn", "oui, tout effacer", function () { JN.Sauvegarde.effacerTout(); conf = 0; JN.Ecrans.majLateral(); JN.Nav.maison(); }));
        e.appendChild(JN.U.bouton("btn", "non", function () { conf = 0; dessiner(); }));
      }
      corps.appendChild(e);
    }
  }
  dessiner();
};
