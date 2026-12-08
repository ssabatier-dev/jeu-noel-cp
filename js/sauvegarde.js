// Stockage et reprise. localStorage entouré de try/catch, repli sur cookie.
// Les données sont versionnées : "version" permet de migrer sans effacer la progression.
var JN = window.JN = window.JN || {};

JN.Sauvegarde = (function () {
  var CLE = "jn-etat", VERSION = 1;

  function parDefaut() {
    return {
      version: VERSION,
      reprise: null,       // {matiere, monde, jeu, niveau, question, ordre, erreurs, premier}
      etoiles: {},         // ex. "fr.m1.train.facile": 3
      cadeaux: [],         // décorations gagnées : {n, x, y} (x et y en %, null = pas encore posée)
      reglages: { son: true, animations: true, mondeDebloqueFr: 1, mondeDebloqueMa: 1 },
      confusions: {}       // erreurs fréquentes, pour l'espace parent
    };
  }

  // Migration : complète les champs manquants. Prévoir ici un « if (e.version < 2) {...} » plus tard.
  function migrer(e) {
    var d = parDefaut(), k;
    if (!e || typeof e !== "object") { return d; }
    for (k in d) { if (e[k] === undefined || e[k] === null && k !== "reprise") { e[k] = d[k]; } }
    for (k in d.reglages) { if (e.reglages[k] === undefined) { e.reglages[k] = d.reglages[k]; } }
    e.version = VERSION;
    return e;
  }

  function lireCookie() {
    var l = document.cookie.split("; "), i, p;
    for (i = 0; i < l.length; i++) {
      p = l[i].split("=");
      if (p[0] === CLE) { return decodeURIComponent(p.slice(1).join("=")); }
    }
    return null;
  }
  function ecrireCookie(texte) {
    var d = new Date(); d.setTime(d.getTime() + 365 * 86400000);
    document.cookie = CLE + "=" + encodeURIComponent(texte) + "; expires=" + d.toUTCString() + "; path=/";
  }

  var api = {
    mode: "?",
    charger: function () {
      var texte = null, e = null;
      try { texte = window.localStorage.getItem(CLE); if (texte) { api.mode = "localStorage"; } } catch (e1) { texte = null; }
      if (!texte) { try { texte = lireCookie(); if (texte) { api.mode = "cookie"; } } catch (e2) { texte = null; } }
      try { e = texte ? JSON.parse(texte) : null; } catch (e3) { e = null; }
      JN.etat = migrer(e);
      return JN.etat;
    },
    sauver: function () {
      var texte;
      try { texte = JSON.stringify(JN.etat); } catch (e0) { return false; }
      try { window.localStorage.setItem(CLE, texte); api.mode = "localStorage"; return true; } catch (e1) {}
      try {
        if (texte.length > 3500) {                      // un cookie est limité à environ 4 Ko
          var copie = JSON.parse(texte); copie.confusions = {}; texte = JSON.stringify(copie);
        }
        ecrireCookie(texte); api.mode = "cookie"; return true;
      } catch (e2) { return false; }
    },
    effacerTout: function () {
      try { window.localStorage.removeItem(CLE); } catch (e1) {}
      try { var d = new Date(); d.setTime(d.getTime() - 86400000); document.cookie = CLE + "=; expires=" + d.toUTCString() + "; path=/"; } catch (e2) {}
      JN.etat = parDefaut();
      api.sauver();
    }
  };
  return api;
})();
