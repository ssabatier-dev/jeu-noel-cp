# -*- coding: utf-8 -*-
"""Vérifie les données : chaque mot respecte les graphèmes de son monde, et le champ g recompose bien le mot.
Usage (depuis le dossier du site) :  python outils/verifier_mots.py
Code de sortie 0 = tout est bon, 1 = au moins une erreur.
"""
import io, json, os, re, sys

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PLAFOND = {0: 5, 1: 10, 2: 30}
erreurs, infos = [], []

def charger(fichier):
    texte = io.open(fichier, encoding="utf-8").read()
    m = re.search(r"JN_DONNEES\[\d+\]\s*=\s*(\{.*\})\s*;\s*$", texte, re.S)
    return json.loads(m.group(1))

def decoupe_ok(g, syl):
    """Les syllabes doivent être des morceaux consécutifs de graphèmes."""
    i = 0
    for s in syl:
        acc = ""
        while i < len(g) and len(acc) < len(s):
            acc += g[i]; i += 1
        if acc != s:
            return False
    return i == len(g)

def verifier_mot(m, w, autorises, ou):
    nom = "monde %d, %s" % (m, ou)
    mot = w["mot"]; g = w["g"]
    if "".join(g) != mot:
        erreurs.append("%s : g %s ne recompose pas « %s »" % (nom, g, mot))
    for x in g:
        if x not in autorises:
            erreurs.append("%s : le graphème « %s » n'est pas dans les mondes 0 à %d" % (nom, x, m))
    return nom

def main():
    donnees = {}
    for f in sorted(os.listdir(os.path.join(RACINE, "data"))):
        mm = re.match(r"monde(\d+)\.js$", f)
        if mm:
            donnees[int(mm.group(1))] = charger(os.path.join(RACINE, "data", f))
    autorises = []
    for m in sorted(donnees):
        d = donnees[m]
        autorises += d["fr"]["graphemes"]
        for w in d["fr"]["mots"]:
            nom = verifier_mot(m, w, autorises, "mot « %s »" % w["mot"])
            if "".join(w["syl"]) != w["mot"]:
                erreurs.append("%s : les syllabes %s ne recomposent pas le mot" % (nom, w["syl"]))
            elif not decoupe_ok(w["g"], w["syl"]):
                erreurs.append("%s : les syllabes %s ne suivent pas les graphèmes %s" % (nom, w["syl"], w["g"]))
            for p in w["muettes"]:
                if not (0 <= p < len(w["g"])):
                    erreurs.append("%s : position muette %d hors du mot" % (nom, p))
            if not os.path.exists(os.path.join(RACINE, w["image"])):
                erreurs.append("%s : image absente (%s)" % (nom, w["image"]))
            if not os.path.exists(os.path.join(RACINE, w["son"])):
                infos.append("son absent : %s" % w["son"])
            if not any(x in d["fr"]["graphemes"] for x in w["g"]):
                infos.append("%s : n'utilise aucun graphème nouveau du monde (peut servir de révision)" % nom)
        for p in d["fr"]["phrases"]:
            for w in p["mots"]:
                verifier_mot(m, w, autorises, "phrase, mot « %s »" % w["mot"])
        # jeux de maths : jamais au-delà du plafond du monde
        for jeu, niveaux in d["maths"]["jeux"].items():
            for niv, cfg in niveaux.items():
                if cfg.get("max", 0) > PLAFOND.get(m, 100):
                    erreurs.append("monde %d, maths %s %s : max %d dépasse le plafond %d" % (m, jeu, niv, cfg["max"], PLAFOND[m]))
        # les mondes ne doivent pas répéter un graphème déjà vu
    nb_mots = sum(len(d["fr"]["mots"]) for d in donnees.values())
    nb_ph = sum(len(d["fr"]["phrases"]) for d in donnees.values())
    for i in infos[:5]:
        pass
    print("%d mots et %d phrases vérifiés dans %d mondes." % (nb_mots, nb_ph, len(donnees)))
    manquants = [i for i in infos if i.startswith("son absent")]
    if manquants:
        print("(info) %d fichiers son pas encore enregistrés." % len(manquants))
    if erreurs:
        print("\nERREURS :")
        for e in erreurs:
            print(" -", e)
        sys.exit(1)
    print("OK : tous les mots respectent les graphèmes de leur monde.")

main()
