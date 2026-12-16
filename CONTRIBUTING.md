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
Le français est la langue source : chaque texte de l'interface est passé à la fonction `t("texte français", {paramètres})`. Une langue = un fichier `locales/<code>.json` (par exemple `es.json`) qui associe chaque texte français à sa traduction, en gardant les `{paramètres}` tels quels. Pars de `locales/en.json`, traduis les valeurs, lance `npm test` (qui vérifie qu'aucun texte n'est oublié pour l'anglais) et `npm run build`, puis ouvre une pull request. La langue apparaît automatiquement pour les appareils réglés dans cette langue.
