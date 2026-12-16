# Contribuer

Merci de ton intérêt ! Quelques règles simples.

## Principes
- **Aucune donnée réelle** dans le dépôt : tests et captures uniquement sur données fictives.
- **Le collecteur ne lit que des compteurs.** Toute contribution qui lirait ou enregistrerait le texte des conversations sera refusée.
- **Pas de dépendance** côté collecteur (Node standard uniquement) ; la page charge d3 depuis jsDelivr.

## Développer
```bash
npm test
npm run build   # régénère dist/index.html, à committer avec src/
```
Les calculs du tableau de bord sont entre les marqueurs `@@CALC-START` et `@@CALC-END` de `src/app.html` : c'est ce bloc que les tests importent.

## Règles de recommandation
Une nouvelle règle doit : afficher le chiffre qui la déclenche, proposer une action concrète, estimer une économie quand c'est possible, avoir un seuil réglable dans `DEFAUTS.seuils`, et être documentée dans l'onglet Méthodologie et `docs/methodologie.md`.

## Traductions
L'interface est en français. La traduction anglaise est prévue en v0.2, avec les textes regroupés dans `locales/<langue>.json`. Pour proposer une langue, ouvre une issue en indiquant la langue : la structure des fichiers sera publiée avec la v0.2.
