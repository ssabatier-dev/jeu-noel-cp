// Mon sapin : l'enfant place ses décorations (clic sur la décoration, puis clic sur le sapin).
// Le sapin s'illumine par paliers d'étoiles (voir JN.Theme.paliersLumiere).
JN.Ecrans.sapin = function (zone) {
  var sel = null, page = 0, PAR_PAGE = 9;

  function dessiner() {
    JN.U.vider(zone);
    var arbre = JN.U.el("div", ""), niveau = JN.Etoiles.niveauLumiere(), fond = JN.U.img(JN.Theme.imgSapin[niveau], "fond", "sapin"), plateau = JN.U.el("div", "plateau"), i, c;
    arbre.id = "arbre"; arbre.appendChild(fond);
    // décorations déjà posées
    for (i = 0; i < JN.etat.cadeaux.length; i++) {
      c = JN.etat.cadeaux[i];
      if (c.x === null || c.x === undefined) { continue; }
      (function (c) {
        var d = JN.U.bouton("deco" + (sel === c ? " sel" : ""), JN.U.img(JN.Etoiles.imageCadeau(c), "", ""), function () { sel = (sel === c) ? null : c; dessiner(); });
        d.style.left = c.x + "%"; d.style.top = c.y + "%";
        d.onclick = function (ev) { if (ev && ev.stopPropagation) { ev.stopPropagation(); } sel = (sel === c) ? null : c; dessiner(); };
        arbre.appendChild(d);
      })(c);
    }
    // clic sur le sapin : on pose la décoration choisie
    arbre.onclick = function (ev) {
      if (!sel) { return; }
      var r = arbre.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * 100, y = (ev.clientY - r.top) / r.height * 100;
      sel.x = Math.round(Math.max(6, Math.min(94, x)) * 10) / 10; sel.y = Math.round(Math.max(6, Math.min(94, y)) * 10) / 10;
      sel = null; JN.Sauvegarde.sauver(); dessiner();
    };
    zone.appendChild(arbre);

    // plateau : décorations pas encore posées, par pages
    var libres = [];
    for (i = 0; i < JN.etat.cadeaux.length; i++) { if (JN.etat.cadeaux[i].x === null || JN.etat.cadeaux[i].x === undefined) { libres.push(JN.etat.cadeaux[i]); } }
    var pages = Math.max(1, Math.ceil(libres.length / PAR_PAGE)); if (page >= pages) { page = pages - 1; }
    var debut = page * PAR_PAGE, k;
    for (k = debut; k < Math.min(libres.length, debut + PAR_PAGE); k++) {
      (function (c) {
        var b = JN.U.bouton("btn" + (sel === c ? " sel" : ""), JN.U.img(JN.Etoiles.imageCadeau(c), "", ""), function () { sel = (sel === c) ? null : c; dessiner(); });
        plateau.appendChild(b);
      })(libres[k]);
    }
    zone.appendChild(plateau);
    var bas = JN.U.el("div", ""); bas.style.position = "absolute"; bas.style.left = "410px"; bas.style.top = "290px"; bas.style.width = "290px";
    if (pages > 1) {
      var av = JN.U.bouton("btn", null, function () { page = (page + pages - 1) % pages; dessiner(); });
      av.appendChild(JN.U.img("img/ui/retour.png", "", "page précédente")); av.style.width = "86px"; av.style.padding = "0";
      var ap = JN.U.bouton("btn", null, function () { page = (page + 1) % pages; dessiner(); });
      ap.appendChild(JN.U.img("img/ui/retour.png", "", "page suivante")); ap.style.width = "86px"; ap.style.padding = "0";
      ap.firstChild.style.webkitTransform = "scaleX(-1)"; ap.firstChild.style.transform = "scaleX(-1)";
      av.firstChild.style.width = "60px"; av.firstChild.style.height = "60px"; ap.firstChild.style.width = "60px"; ap.firstChild.style.height = "60px";
      bas.appendChild(av); bas.appendChild(ap);
    }
    if (sel && sel.x !== null && sel.x !== undefined) {
      var enl = JN.U.bouton("btn", null, function () { sel.x = null; sel.y = null; sel = null; JN.Sauvegarde.sauver(); dessiner(); });
      enl.appendChild(JN.U.img("img/ui/croix.png", "", "retirer")); enl.style.width = "86px"; enl.style.padding = "0"; enl.firstChild.style.width = "50px"; enl.firstChild.style.height = "50px";
      bas.appendChild(enl);
    }
    zone.appendChild(bas);

    // cadeau à ouvrir, et progression des lumières
    var info = JN.U.el("div", "sous"); info.style.position = "absolute"; info.style.left = "410px"; info.style.top = "372px"; info.style.width = "290px"; info.style.margin = "0";
    var tot = JN.Etoiles.total(), p = JN.Theme.paliersLumiere, prochain = null, j;
    for (j = 0; j < p.length; j++) { if (tot < p[j]) { prochain = p[j]; break; } }
    info.appendChild(document.createTextNode(prochain ? ("encore " + (prochain - tot) + " étoiles : lumière !") : "ton sapin brille !"));
    zone.appendChild(info);
    if (JN.Etoiles.cadeauxEnAttente() > 0) {
      var cad = JN.U.bouton("btn", null, function () { JN.Nav.aller("cadeau"); });
      cad.appendChild(JN.U.img(JN.Theme.imgCadeau, "secoue", "cadeau")); cad.style.position = "absolute"; cad.style.left = "14px"; cad.style.top = "300px"; cad.style.width = "92px"; cad.style.height = "92px"; cad.style.padding = "0";
      cad.firstChild.style.width = "70px"; cad.firstChild.style.height = "70px";
      zone.appendChild(cad);
    }
    if (!JN.etat.cadeaux.length) {
      var vide = JN.U.el("div", "sous", "gagne 5 étoiles pour avoir un cadeau"); vide.style.position = "absolute"; vide.style.left = "410px"; vide.style.top = "40px"; vide.style.width = "290px"; zone.appendChild(vide);
    }
  }
  dessiner();
};
