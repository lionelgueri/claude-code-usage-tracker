# Méthodologie

Le même texte, avec les seuils réellement en vigueur, est dans l'onglet **Méthodologie** de l'artefact.

## 1. Le besoin
Claude Code peut consommer très vite la limite d'un forfait : une seule session au contexte énorme suffit. L'outil rend la consommation visible, en explique les causes et dit quoi faire, dans quel ordre, avant d'atteindre la limite.

## 2. Architecture
- **Un seul artefact, deux usages.** Ouvert dans Claude (panneau, navigateur, téléphone), il affiche les données. Installé comme application depuis Claude Desktop (capacité `desktop`, accès complet), il lit le disque et lance ccusage : c'est lui qui collecte.
- **Collecte.** L'application écrit le collecteur (`src/collector.cjs`) dans le dossier temporaire du système et l'exécute avec Node. Il renvoie un JSON de compteurs, que la page enregistre dans la base de l'artefact (capacité `db`).
- **Plusieurs PC.** Chaque PC écrit ses propres documents (`machines/<pc>`, `conso/<pc>`, `sessions/<pc>`, `historique/<pc>_<année>`) ; le tableau de bord les additionne.
- **Fréquence.** À l'ouverture, puis toutes les 60 minutes tant que l'application est ouverte (réglable), ou à la demande avec « Actualiser », depuis n'importe quel appareil : le bouton dépose une demande dans la base, et l'application ouverte sur chaque PC collecte dès qu'elle en est prévenue.

## 3. Sources lues
| Source | Emplacement | Ce qui en est extrait |
|---|---|---|
| Journaux des sessions | `~/.claude/projects/*/*.jsonl` | Compteurs de tokens, modèle, horodatage de chaque réponse ; jamais le texte |
| ccusage 20.1.4 | `npx`, télémétrie coupée, mode `calculate`, grille de prix publique téléchargée à chaque collecte (rien n'est envoyé ; grille intégrée en secours) | Coût équivalent API par jour et par modèle, bloc de 5 h, coût par session |
| Métadonnées Desktop | `<dossier Claude>/claude-code-sessions` | Titre et statut archivé de chaque session |
| Sections de la barre latérale | `<dossier Claude>/claude_desktop_config.json` | Section de chaque session (format interne ; à défaut, regroupement par dossier) |

## 4. Indicateurs
- **Équivalent API ($)** : coût de la même consommation au tarif public de l'API. Ce n'est pas une facture.
- **Semaine** : du lundi au dimanche, heure locale. **Projection** : semaine en cours extrapolée selon la part écoulée.
- **Rythme** : projection ÷ moyenne des 4 semaines complètes précédentes.
- **Contexte** : tokens envoyés au modèle à la dernière réponse (entrée + écriture et lecture de cache), rapportés à la fenêtre estimée (200 k ou 1 M).
- **Contexte reconstruit** : réponse où plus de la moitié du contexte (et au moins 20 k tokens) est réécrite dans le cache.
- **Unités pondérées** : entrée 1, sortie 5, écriture de cache 1,25, lecture de cache 0,1. Elles servent à comparer les sessions et à estimer les économies.
- **Valeur tirée du forfait** : équivalent API du mois ÷ prix du forfait.

## 5. Règles (seuils par défaut, réglables)
| Règle | Déclencheur | Action | Niveau |
|---|---|---|---|
| Session gouffre | ≥ 30 % de la consommation du jour (dès 2 M unités) | La surveiller, la compacter | Rouge |
| Contexte lourd | ≥ 60 % de la fenêtre ou ≥ 400 k tokens, activité dans les 24 h | `/compact` maintenant ; plafonner `autoCompactWindow` | Orange |
| Coût fixe élevé | Contexte médian de démarrage ≥ 60 k tokens | `/doctor` et `/skill-doctor`, désactiver les plugins et MCP inutiles, alléger CLAUDE.md | Orange |
| Démarrage lourd | Une session démarre au-delà de 80 k tokens | `/context` au début de cette session pour voir ce qui pèse | Jaune |
| Pauses coûteuses | ≥ 3 reconstructions après 5 min d'inactivité, ≥ 10 % du coût | Compacter avant une pause ; sur crédits, `promptCacheTtl` à `1h` | Jaune |
| Changements de modèle | Au moins 3 changements de modèle dans la conversation | Choisir le modèle au début et le garder ; éviter opusplan sur les longues sessions | Jaune |
| Contexte qui gonfle | Sur 20 tours, ≥ 85 % de hausses et ×1,5 | `/clear` puis nouvelle session avec une note de passation | Jaune |
| Contexte reconstruit | Autres reconstructions ≥ 20 % du coût (au moins 3) | Éviter les changements de modèle ou de MCP en cours de tâche, scinder | Jaune |
| Modèle surdimensionné | Opus ≥ 80 %, réponses < 250 tokens en moyenne | Passer sur Sonnet (`/model`) | Jaune |
| Tâche terminée | Inactive depuis 3 jours, contexte ≥ 40 % | Archiver | Info |
| Section concentrée | Section ≥ 50 % de la semaine dont une session ≥ 80 % | Agir d'abord sur cette session | — |
| Semaine au-dessus du rythme | Projection ≥ ×1,5 la moyenne | Alerte | Rouge |
| Limite et crédits | Limite hebdomadaire ≥ 80 % ; crédits ≥ 90 % du plafond | Alerte | Rouge |

Les économies sont estimées en dollars par jour, au coût moyen par unité observé sur tes sessions.

## 6. Santé de la collecte
Vert : collecte récente et réussie. Jaune : collecte partielle. Orange : aucune collecte depuis plus de 2 h pendant la plage de collecte (souvent : application fermée). Rouge : dernière collecte en échec.

## 7. Limites
Collecte seulement application ouverte ; journaux effacés par Claude Code après 30 jours par défaut (`cleanupPeriodDays`), les totaux déjà collectés restant dans la base ; titres et sections propres à chaque PC ; sessions Cloud, chat claude.ai et Cowork non comptés ; accès complet redemandé après chaque mise à jour de l'artefact.
