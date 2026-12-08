// Moteur de partie : 5 questions, sauvegarde après chaque réponse, aide progressive, étoiles.
// Aide progressive (cahier, section 3) : 1. réécouter  2. retirer un mauvais choix  3. montrer la réponse et la faire cliquer.
var JN = window.JN = window.JN || {};

JN.Partie = {
  NB: 5,

  // Démarre une nouvelle partie : on tire les questions à l'avance, pour pouvoir reprendre exactement au même point.
  demarrer: function (mat, monde, jeuId, niveau) {
    var jeu = JN.Jeux.trouver(mat, jeuId), nb = jeu.nb || JN.Partie.NB, ordre = [], i, q;
    var cfg = (mat === "ma") ? JN.Data.reglagesMaths(monde, jeuId, niveau) : null;
    for (i = 0; i < nb; i++) {
      q = jeu.generer({ monde: monde, niveau: niveau, index: i, cfg: cfg, deja: ordre });
      q.e = { err: 0, fini: false };
      ordre.push(q);
    }
    JN.etat.reprise = { matiere: mat, monde: monde, jeu: jeuId, niveau: niveau, question: 0, ordre: ordre, erreurs: [], premier: 0 };
    JN.Sauvegarde.sauver();
    JN.Nav.aller("partie", {});
  },

  // Reprend exactement la dernière partie (matière, monde, jeu, niveau, question, réponses déjà données).
  reprendre: function () {
    var r = JN.etat.reprise;
    if (!r) { return; }
    JN.Nav.reconstruire([
      { nom: "accueil", params: {} }, { nom: "matiere", params: {} }, { nom: "monde", params: { mat: r.matiere } },
      { nom: "jeux", params: { mat: r.matiere, monde: r.monde } },
      { nom: "niveau", params: { mat: r.matiere, monde: r.monde, jeu: r.jeu } },
      { nom: "partie", params: {} }
    ]);
  },

  afficher: function (zone) {
    var r = JN.etat.reprise, jeu, q, ban, consigne, pts, indice, btnEc, zj, msg, api, i, nb;
    if (!r) { JN.Nav.maison(); return; }
    jeu = JN.Jeux.trouver(r.matiere, r.jeu);
    nb = r.ordre.length;
    if (r.question >= nb) { JN.Partie.terminer(); return; }
    q = r.ordre[r.question];
    if (q.e.fini) { r.question++; JN.Sauvegarde.sauver(); JN.Partie.afficher(JN.U.vider(zone)); return; }

    ban = JN.U.el("div", "banniere");
    consigne = JN.U.el("div", "consigne", jeu.consigne);
    pts = JN.U.el("div", "pts");
    if (nb > 1) {
      for (i = 0; i < nb; i++) { pts.appendChild(JN.U.el("span", "pt" + (i < r.question ? " fait" : (i === r.question ? " cur" : "")))); }
    }
    indice = JN.U.el("div", "indice", "");
    btnEc = JN.U.bouton("reecouter", null, function () { api.reecouter(); });
    btnEc.appendChild(JN.U.img("img/ui/haut-parleur.png", "", ""));
    btnEc.appendChild(document.createTextNode("réécouter"));
    ban.appendChild(consigne); ban.appendChild(pts); ban.appendChild(indice); ban.appendChild(btnEc);
    zj = JN.U.el("div", "jeu");
    msg = JN.U.el("div", "msg", "");
    zone.appendChild(ban); zone.appendChild(zj); zj.appendChild(msg);

    var contenu = JN.U.el("div", "");           // les jeux dessinent ici (au-dessus de la ligne de message)
    contenu.style.position = "absolute"; contenu.style.left = "0"; contenu.style.top = "0"; contenu.style.width = "708px"; contenu.style.height = "318px";
    zj.insertBefore(contenu, msg);

    api = {
      zone: contenu, q: q, reprise: r,
      reecouter: function () { JN.Son.jouer(JN.Son.urlConsigne(jeu.id), function () {}); },
      surReecouter: function (f) { api.reecouter = function () { api.indice(""); f(); }; },
      consigne: function (t) { JN.U.vider(consigne); consigne.appendChild(document.createTextNode(t)); },
      indice: function (t) { JN.U.vider(indice); indice.appendChild(document.createTextNode(t || "")); },
      flash: function () { JN.U.addCls(btnEc, "flash"); JN.U.attendre(2800, function () { JN.U.delCls(btnEc, "flash"); }); },
      sauver: function () { JN.Sauvegarde.sauver(); },
      msg: function (t, type) { JN.U.vider(msg); msg.className = "msg " + (type || ""); msg.appendChild(document.createTextNode(t || "")); },
      noter: function (cible, choisi) { JN.Etoiles.noterConfusion(r.matiere, String(cible), String(choisi)); },
      erreur: function () { q.e.err++; r.erreurs[r.question] = q.e.err; api.msg(JN.Theme.textes.encore, "doux"); return q.e.err; },
      jouer: function (url, manque) { JN.Son.jouer(url, manque); },
      // La question est réussie (après aide éventuelle).
      reussi: function () {
        if (q.e.fini) { return; }
        q.e.fini = true;
        if (q.e.err === 0) { r.premier++; }
        api.msg(JN.Theme.textes.bravo, "bravo");
        JN.Sauvegarde.sauver();
        JN.U.attendre(1100, function () {
          if (JN.etat.reprise !== r) { return; }          // on a quitté entre-temps : rien à faire
          r.question++; JN.Sauvegarde.sauver();
          if (JN.Nav.actuel() !== "partie") { return; }
          if (r.question >= nb) { JN.Partie.terminer(); } else { JN.Partie.afficher(JN.U.vider(zone)); }
        });
      }
    };
    if (r.question === 0) { api.reecouter(); }        // la consigne est dite une fois, au début de la partie
    jeu.rendre(contenu, q, api, r);
  },

  terminer: function () {
    var r = JN.etat.reprise, jeu = JN.Jeux.trouver(r.matiere, r.jeu), n, cle, gain, avantCadeaux;
    n = jeu.etoiles ? jeu.etoiles(r) : JN.Etoiles.calculer(r.premier);
    if (n < 1) { n = 1; }                              // jamais 0 étoile
    cle = JN.Etoiles.cle(r.matiere, r.monde, r.jeu, r.niveau);
    gain = JN.Etoiles.enregistrer(cle, n);
    var params = { mat: r.matiere, monde: r.monde, jeu: r.jeu, niveau: r.niveau, etoiles: n, gain: gain };
    JN.etat.reprise = null;
    JN.Sauvegarde.sauver();
    JN.Nav.remplacer("resultat", params);
  }
};

// Choix multiples avec aide progressive. Utilisé par plusieurs jeux.
// o = { options:[{id, contenu:function()->noeud}], correct:id, cible:texte, cls:"btn"|"zone-q", reecouter:function }
JN.Choix = {
  rendre: function (zone, q, api, o) {
    var e = q.e, cls = o.cls || "btn", boutons = {}, rang = JN.U.el("div", "rang"), i;
    if (!e.retires) { e.retires = []; }
    function maj() {
      var k;
      for (k in boutons) {
        if (JN.U.contient(e.retires, k)) { JN.U.addCls(boutons[k], "retire"); }
        if (e.err >= 3 && k === String(o.correct)) { JN.U.addCls(boutons[k], "aide"); }
      }
    }
    function retirer(tous) {
      var mauvais = [], k;
      for (k in boutons) { if (k !== String(o.correct) && !JN.U.contient(e.retires, k)) { mauvais.push(k); } }
      if (!mauvais.length) { return; }
      if (tous) { for (k = 0; k < mauvais.length; k++) { e.retires.push(mauvais[k]); } }
      else { e.retires.push(JN.U.pick(mauvais)); }
    }
    function clic(op) {
      if (e.fini) { return; }
      if (String(op.id) === String(o.correct)) {
        JN.U.addCls(boutons[op.id], "ok");
        api.reussi();
        return;
      }
      var n = api.erreur();
      api.noter(o.cible, op.etiquette !== undefined ? op.etiquette : op.id);
      JN.U.addCls(boutons[op.id], "faux");
      if (n === 1) { api.flash(); if (o.reecouter) { o.reecouter(); } }
      else if (n === 2) { retirer(false); }
      else { retirer(true); }
      api.sauver();
      maj();
    }
    for (i = 0; i < o.options.length; i++) {
      (function (op) {
        var b = JN.U.bouton(cls, op.contenu(), function () { clic(op); });
        boutons[op.id] = b; rang.appendChild(b);
      })(o.options[i]);
    }
    zone.appendChild(rang);
    maj();
    return { rang: rang, boutons: boutons };
  }
};

// Aide progressive pour les jeux « pas à pas » (train, fusée, grille) : l'aide repart de zéro à chaque étape.
// boutons = { id: noeud }, bons = liste des ids acceptés à cette étape.
JN.Pas = {
  reset: function (q) { q.e.pas = 0; q.e.retires = []; },
  appliquer: function (q, boutons, bons) {
    var k;
    for (k in boutons) {
      JN.U.delCls(boutons[k], "retire"); JN.U.delCls(boutons[k], "aide");
      if (JN.U.contient(q.e.retires || [], k)) { JN.U.addCls(boutons[k], "retire"); }
      if ((q.e.pas || 0) >= 3 && JN.U.contient(bons, k)) { JN.U.addCls(boutons[k], "aide"); }
    }
  },
  // Choix faux : 1. réécouter  2. retirer un mauvais choix  3. montrer la réponse
  faux: function (q, api, boutons, bons, cible, choisi, rep) {
    var k, mauvais = [];
    q.e.pas = (q.e.pas || 0) + 1;
    if (!q.e.retires) { q.e.retires = []; }
    api.erreur(); api.noter(cible, choisi);
    for (k in boutons) { if (!JN.U.contient(bons, k) && !JN.U.contient(q.e.retires, k)) { mauvais.push(k); } }
    if (q.e.pas === 1) { api.flash(); if (rep) { rep(); } }
    else if (q.e.pas === 2 && mauvais.length) { q.e.retires.push(JN.U.pick(mauvais)); }
    else if (q.e.pas >= 3) { for (k = 0; k < mauvais.length; k++) { q.e.retires.push(mauvais[k]); } }
    api.sauver();
    JN.Pas.appliquer(q, boutons, bons);
  }
};
