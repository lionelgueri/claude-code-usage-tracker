# Changelog

## 0.2.0 — 2026-12-16
- Interface en anglais (traduction automatique), choisie selon la langue de l'appareil ou dans Réglages ; fichiers `locales/<langue>.json`.
- Nouvelle règle « Pauses coûteuses » : reconstructions du cache après 5 minutes d'inactivité (conseil : compacter avant une pause, `promptCacheTtl` à 1h sur crédits).
- Nouvelle règle « Coût fixe élevé » : contexte médian au démarrage des sessions (CLAUDE.md, skills, plugins, MCP), avec colonne « Démarrage » par section.
- Contexte lourd : seuil absolu en tokens (400 k par défaut) en plus du pourcentage de la fenêtre, avec le conseil `autoCompactWindow`.
- Le collecteur relève le contexte de démarrage et les reconstructions après une pause.

## 0.1.3 — 2026-12-16
- Correction : le mot « null » ne s’affiche plus dans la bannière.

## 0.1.2 — 2026-12-16
- Un seul bouton « Actualiser » : il relit les données dans Claude et lance la collecte dans l'application installée.
- Design bleu nuit, couverture d'artefact, mise en page mobile.

## 0.1.0 — 2026-12-16
- Première version : collecte locale par l'artefact installé (ccusage + compteurs des journaux), base partagée entre PC, indicateurs, graphiques, recommandations, alertes, réglages et méthodologie.
