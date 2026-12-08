# -*- coding: utf-8 -*-
"""Génère data/monde0.js, monde1.js, monde2.js à partir des listes ci-dessous.
Pour ajouter les mondes 3 à 5 : ajouter une entrée dans MONDES et relancer ce script.
Usage (depuis le dossier du site) :  python outils/generer_donnees.py
"""
import json, os, io

def mot(m, i, g, syl, muettes=None):
    return {"mot": m, "id": i, "g": g, "syl": syl, "muettes": muettes or [],
            "image": "img/mots/%s.png" % i, "son": "son/mot-%s.mp3" % i}

def p(*mots):  # une phrase : liste de (mot, graphèmes)
    return {"mots": [{"mot": a, "g": b} for a, b in mots]}

FR = {
    0: {"titre": "a é i o", "graphemes": ["a", "é", "i", "o"], "proches": [["a", "o"], ["é", "i"]],
        "mots": [], "phrases": []},
    1: {"titre": "l r u e f j ou v p", "graphemes": ["l", "r", "u", "e", "f", "j", "ou", "v", "p"],
        "proches": [["l", "r"], ["u", "ou"], ["p", "v"], ["f", "v"], ["e", "é"], ["j", "ou"], ["u", "i"]],
        "mots": [
            mot("vélo", "velo", ["v", "é", "l", "o"], ["vé", "lo"]),
            mot("jupe", "jupe", ["j", "u", "p", "e"], ["ju", "pe"], [3]),
            mot("poule", "poule", ["p", "ou", "l", "e"], ["pou", "le"], [3]),
            mot("pile", "pile", ["p", "i", "l", "e"], ["pi", "le"], [3]),
            mot("fée", "fee", ["f", "é", "e"], ["fée"], [2]),
            mot("olive", "olive", ["o", "l", "i", "v", "e"], ["o", "li", "ve"], [4]),
            mot("rue", "rue", ["r", "u", "e"], ["rue"], [2]),
            mot("joue", "joue", ["j", "ou", "e"], ["joue"], [2]),
            mot("four", "four", ["f", "ou", "r"], ["four"], [2]),
            mot("loupe", "loupe", ["l", "ou", "p", "e"], ["lou", "pe"], [3]),
            mot("livre", "livre", ["l", "i", "v", "r", "e"], ["li", "vre"], [4]),
        ],
        "phrases": [
            p(("il", ["i", "l"]), ("a", ["a"]), ("la", ["l", "a"]), ("loupe", ["l", "ou", "p", "e"])),
            p(("la", ["l", "a"]), ("poule", ["p", "ou", "l", "e"]), ("a", ["a"]), ("joué", ["j", "ou", "é"])),
            p(("le", ["l", "e"]), ("vélo", ["v", "é", "l", "o"]), ("a", ["a"]), ("roulé", ["r", "ou", "l", "é"])),
            p(("papa", ["p", "a", "p", "a"]), ("a", ["a"]), ("le", ["l", "e"]), ("livre", ["l", "i", "v", "r", "e"])),
            p(("la", ["l", "a"]), ("fée", ["f", "é", "e"]), ("a", ["a"]), ("la", ["l", "a"]), ("jupe", ["j", "u", "p", "e"])),
        ]},
    2: {"titre": "m t ch b n è d au on eu", "graphemes": ["m", "t", "ch", "b", "n", "è", "ê", "ë", "d", "au", "eau", "on", "om", "eu"],
        "proches": [["m", "n"], ["b", "d"], ["b", "p"], ["t", "d"], ["on", "om"], ["au", "eau", "o"], ["eu", "e"], ["è", "é"], ["ch", "j"]],
        "mots": [
            mot("moto", "moto", ["m", "o", "t", "o"], ["mo", "to"]),
            mot("tomate", "tomate", ["t", "o", "m", "a", "t", "e"], ["to", "ma", "te"], [5]),
            mot("vache", "vache", ["v", "a", "ch", "e"], ["va", "che"], [3]),
            mot("bébé", "bebe", ["b", "é", "b", "é"], ["bé", "bé"]),
            mot("banane", "banane", ["b", "a", "n", "a", "n", "e"], ["ba", "na", "ne"], [5]),
            mot("lune", "lune", ["l", "u", "n", "e"], ["lu", "ne"], [3]),
            mot("domino", "domino", ["d", "o", "m", "i", "n", "o"], ["do", "mi", "no"]),
            mot("ballon", "ballon", ["b", "a", "l", "l", "on"], ["bal", "lon"], [3]),
            mot("pompe", "pompe", ["p", "om", "p", "e"], ["pom", "pe"], [3]),
            mot("feu", "feu", ["f", "eu"], ["feu"]),
            mot("chapeau", "chapeau", ["ch", "a", "p", "eau"], ["cha", "peau"]),
            mot("chèvre", "chevre", ["ch", "è", "v", "r", "e"], ["chè", "vre"], [4]),
            mot("robot", "robot", ["r", "o", "b", "o", "t"], ["ro", "bot"], [4]),
            mot("bateau", "bateau", ["b", "a", "t", "eau"], ["ba", "teau"]),
            mot("mouton", "mouton", ["m", "ou", "t", "on"], ["mou", "ton"]),
            mot("melon", "melon", ["m", "e", "l", "on"], ["me", "lon"]),
            mot("cheval", "cheval", ["ch", "e", "v", "a", "l"], ["che", "val"]),
        ],
        "phrases": [
            p(("papa", ["p", "a", "p", "a"]), ("a", ["a"]), ("le", ["l", "e"]), ("chapeau", ["ch", "a", "p", "eau"])),
            p(("le", ["l", "e"]), ("bébé", ["b", "é", "b", "é"]), ("a", ["a"]), ("la", ["l", "a"]), ("lune", ["l", "u", "n", "e"])),
            p(("le", ["l", "e"]), ("robot", ["r", "o", "b", "o", "t"]), ("a", ["a"]), ("le", ["l", "e"]), ("ballon", ["b", "a", "l", "l", "on"])),
            p(("la", ["l", "a"]), ("moto", ["m", "o", "t", "o"]), ("a", ["a"]), ("roulé", ["r", "ou", "l", "é"])),
            p(("la", ["l", "a"]), ("vache", ["v", "a", "ch", "e"]), ("a", ["a"]), ("la", ["l", "a"]), ("tomate", ["t", "o", "m", "a", "t", "e"])),
        ]},
}

PLAFOND = {0: 5, 1: 10, 2: 30}          # nombre maximal par monde (cahier, section 8)
NIV = ["facile", "moyen", "difficile"]

def plage(lo, hi, cap):
    """Plage de nombres d'un niveau, limitée par le plafond du monde."""
    h = min(hi, cap)
    l = lo if lo <= cap else max(0, cap - (hi - lo))
    return max(0, min(l, h)), h

def maths(monde):
    cap = PLAFOND[monde]
    j = {"paquets": {}, "chemin": {}, "bataille": {}, "marchande": {}, "hotte": {}}
    for k, n in enumerate(NIV):
        lo, hi = plage([0, 11, 21][k], [10, 20, 30][k], cap)
        j["paquets"][n] = {"min": lo, "max": hi, "choix": k + 2}
        lo, hi = plage(0, [10, 20, 30][k], cap)
        j["chemin"][n] = {"min": lo, "max": hi, "rebours": k == 2, "longueur": 6, "choix": k + 2}
        j["bataille"][n] = {"mode": "objets" if k == 0 else "nombres", "min": 0, "max": min([10, 20, 30][k], cap)}
        j["marchande"][n] = {"pieces": [[1], [1, 2], [1, 2, 5, 10]][k], "max": min([5, 10, 20][k], cap)}
        j["hotte"][n] = {"ops": "+" if k == 0 else "+-", "max": min([5, 10, 20][k], cap), "faire10": monde >= 1 and k >= 1}
    return {"max": cap, "titre": "0 à %d" % cap, "jeux": j}

JEUX_FR = {0: ["ecoute"], 1: ["ecoute", "train", "fusee", "grille", "memory"], 2: ["ecoute", "train", "fusee", "grille", "memory"]}

def main():
    os.makedirs("data", exist_ok=True)
    for m in sorted(FR):
        d = {"monde": m, "fr": dict(FR[m], jeux=JEUX_FR[m]), "maths": maths(m)}
        with io.open("data/monde%d.js" % m, "w", encoding="utf-8") as f:
            f.write("// Données du monde %d (généré par outils/generer_donnees.py)\n" % m)
            f.write("var JN_DONNEES = window.JN_DONNEES || {};\nJN_DONNEES[%d] = " % m)
            f.write(json.dumps(d, ensure_ascii=False, indent=1))
            f.write(";\n")
    print("data/monde0.js .. monde2.js écrits")

main()
