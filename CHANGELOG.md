# Changelog

## 0.4.0 — 2026-12-16 (test)
- Limites automatiques : une ligne d'état de Claude Code (fonction documentée) recopie les limites de 5 h et de la semaine dans `~/.claude/suivi-conso/limites.json` ; l'application les envoie dans la base (`limites/<PC>`) chaque minute. Activation et désactivation depuis Réglages ; la ligne d'état existante reste affichée.
- La carte « Bloc de 5 h » affiche la limite de 5 h et sa réinitialisation ; « Limite hebdomadaire » prend la valeur la plus récente entre la ligne d'état et le relevé du compte.

## 0.3.2 — 2026-12-16
- Chaque alerte générale nomme les sessions en cause : « Coût fixe élevé » cite les sessions qui démarrent le plus lourd (avec leur PC et leur taille) et dit si la cause est commune à toutes les sessions ou propre à certains projets ; « Semaine au-dessus du rythme », « Limite hebdomadaire » et « Plafond de crédits » citent les trois sessions qui pèsent le plus cette semaine.
- Nouvelle recommandation par session « Démarrage lourd » (au-delà de 80 k tokens avant le premier message).

## 0.3.1 — 2026-12-16
- Mises à jour automatiques : quand l'artefact est mis à jour, l'application ouverte sur chaque PC se recharge d'elle-même (jamais pendant une collecte), puis propose de réautoriser l'accès complet en un clic. Si la nouvelle version ne se charge pas, elle explique comment fermer complètement l'application.
- La version courante est inscrite dans la base (`app/version`) à chaque installation ou mise à jour.

## 0.3.0 — 2026-12-16
- « Actualiser » fonctionne partout, téléphone compris : il dépose une demande dans la base (`demandes/collecte`) ; l'application ouverte sur chaque PC en est prévenue en quelques secondes et collecte.
- Suivi en direct de la demande, PC par PC : en cours, à jour, accès à réautoriser, application fermée ou à mettre à jour.
- Chaque application signale sa présence toutes les 5 minutes ; la Santé de la collecte indique si l'application est ouverte.
- Filet de sécurité : l'application relit la demande chaque minute si la notification de la base est retardée.

## 0.2.1 — 2026-12-16
- Mise à jour simplifiée : l'application installée signale une nouvelle version (vérification quotidienne de `dist/version.json` sur GitHub) et propose de copier la commande de mise à jour ; bouton aussi dans Réglages.
- `INSTALL.md` : réglage de la langue au moment de l'installation.
- « Actualiser » plus explicite : dans Claude, un message indique la dernière collecte de chaque PC et propose d'ouvrir l'application ; dans l'application, la collecte en cours et sa fin sont signalées.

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
