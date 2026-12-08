# -*- coding: utf-8 -*-
"""Génère data/monde0.js ... monde5.js à partir des listes ci-dessous.
Pour ajouter un monde : ajouter une entrée dans FR et dans MATHS, relancer ce script, ajouter le <script> dans index.html.
Usage (depuis le dossier du site) :  python outils/generer_donnees.py
Règle absolue : un mot n'utilise que les graphèmes du monde en cours et des précédents (vérifié par verifier_mots.py).
"""
import json, os, io

def mot(m, i, g, syl, muettes=None, genre="m"):
    return {"mot": m, "id": i, "genre": genre, "g": g, "syl": syl, "muettes": muettes or [],
            "image": "img/mots/%s.png" % i, "son": "son/mot-%s.mp3" % i}

def segmenter(texte, graphemes):
    """Découpe un mot en graphèmes connus (le plus long d'abord). Erreur si une lettre est inconnue."""
    texte = texte.replace("'", "")
    tri = sorted(set(graphemes), key=lambda x: -len(x))
    res, i = [], 0
    while i < len(texte):
        for g in tri:
            if texte.startswith(g, i):
                res.append(g); i += len(g); break
        else:
            raise ValueError("lettre inconnue dans « %s » à la position %d" % (texte, i))
    return res

def phrases(textes, graphemes):
    """Phrases (mots séparés par des espaces) -> structure avec les graphèmes de chaque mot."""
    return [{"mots": [{"mot": w, "g": segmenter(w, graphemes)} for w in t.split()]} for t in textes]

NEW = {   # graphèmes nouveaux de chaque monde
    0: ["a", "é", "i", "o"],
    1: ["l", "r", "u", "e", "f", "j", "ou", "v", "p", "es", "et"],
    2: ["m", "t", "ch", "b", "n", "è", "ê", "ë", "d", "au", "eau", "on", "om", "eu"],
    3: ["s", "an", "am", "en", "em", "c", "g", "in", "im", "un", "um", "ph"],
    4: ["z", "oi", "gn", "k", "q", "ti", "ai", "ei", "er", "ez", "ill", "ail", "eil", "ouil", "euil",
        "aill", "eill", "ouill", "euill", "oin", "ouin"],
    5: ["ain", "ein", "ym", "yn", "ui", "y", "ç", "sc", "œi", "œu", "ien", "x", "w"],
}
TITRES = {0: "a é i o", 1: "l r u e f j ou v p", 2: "m t ch b n è d au on eu", 3: "s an en c g in ph",
          4: "z oi gn k ai ill oin", 5: "ain ui y ç œu ien x w"}
PROCHES = {
    0: [["a", "o"], ["é", "i"]],
    1: [["l", "r"], ["u", "ou"], ["p", "v"], ["f", "v"], ["e", "é"], ["j", "ou"], ["u", "i"]],
    2: [["m", "n"], ["b", "d"], ["b", "p"], ["t", "d"], ["on", "om"], ["au", "eau", "o"], ["eu", "e"], ["è", "é"], ["ch", "j"]],
    3: [["s", "z"], ["an", "en"], ["am", "em"], ["in", "an"], ["in", "un"], ["c", "g"], ["ph", "f"], ["an", "on"]],
    4: [["oi", "ai"], ["ai", "ei"], ["oin", "ouin"], ["gn", "n"], ["k", "q"], ["ill", "ail"], ["eil", "euil"], ["z", "s"]],
    5: [["ain", "ein"], ["ain", "in"], ["ui", "oi"], ["œu", "eu"], ["ien", "in"], ["x", "s"], ["y", "i"], ["ç", "s"], ["w", "v"]],
}

MOTS = {
    0: [],
    1: [
        mot("vélo", "velo", ["v", "é", "l", "o"], ["vé", "lo"], None, "m"),
        mot("jupe", "jupe", ["j", "u", "p", "e"], ["ju", "pe"], [3], "f"),
        mot("poule", "poule", ["p", "ou", "l", "e"], ["pou", "le"], [3], "f"),
        mot("pile", "pile", ["p", "i", "l", "e"], ["pi", "le"], [3], "f"),
        mot("fée", "fee", ["f", "é", "e"], ["fée"], [2], "f"),
        mot("olive", "olive", ["o", "l", "i", "v", "e"], ["o", "li", "ve"], [4], "f"),
        mot("rue", "rue", ["r", "u", "e"], ["rue"], [2], "f"),
        mot("joue", "joue", ["j", "ou", "e"], ["joue"], [2], "f"),
        mot("four", "four", ["f", "ou", "r"], ["four"], [2], "m"),
        mot("loupe", "loupe", ["l", "ou", "p", "e"], ["lou", "pe"], [3], "f"),
        mot("livre", "livre", ["l", "i", "v", "r", "e"], ["li", "vre"], [4], "m"),
    ],
    2: [
        mot("moto", "moto", ["m", "o", "t", "o"], ["mo", "to"], None, "f"),
        mot("tomate", "tomate", ["t", "o", "m", "a", "t", "e"], ["to", "ma", "te"], [5], "f"),
        mot("vache", "vache", ["v", "a", "ch", "e"], ["va", "che"], [3], "f"),
        mot("bébé", "bebe", ["b", "é", "b", "é"], ["bé", "bé"], None, "m"),
        mot("banane", "banane", ["b", "a", "n", "a", "n", "e"], ["ba", "na", "ne"], [5], "f"),
        mot("lune", "lune", ["l", "u", "n", "e"], ["lu", "ne"], [3], "f"),
        mot("domino", "domino", ["d", "o", "m", "i", "n", "o"], ["do", "mi", "no"], None, "m"),
        mot("ballon", "ballon", ["b", "a", "l", "l", "on"], ["bal", "lon"], [3], "m"),
        mot("pompe", "pompe", ["p", "om", "p", "e"], ["pom", "pe"], [3], "f"),
        mot("feu", "feu", ["f", "eu"], ["feu"], None, "m"),
        mot("chapeau", "chapeau", ["ch", "a", "p", "eau"], ["cha", "peau"], None, "m"),
        mot("chèvre", "chevre", ["ch", "è", "v", "r", "e"], ["chè", "vre"], [4], "f"),
        mot("robot", "robot", ["r", "o", "b", "o", "t"], ["ro", "bot"], [4], "m"),
        mot("bateau", "bateau", ["b", "a", "t", "eau"], ["ba", "teau"], None, "m"),
        mot("mouton", "mouton", ["m", "ou", "t", "on"], ["mou", "ton"], None, "m"),
        mot("melon", "melon", ["m", "e", "l", "on"], ["me", "lon"], None, "m"),
        mot("cheval", "cheval", ["ch", "e", "v", "a", "l"], ["che", "val"], None, "m"),
    ],
    3: [
        mot("sapin", "sapin", ["s", "a", "p", "in"], ["sa", "pin"], None, "m"),
        mot("souris", "souris", ["s", "ou", "r", "i", "s"], ["sou", "ris"], [4], "f"),
        mot("rose", "rose", ["r", "o", "s", "e"], ["ro", "se"], [3], "f"),
        mot("cerise", "cerise", ["c", "e", "r", "i", "s", "e"], ["ce", "ri", "se"], [5], "f"),
        mot("citron", "citron", ["c", "i", "t", "r", "on"], ["ci", "tron"], None, "m"),
        mot("canard", "canard", ["c", "a", "n", "a", "r", "d"], ["ca", "nard"], [5], "m"),
        mot("camion", "camion", ["c", "a", "m", "i", "on"], ["ca", "mion"], None, "m"),
        mot("girafe", "girafe", ["g", "i", "r", "a", "f", "e"], ["gi", "ra", "fe"], [5], "f"),
        mot("lapin", "lapin", ["l", "a", "p", "in"], ["la", "pin"], None, "m"),
        mot("dauphin", "dauphin", ["d", "au", "ph", "in"], ["dau", "phin"], None, "m"),
        mot("orange", "orange", ["o", "r", "an", "g", "e"], ["o", "ran", "ge"], [4], "f"),
        mot("lampe", "lampe", ["l", "am", "p", "e"], ["lam", "pe"], [3], "f"),
    ],
    4: [
        mot("maison", "maison", ["m", "ai", "s", "on"], ["mai", "son"], None, "f"),
        mot("oiseau", "oiseau", ["oi", "s", "eau"], ["oi", "seau"], None, "m"),
        mot("étoile", "etoile", ["é", "t", "oi", "l", "e"], ["é", "toi", "le"], [4], "f"),
        mot("montagne", "montagne", ["m", "on", "t", "a", "gn", "e"], ["mon", "ta", "gne"], [5], "f"),
        mot("champignon", "champignon", ["ch", "am", "p", "i", "gn", "on"], ["cham", "pi", "gnon"], None, "m"),
        mot("raisin", "raisin", ["r", "ai", "s", "in"], ["rai", "sin"], None, "m"),
        mot("fraise", "fraise", ["f", "r", "ai", "s", "e"], ["frai", "se"], [4], "f"),
        mot("balai", "balai", ["b", "a", "l", "ai"], ["ba", "lai"], None, "m"),
        mot("bouteille", "bouteille", ["b", "ou", "t", "eill", "e"], ["bou", "teille"], [4], "f"),
        mot("soleil", "soleil", ["s", "o", "l", "eil"], ["so", "leil"], None, "m"),
        mot("abeille", "abeille", ["a", "b", "eill", "e"], ["a", "beille"], [3], "f"),
        mot("kangourou", "kangourou", ["k", "an", "g", "ou", "r", "ou"], ["kan", "gou", "rou"], None, "m"),
    ],
    5: [
        mot("pain", "pain", ["p", "ain"], ["pain"], None, "m"),
        mot("main", "main", ["m", "ain"], ["main"], None, "f"),
        mot("chien", "chien", ["ch", "ien"], ["chien"], None, "m"),
        mot("fruit", "fruit", ["f", "r", "ui", "t"], ["fruit"], [3], "m"),
        mot("cœur", "coeur", ["c", "œu", "r"], ["cœur"], None, "m"),
        mot("œuf", "oeuf", ["œu", "f"], ["œuf"], None, "m"),
        mot("xylophone", "xylophone", ["x", "y", "l", "o", "ph", "o", "n", "e"], ["xy", "lo", "pho", "ne"], [7], "m"),
        mot("wagon", "wagon", ["w", "a", "g", "on"], ["wa", "gon"], None, "m"),
        mot("kiwi", "kiwi", ["k", "i", "w", "i"], ["ki", "wi"], None, "m"),
        mot("train", "train", ["t", "r", "ain"], ["train"], None, "m"),
        mot("sirène", "sirene", ["s", "i", "r", "è", "n", "e"], ["si", "rè", "ne"], [5], "f"),
        mot("dinosaure", "dinosaure", ["d", "i", "n", "o", "s", "au", "r", "e"], ["di", "no", "saure"], [7], "m"),
    ],
}

PHRASES = {
    0: [],
    1: ["il a la loupe", "la poule a joué", "le vélo a roulé", "papa a le livre", "la fée a la jupe"],
    2: ["papa a le chapeau", "le bébé a la lune", "le robot a le ballon", "la moto a roulé", "la vache a la tomate"],
    3: ["le lapin a la lampe", "papa a le camion", "la souris a le citron", "le canard a la rose", "la girafe a le sapin", "le dauphin a la cerise"],
    4: ["papa a la maison", "le kangourou a le raisin", "la fée a le balai", "papa a la bouteille", "le champignon a la fraise"],
    5: ["papa a le pain", "le chien a le train", "la sirène a le cœur", "papa a le kiwi", "le dinosaure a le wagon", "le chien a le fruit"],
}

JEUX_FR = {0: ["ecoute", "lis"]}
for _m in range(1, 6):
    JEUX_FR[_m] = ["ecoute", "lis", "phrase", "train", "fusee", "grille", "memory"]

# ---------------------------------------------------------------- MATHS
PLAFOND = {0: 5, 1: 10, 2: 30, 3: 60, 4: 100, 5: 100}   # nombre maximal par monde (cahier, section 8)
NIV = ["facile", "moyen", "difficile"]
JEUX_MA = {0: ["paquets", "chemin", "bataille", "marchande", "hotte"]}
for _m in (1, 2):
    JEUX_MA[_m] = JEUX_MA[0]
JEUX_MA[3] = JEUX_MA[0] + ["doubles"]
JEUX_MA[4] = JEUX_MA[3] + ["horloge", "longueurs"]
JEUX_MA[5] = JEUX_MA[4] + ["droite", "problemes"]
TITRES_MA = {0: "0 à 5", 1: "0 à 10", 2: "à 30", 3: "à 60", 4: "à 100", 5: "tout"}

# plages de nombres par monde et niveau (facile, moyen, difficile) pour les quantités et les comparaisons
NB = {2: [(0, 10), (11, 20), (21, 30)], 3: [(11, 30), (31, 45), (46, 60)], 4: [(21, 50), (51, 80), (81, 100)], 5: [(11, 40), (41, 70), (71, 100)]}
# chemin : (min, max, pas) ; en difficile à rebours
CH = {3: [(11, 40, 1), (21, 60, 1), (0, 60, 2)], 4: [(31, 70, 1), (0, 100, 10), (0, 100, 10)], 5: [(41, 90, 1), (0, 100, 5), (0, 100, 10)]}
# marchande : (pièces, prix maximal)
MARCH = {
    0: [([1], 5), ([1, 2], 10), ([1, 2, 5, 10], 20)], 1: [([1], 5), ([1, 2], 10), ([1, 2, 5, 10], 20)], 2: [([1], 5), ([1, 2], 10), ([1, 2, 5, 10], 20)],
    3: [([1, 2], 10), ([1, 2, 5], 20), ([1, 2, 5, 10], 30)],
    4: [([1, 2, 5], 20), ([1, 5, 10, 20], 40), ([1, 5, 10, 20], 50)],
    5: [([1, 2, 5, 10], 30), ([1, 5, 10, 20], 50), ([1, 5, 10, 20], 60)],
}
HOTTE = {3: [("+", 30), ("+-", 45), ("+-", 60)], 4: [("+", 50), ("+-", 80), ("+-", 100)], 5: [("+", 40), ("+-", 70), ("+-", 100)]}
DOUBLES = {3: [(5, 0, False), (10, 20, True), (30, 60, True)], 4: [(10, 20, False), (25, 50, True), (50, 100, True)], 5: [(10, 20, True), (30, 60, True), (50, 100, True)]}
LONGUEURS = {4: [("comparer", 2, 10), ("comparer", 3, 12), ("mesurer", 1, 12)], 5: [("comparer", 3, 12), ("mesurer", 1, 12), ("mesurer", 1, 15)]}
DROITE = {5: [(0, 10, 1), (0, 50, 5), (0, 100, 10)]}   # (début, fin, écart entre graduations)
PROBLEMES = {5: [("+", 10), ("+-", 20), ("+-", 60)]}

def plage(lo, hi, cap):
    h = min(hi, cap)
    l = lo if lo <= cap else max(0, cap - (hi - lo))
    return max(0, min(l, h)), h

def maths(monde):
    cap = PLAFOND[monde]
    j = {}
    for jeu in JEUX_MA[monde]:
        j[jeu] = {}
    for k, n in enumerate(NIV):
        if monde in NB:
            lo, hi = NB[monde][k]
        else:
            lo, hi = plage([0, 11, 21][k], [10, 20, 30][k], cap)
        j["paquets"][n] = {"min": lo, "max": hi, "choix": k + 2}
        if monde in CH:
            clo, chi, pas = CH[monde][k]
        else:
            clo, chi = plage(0, [10, 20, 30][k], cap)[0], plage(0, [10, 20, 30][k], cap)[1]; pas = 1
        j["chemin"][n] = {"min": clo, "max": min(chi, cap), "pas": pas, "rebours": k == 2, "longueur": 6, "choix": k + 2}
        j["bataille"][n] = {"mode": "objets" if k == 0 else "nombres", "min": (1 if k == 0 else lo), "max": (min(10, cap) if k == 0 else hi)}
        pieces, pmax = MARCH[monde][k]
        j["marchande"][n] = {"pieces": pieces, "max": min(pmax, cap)}
        if monde in HOTTE:
            ops, hm = HOTTE[monde][k]
        else:
            ops, hm = ("+" if k == 0 else "+-"), [5, 10, 20][k]
        j["hotte"][n] = {"ops": ops, "max": min(hm, cap), "faire10": monde in (1, 2) and k >= 1}
        if "doubles" in j:
            dm, hm2, moitie = DOUBLES[monde][k]
            j["doubles"][n] = {"dmax": min(dm, cap // 2), "hmax": min(hm2, cap), "moitie": moitie, "choix": k + 2}
        if "horloge" in j:
            j["horloge"][n] = {"choix": k + 2}
        if "longueurs" in j:
            mode, nb, mx = LONGUEURS[monde][k]
            j["longueurs"][n] = {"mode": mode, "nb": nb, "max": mx, "choix": k + 2}
        if "droite" in j:
            a, b, ln = DROITE[monde][k]
            j["droite"][n] = {"min": a, "max": min(b, cap), "pas": ln, "choix": k + 2}
        if "problemes" in j:
            ops, pm = PROBLEMES[monde][k]
            j["problemes"][n] = {"ops": ops, "max": min(pm, cap), "choix": k + 2}
    return {"max": cap, "titre": TITRES_MA[monde], "liste": JEUX_MA[monde], "jeux": j}

def main():
    os.makedirs("data", exist_ok=True)
    cumul = []
    for m in range(6):
        cumul += NEW[m]
        fr = {"titre": TITRES[m], "graphemes": NEW[m], "proches": PROCHES[m], "mots": MOTS[m],
              "phrases": phrases(PHRASES[m], cumul), "jeux": JEUX_FR[m]}
        d = {"monde": m, "fr": fr, "maths": maths(m)}
        with io.open("data/monde%d.js" % m, "w", encoding="utf-8") as f:
            f.write("// Données du monde %d (généré par outils/generer_donnees.py)\n" % m)
            f.write("var JN_DONNEES = window.JN_DONNEES || {};\nJN_DONNEES[%d] = " % m)
            f.write(json.dumps(d, ensure_ascii=False, separators=(",", ":")))
            f.write(";\n")
    print("data/monde0.js .. monde5.js écrits")

main()
