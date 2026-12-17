# Suivi Conso Claude Code

![Suivi Conso Claude Code](assets/cover.jpg)

**Ton coach de consommation Claude Code, directement dans Claude.**
Il ne se contente pas de compter les tokens : il te dit quelle session coûte, pourquoi, et quoi faire, dans quel ordre.

*English version: [README.en.md](README.en.md)*

> Projet indépendant, non affilié à Anthropic. « Claude » et « Claude Code » sont des marques d'Anthropic.

---

## Pourquoi

Claude Code peut épuiser la limite d'un forfait en quelques heures, sans signe avant-coureur : il suffit d'une session dont le contexte enfle à plusieurs centaines de milliers de tokens, renvoyés à chaque tour. Les outils existants affichent beaucoup de chiffres ; celui-ci les transforme en **actions** : compacter telle session, en scinder une autre, changer de modèle, archiver.

Et il vit **dans Claude** : un artefact épinglé, consultable depuis le PC, le navigateur ou le téléphone. Pas de serveur à lancer, pas de compte à créer.

## Ce qu'il fait

- **Indicateurs** : aujourd'hui, semaine et projection, rythme par rapport aux 4 semaines précédentes, mois, bloc de 5 h, limite hebdomadaire, crédits, valeur tirée du forfait.
- **Graphiques** : par semaine, par jour (60 jours), par mois et par modèle, toutes machines empilées.
- **Recommandations chiffrées** par session, par section et globales, classées par dollars économisés par jour : contexte lourd, contexte qui gonfle, pauses coûteuses (cache expiré), coût fixe au démarrage (CLAUDE.md, skills, plugins, MCP), modèle surdimensionné, tâche terminée.
- **Réglages de Claude Code** : sur chaque PC, la liste des réglages qui réduisent la consommation, expliqués simplement, avec un bouton pour les appliquer (copie de sauvegarde et annulation).
- **Alertes** : session gouffre, semaine au-dessus du rythme, limite hebdomadaire, plafond de crédits, collecte en échec.
- **Plusieurs PC** : installe l'application sur chaque machine, les données s'additionnent toutes seules.
- **Sections de Claude Desktop** : les sessions sont regroupées comme dans ta barre latérale, à défaut par dossier.
- **Réglages** dans l'artefact : forfait, prix, plafond, seuils des règles, noms des machines.
- **Méthodologie** complète intégrée (onglet dédié).
- **Français et anglais** : l'interface suit automatiquement la langue de l'appareil, ou celle choisie dans Réglages.

| Tableau de bord | Graphiques et actions |
|---|---|
| ![Tableau de bord](docs/screenshot-dashboard.png) | ![Graphiques](docs/screenshot-charts.png) |

**Alertes** : chacune nomme les sessions en cause.

![Alertes](docs/screenshot-actions.png)

**Sessions et recommandations** : quoi faire, session par session.

![Sessions et recommandations](docs/screenshot-sessions.png)

**Réglages de Claude Code** : cases à cocher, valeurs modifiables, aperçu de ce qui sera écrit. Modifiables depuis n'importe où, appliqués par l'application du PC.

![Réglages de Claude Code](docs/screenshot-settings.png)

*Captures sur données fictives.*

## Installation (5 minutes)

**Prérequis**
- [Claude Desktop](https://claude.ai/download) (Windows, macOS ou Linux), connecté à ton compte Claude.
- [Node.js](https://nodejs.org) 18 ou plus récent (déjà présent si tu utilises Claude Code installé via npm). Il sert à lancer [ccusage](https://github.com/ryoppippi/ccusage) avec `npx`.
- Claude Code utilisé sur ce PC (ses journaux sont dans `~/.claude/projects`).

**1. Crée ta copie de l'artefact.** Dans une conversation Claude, colle :

```text
Installe l'artefact « Suivi Conso Claude Code » en suivant https://github.com/lionelgueri/claude-code-usage-tracker/blob/main/INSTALL.md
```

Claude télécharge la page, vérifie son empreinte, la publie dans **ton** compte, puis l'épingle.

**2. Installe-la comme application.** Ouvre l'artefact dans Claude Desktop et clique sur **Installer comme application**.

**3. Lance la première collecte.** Dans l'application, clique sur **Actualiser** et autorise l'**accès complet** (lecture des journaux et lancement de ccusage). Renseigne ensuite ton forfait dans **Réglages**.

Ensuite, **Actualiser** marche aussi depuis ton téléphone ou un navigateur : chaque PC dont l'application est ouverte collecte en quelques secondes, et tu suis l'avancement PC par PC.

Répète les étapes 2 et 3 sur chaque PC qui utilise Claude Code. Sur le téléphone ou dans le navigateur, ouvre simplement l'artefact : tu vois les données de toutes tes machines.

> **Pourquoi chacun publie sa propre copie ?** Claude n'accorde l'accès au disque qu'aux artefacts de ta propre organisation, et ta copie garde tes données dans ton compte. Ne rends jamais ton artefact public : sa base contient tes titres de session et tes coûts.

## Confidentialité

| Ce qui est lu sur le PC | Ce qui est enregistré dans l'artefact | Ce qui ne quitte jamais le PC |
|---|---|---|
| Compteurs de tokens, modèle et horodatage de chaque réponse ; titres et sections des sessions Desktop | Totaux journaliers, compteurs par session, titres de session, noms de section et de dossier, nom du PC | Le texte des conversations, le code, les fichiers de travail |

- La base de l'artefact est privée, rattachée à ton compte Claude.
- La télémétrie de ccusage est coupée à chaque exécution ; la version de ccusage est figée.
- Le code est lisible ici même : la page est dans [`src/app.html`](src/app.html), le collecteur dans [`src/collector.cjs`](src/collector.cjs).

## Comment ça marche

```mermaid
flowchart LR
  A(Journaux Claude Code sur chaque PC) --> B(Application installée : ccusage et lecture des compteurs)
  B --> C(Base de l'artefact : une ligne par machine)
  C --> D(Tableau de bord dans Claude, sur PC, web et mobile)
```

Le même artefact s'ouvre de deux façons : **dans Claude**, il affiche les données ; **installé comme application** depuis Claude Desktop, il peut aussi lire le disque et lancer ccusage, c'est lui qui collecte. Détails et règles : [docs/methodologie.md](docs/methodologie.md).

## Mettre à jour

Quand une nouvelle version sort, l'application installée te prévient (vérification une fois par jour) avec un bouton **Copier la commande de mise à jour**. Le même bouton est dans **Réglages**. Colle la commande dans une conversation Claude : Claude republie la nouvelle version sur ton artefact, et tes données sont conservées. L'application redemande l'accès complet une fois après la mise à jour.

La commande, si tu préfères la taper :

```text
Mets à jour mon artefact « Suivi Conso Claude Code » en suivant https://github.com/lionelgueri/claude-code-usage-tracker/blob/main/INSTALL.md
```

## Limites connues

- La collecte n'a lieu que lorsque l'application est ouverte (icône dans la zone de notification) ; un PC fermé rattrape son retard à la collecte suivante.
- Les montants sont des **équivalents API** calculés par ccusage, pas des factures.
- La limite hebdomadaire et les crédits du compte n'ont pas d'interface officielle. Par défaut, ils ne sont pas suivis : les cartes renvoient vers ta page Utilisation. Deux options dans Réglages : la **saisie manuelle**, ou un **relevé automatique (avancé)**, une tâche planifiée de Claude que tu crées toi-même et qui lit ta page Utilisation dans le navigateur intégré de Claude Desktop, en lecture seule, quelques fois par jour.
- La ligne d'état de Claude Code transmet ces limites, mais l'onglet Code de Claude Desktop ne l'exécute pas (testé en version 0.4.0) : cette piste est écartée.
- Titres et sections viennent de fichiers internes de Claude Desktop, non documentés.
- Les sessions Cloud, le chat claude.ai et Cowork ne sont pas comptés.

## Développement

```bash
npm test        # tests du calcul et du collecteur (Node 18+, sans dépendance)
npm run build   # assemble dist/index.html à partir de src/
```

`dist/index.html` est le fichier publié comme artefact ; il est régénéré par `npm run build` et vérifié par la CI.

## Langues

L'interface existe en **français** (langue source) et en **anglais** (traduction automatique, `locales/en.json`). Par défaut, elle suit la langue de l'appareil ; on peut la forcer dans Réglages. Pour ajouter une langue, il suffit d'un fichier `locales/<code>.json` : voir [CONTRIBUTING.md](CONTRIBUTING.md).

## Licence

[MIT](LICENSE) © 2026 Lionel Guéri. Projet indépendant, non affilié à Anthropic. S'appuie sur [ccusage](https://github.com/ryoppippi/ccusage) (MIT).
