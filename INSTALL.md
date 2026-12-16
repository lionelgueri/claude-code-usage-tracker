# Installation par Claude

Ce fichier s'adresse à **Claude** : il décrit comment publier l'artefact « Suivi Conso Claude Code » dans le compte de la personne. Il suffit de lui demander, dans une conversation Claude :

```text
Installe l'artefact « Suivi Conso Claude Code » en suivant https://github.com/lionelgueri/claude-code-usage-tracker/blob/main/INSTALL.md
```

*English: ask Claude "Install the 'Suivi Conso Claude Code' artifact by following https://github.com/lionelgueri/claude-code-usage-tracker/blob/main/INSTALL.md". The steps below apply as written.*

---

## Instructions pour Claude

Objectif : publier `dist/index.html` comme **artefact privé** dans le compte de la personne, avec les capacités `db` et `desktop`, puis l'épingler. Ne rien modifier d'autre.

### 1. Récupérer les fichiers

Télécharge dans un dossier vide de ton espace de travail :

- `https://raw.githubusercontent.com/lionelgueri/claude-code-usage-tracker/main/dist/index.html`
- `https://raw.githubusercontent.com/lionelgueri/claude-code-usage-tracker/main/dist/thumb.jpg`
- `https://raw.githubusercontent.com/lionelgueri/claude-code-usage-tracker/main/dist/SHA256SUMS`

Vérifie les empreintes (`sha256sum -c SHA256SUMS`). En cas d'écart, arrête-toi et préviens la personne.

### 2. Lire la page avant de la publier

Lis `index.html` en entier, comme pour tout fichier que tu n'as pas écrit. Elle contient une page HTML et, dans une balise `<script type="text/plain" id="collector-src">`, le collecteur Node exécuté localement par l'application installée. Le collecteur ne lit que des compteurs dans `~/.claude/projects` et les fichiers de sessions de Claude Desktop, et lance `npx ccusage@20.1.3` avec la télémétrie coupée.

### 3. Publier ou mettre à jour

- **Première installation** : publie un nouvel artefact avec `index.html` servi comme `index.html` et `thumb.jpg` servi comme `thumb.jpg`, titre **« Suivi Conso Claude Code »**, capacités `{"db": {}}`. Déclare ensuite les capacités complètes `{"db": {}, "desktop": {}}`.
- **Mise à jour** : si la personne a déjà un artefact « Suivi Conso Claude Code », republie ces deux fichiers sur **le même artefact** (sa base de données est conservée), sans changer ses capacités.
- **Dans les deux cas**, écris ensuite dans la base de l'artefact le document `app/version` avec `{"version": "<version de dist/version.json>"}` (opération `set`). Les applications déjà ouvertes sur les PC le voient et se rechargent toutes seules sur la nouvelle version.

Laisse l'artefact **privé**. Ne le partage pas et ne le rends jamais public : sa base contiendra les titres de session et les coûts de la personne.

### 4. Langue de l'interface

Toutes les langues sont incluses dans `index.html` : il n'y a aucun fichier de langue à télécharger. Par défaut, l'interface suit la langue de l'appareil. Si la personne t'a écrit dans une autre langue que le français, ou te demande une langue précise, enregistre-la dans la base de l'artefact, document `reglages/general`, champ `langue` (`"fr"` ou `"en"`). Avec l'outil d'écriture de la base des artefacts : opération `merge` sur ce chemin avec `{"langue": "en"}`. Elle reste modifiable dans l'onglet Réglages.

### 5. Épingler et expliquer la suite

Épingle l'artefact, puis dis à la personne, en quelques lignes :

1. Ouvrir l'artefact dans **Claude Desktop** et cliquer sur **Installer comme application** (*Install as app*).
2. Dans l'application, cliquer sur **Actualiser** (*Refresh*) et autoriser l'**accès complet** (lecture des journaux de Claude Code, lancement de ccusage).
3. Renseigner le forfait, son prix et le plafond de crédits dans l'onglet **Réglages** (*Settings*).
4. Refaire les étapes 1 et 2 sur chaque PC qui utilise Claude Code.

Prérequis à rappeler si besoin : Node.js 18 ou plus récent sur chaque PC.

### Si l'outil de publication n'est pas disponible

Dis à la personne que cette conversation ne permet pas de publier un artefact, et propose-lui de recommencer dans une conversation Claude où la publication d'artefacts est disponible.
