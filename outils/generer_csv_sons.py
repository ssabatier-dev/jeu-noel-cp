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

# Prononciation « pour la synthèse vocale » des graphèmes (le son, pas le nom de la lettre)
PHON = {"a": "a", "é": "é", "i": "i", "o": "o", "l": "leu", "r": "reu", "u": "u", "e": "eu", "f": "feu", "j": "jeu", "ou": "ou", "v": "veu",
        "p": "peu", "es": "è", "et": "é", "m": "meu", "t": "teu", "ch": "cheu", "b": "beu", "n": "neu", "è": "è", "ê": "è", "ë": "è",
        "d": "deu", "au": "o", "eau": "o", "on": "on", "om": "on", "eu": "eu", "s": "seu", "an": "an", "am": "an", "en": "an", "em": "an",
        "c": "keu", "g": "gueu", "in": "hein", "im": "hein", "un": "un", "um": "un", "ph": "feu", "z": "zeu", "oi": "oua", "gn": "gneu",
        "k": "keu", "q": "keu", "ti": "si", "ai": "è", "ei": "è", "er": "é", "ez": "é", "ill": "yeu", "ail": "aïe", "eil": "èye",
        "ouil": "ouye", "euil": "euye", "aill": "aïe", "eill": "èye", "ouill": "ouye", "euill": "euye", "oin": "ouin", "ouin": "ouin",
        "ain": "hein", "ein": "hein", "ym": "hein", "yn": "hein", "ui": "ui", "y": "i", "ç": "seu", "sc": "seu", "œi": "eu", "œu": "eu",
        "ien": "ien", "x": "kseu", "w": "ou"}
# sons supplémentaires : g doux (comme dans girafe) ; c doux (comme dans citron)
EXTRA_LETTRES = [("ge", "jeu"), ("gue", "gueu"), ("ce", "seu"), ("que", "keu")]

def main():
    lignes, vus, synth = [], set(), []
    def ajouter(f, t, parle=None):
        if f not in vus:
            vus.add(f); lignes.append((f, t)); synth.append((f, parle or t))
    for nom, texte in CONSIGNES:
        ajouter("son/consigne-%s.mp3" % nom, texte)
    for f in sorted(os.listdir(os.path.join(RACINE, "data"))):
        if not re.match(r"monde\d+\.js$", f):
            continue
        t = io.open(os.path.join(RACINE, "data", f), encoding="utf-8").read()
        d = json.loads(re.search(r"=\s*(\{.*\})\s*;\s*$", t, re.S).group(1))
        for g in d["fr"]["graphemes"]:
            ajouter("son/lettre-%s.mp3" % slug(g), "le son « %s »" % g, PHON.get(g, g))
        for w in d["fr"]["mots"]:
            ajouter(w["son"], w["mot"])
            for s in w["syl"]:
                ajouter("son/syl-%s.mp3" % slug(s), s)
    for g, ph in EXTRA_LETTRES:
        ajouter("son/lettre-%s.mp3" % g, "le son « %s »" % g, ph)
    with io.open(os.path.join(RACINE, "outils", "voix-synthese.csv"), "w", encoding="utf-8-sig", newline="") as out:
        out.write("fichier;texte parle\r\n")
        for f, t in synth:
            out.write("%s;%s\r\n" % (f, t))
    with io.open(os.path.join(RACINE, "sons-a-enregistrer.csv"), "w", encoding="utf-8-sig", newline="") as out:
        out.write("fichier;texte a dire\r\n")
        for f, t in lignes:
            out.write("%s;%s\r\n" % (f, t))
    print("(voix de synthèse : outils/voix-synthese.csv)")
    print("%d sons à enregistrer -> sons-a-enregistrer.csv" % len(lignes))

main()
