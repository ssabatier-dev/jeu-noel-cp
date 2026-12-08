# -*- coding: utf-8 -*-
"""Cherche dans le code ce qu'un vieux navigateur ne comprendrait pas (ES6 et plus récent).
Usage (depuis le dossier du site) :  python outils/verifier_es5.py
"""
import io, os, re, sys

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INTERDITS = [
    (r"=>", "fonction fléchée"), (r"\blet\b", "let"), (r"\bconst\b", "const"), (r"`", "chaîne à accents graves"),
    (r"\bclass\s+\w+", "class"), (r"\bPromise\b", "Promise"), (r"\bfetch\s*\(", "fetch"), (r"\.includes\s*\(", ".includes"),
    (r"Object\.assign", "Object.assign"), (r"\.startsWith\s*\(", ".startsWith"), (r"\.endsWith\s*\(", ".endsWith"),
    (r"Array\.from", "Array.from"), (r"\bfor\s*\([^;)]*\bof\b", "for...of"), (r"\.classList", "classList"),
    (r"\.findIndex\s*\(", ".findIndex"), (r"\.find\s*\(", ".find"), (r"\$\{", "gabarit ${}"), (r"\bimport\s|\bexport\s", "modules"),
    (r"\basync\b|\bawait\b", "async/await"), (r"\bdocument\.querySelector", "querySelector"),
]

def nettoyer(src):
    """Remplace commentaires et chaînes par des espaces (pour ne pas signaler du texte français)."""
    out, i, n = [], 0, len(src)
    while i < n:
        c = src[i]
        if src.startswith("//", i):
            j = src.find("\n", i); j = n if j < 0 else j; out.append(" " * (j - i)); i = j
        elif src.startswith("/*", i):
            j = src.find("*/", i); j = n if j < 0 else j + 2; out.append(re.sub(r"[^\n]", " ", src[i:j])); i = j
        elif c in "\"'":
            j = i + 1
            while j < n and src[j] != c:
                j += 2 if src[j] == "\\" else 1
            out.append(c + " " * (j - i - 1) + c); i = j + 1
        elif c == "`":
            out.append("`"); i += 1
        else:
            out.append(c); i += 1
    return "".join(out)

def main():
    fichiers = []
    for d, _, fs in os.walk(RACINE):
        if any(x in d for x in (os.sep + ".git", "outils", "notes-privees")):
            continue
        for f in fs:
            if f.endswith(".js") and not os.path.relpath(os.path.join(d, f), RACINE).startswith("data"):
                fichiers.append(os.path.join(d, f))
    fichiers.append(os.path.join(RACINE, "index.html"))
    nb = 0
    for f in fichiers:
        src = io.open(f, encoding="utf-8").read()
        if f.endswith(".html"):
            src = "\n".join(re.findall(r"<script>(.*?)</script>", src, re.S))
        propre = nettoyer(src)
        for ligne, texte in enumerate(propre.split("\n"), 1):
            for motif, nom in INTERDITS:
                if re.search(motif, texte):
                    print("%s:%d : %s" % (os.path.relpath(f, RACINE), ligne, nom)); nb += 1
    print("%d fichiers lus, %d problème(s)." % (len(fichiers), nb))
    sys.exit(1 if nb else 0)

main()
