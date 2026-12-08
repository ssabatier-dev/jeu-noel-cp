# -*- coding: utf-8 -*-
"""Génère sons-a-enregistrer.csv : nom du fichier, texte à dire. (Séparateur « ; », ouvre bien dans Excel.)
Usage (depuis le dossier du site) :  python outils/generer_csv_sons.py
Les noms de fichiers suivent EXACTEMENT les règles de js/noyau.js (JN.Son).
"""
import io, os, re, json

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CORR = {"é": "e-aigu", "è": "e-grave", "ê": "e-circ", "ë": "e-trema", "ç": "c-cedille", "œ": "oe", "à": "a-grave", "ù": "u-grave",
        "â": "a-circ", "î": "i-circ", "ô": "o-circ", "û": "u-circ", "ï": "i-trema"}

def slug(t):
    r = ""
    for c in t.lower():
        r += CORR.get(c) or (c if re.match(r"[a-z0-9]", c) else "_")
    return r

CONSIGNES = [
    ("ecoute", "Écoute et trouve"), ("train", "Remets les wagons dans l'ordre"), ("fusee", "Trouve les lettres"),
    ("grille", "Complète la grille"), ("memory", "Trouve les paires"), ("paquets", "Combien de cubes ?"),
    ("chemin", "Quel nombre manque ?"), ("bataille", "Clique le plus grand ou le plus petit"),
    ("bataille-plus", "Clique le plus grand"), ("bataille-moins", "Clique le plus petit"), ("marchande", "Paie le jouet"),
    ("hotte", "Ajoute ou enlève des cadeaux"), ("hotte-plus", "J'ajoute des cadeaux"), ("hotte-moins", "J'enlève des cadeaux"),
    ("hotte-dix", "Pour faire dix"),
    ("lis", "Lis et trouve"), ("phrase", "Quelle phrase ?"), ("doubles-double", "Le double"), ("doubles-moitie", "La moitié"),
    ("horloge", "Quelle heure est-il ?"), ("longueurs-long", "Clique le plus long"), ("longueurs-court", "Clique le plus court"),
    ("longueurs-mesurer", "Quelle est la longueur ?"), ("droite", "Quel nombre est sur la droite ?"), ("problemes", "Lis, puis calcule"),
]

def main():
    lignes, vus = [], set()
    def ajouter(f, t):
        if f not in vus:
            vus.add(f); lignes.append((f, t))
    for nom, texte in CONSIGNES:
        ajouter("son/consigne-%s.mp3" % nom, texte)
    for f in sorted(os.listdir(os.path.join(RACINE, "data"))):
        if not re.match(r"monde\d+\.js$", f):
            continue
        t = io.open(os.path.join(RACINE, "data", f), encoding="utf-8").read()
        d = json.loads(re.search(r"=\s*(\{.*\})\s*;\s*$", t, re.S).group(1))
        for g in d["fr"]["graphemes"]:
            ajouter("son/lettre-%s.mp3" % slug(g), "le son « %s »" % g)
        for w in d["fr"]["mots"]:
            ajouter(w["son"], w["mot"])
            for s in w["syl"]:
                ajouter("son/syl-%s.mp3" % slug(s), s)
    with io.open(os.path.join(RACINE, "sons-a-enregistrer.csv"), "w", encoding="utf-8-sig", newline="") as out:
        out.write("fichier;texte a dire\r\n")
        for f, t in lignes:
            out.write("%s;%s\r\n" % (f, t))
    print("%d sons à enregistrer -> sons-a-enregistrer.csv" % len(lignes))

main()
