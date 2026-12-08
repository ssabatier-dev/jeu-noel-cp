# Jeu de Noël : français et maths (CP)

Petit jeu web statique, sans installation, pour s'entraîner en lecture (syllabes) et en maths (nombres jusqu'à 30).

- Ouvrir `index.html` sur un serveur web (par exemple GitHub Pages). `test.html` vérifie ce que le navigateur sait faire.
- HTML, CSS et JavaScript ES5 uniquement. Aucune ressource externe, aucun traceur, aucune donnée envoyée.
- La progression est enregistrée dans le navigateur de l'appareil (`localStorage`, repli sur cookie).
- Le thème (couleurs, neige, décorations) est isolé dans `js/theme-noel.js`.
- Les données de chaque monde sont dans `data/monde*.js` (générées par `outils/generer_donnees.py`).

Outils (`outils/`) : `verifier_mots.py` (graphèmes des mots), `verifier_es5.py` (compatibilité), `generer_csv_sons.py` et `convertir-sons.ps1` (voix).

Les dessins sont originaux (voir `CREDITS.md`).
