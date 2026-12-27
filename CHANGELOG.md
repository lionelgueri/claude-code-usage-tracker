# Changelog


## 0.6.1 — 2026-12-27
- Correctif : les modèles sortis après la version de ccusage (Opus 5.6, Sonnet 5.6) étaient comptés à 0 $. Le collecteur télécharge maintenant la grille de prix publique à jour à chaque collecte, et garde la grille intégrée en secours.
- Si un modèle reste sans prix, la santé de la collecte le signale en jaune, avec son nom.
- ccusage 20.1.4.

## 0.6.0 — 2026-12-17
- Réglages de Claude Code modifiables depuis n'importe quelle vue (Claude, navigateur, téléphone) : « Envoyer à <PC> » dépose une demande dans la base (`demandes/reglages_<PC>`), l'application ouverte sur ce PC l'applique en quelques secondes avec sa copie de sauvegarde, et le résultat s'affiche (appliqué, en attente, échec). L'application n'accepte que les réglages de la liste, avec des valeurs contrôlées. L'annulation fonctionne de la même façon.
- Valeurs actuelles lisibles (activé, désactivé, en attente, 1 heure) et cases bien alignées dans le formulaire.
- README : captures des alertes, du tableau des sessions et des réglages de Claude Code (données fictives).
- Réglages : une aide repliée explique le rôle de l'application installée et comment l'épingler, la mettre sur le bureau ou la lancer au démarrage de Windows.

## 0.5.4 — 2026-12-17
- Bouton « – » retiré : sous Windows, il faisait la même chose que le bouton Réduire de la fenêtre.
- Réglages de Claude Code : hors de l'application installée (Claude, navigateur, téléphone), un encadré explique que la modification se fait dans l'application du PC, avec un bouton pour l'ouvrir. Dans l'application, le PC courant est reconnu même avant sa première collecte de la nouvelle version.

## 0.5.3 — 2026-12-17
- Réglages de Claude Code, sur le PC où l'on se trouve : une case à cocher par réglage, les valeurs chiffrées modifiables (préremplies avec la recommandation ou la valeur actuelle), la valeur actuelle affichée, et un aperçu de ce qui sera écrit ou retiré dans `settings.json`, avec le chemin du fichier et le moment où cela prend effet. Décocher un réglage déjà en place le retire.

## 0.5.2 — 2026-12-17
- Bouton « – » dans l'application installée : la fenêtre se réduit près de l'horloge (zone de notification) et l'application continue de collecter. L'icône près de l'horloge, menu « Afficher », la fait réapparaître.

## 0.5.1 — 2026-12-17
- Réglages : une phrase en tête précise que les réglages du tableau de bord (affichage, collecte, seuils) ne changent rien à Claude ; seule la rubrique « Réglages de Claude Code » modifie Claude Code, et seulement sur clic. Les seuils avancés disent qu'ils ne décident que de l'affichage des alertes.

## 0.5.0 — 2026-12-17
- Réglages de Claude Code : pour chaque PC, une liste des réglages qui réduisent la consommation (taille des conversations, rien pendant l'absence, pas de relance par une autre session, limite des sorties d'outils et de commandes, cache d'une heure si l'on consomme des crédits), expliqués simplement. Un bouton les applique sur le PC où l'on se trouve, avec une copie de sauvegarde et un bouton d'annulation. Version de Claude Code vérifiée, plugins actifs comptés.
- Nouvelle recommandation « Changements de modèle » : chaque changement en cours de session fait tout recalculer ; le mode opusplan est signalé.
- Messages des recommandations simplifiés (pauses, contexte lourd), avec la commande à taper.
- Méthodologie : nouvelle section « Bonnes pratiques ».
- Le collecteur lit la version de Claude Code dans les journaux et, dans `~/.claude/settings.json`, uniquement les clés de la liste (jamais le reste du fichier).

## 0.4.3 — 2026-12-17
- Santé de la collecte : le retard se compte en heures de collecte (7 h à 22 h par défaut). Un PC qui n'a plus collecté depuis la veille reste orange la nuit et au petit matin, au lieu de repasser au vert hors des heures de collecte.
- Compte : chaque valeur (limite, crédits, plafond) vient du relevé le plus récent qui la contient ; un relevé partiel n'efface plus les crédits.
- Réglages : « Enregistrer » ne crée un relevé manuel que si la saisie manuelle est ouverte.

## 0.4.2 — 2026-12-16
- Limite hebdomadaire et crédits deviennent facultatifs : sans relevé, les cartes affichent « Non suivi » et un lien vers la page Utilisation, sans réclamer de saisie.
- Réglages, rubrique « Options » : saisie manuelle repliée, et relevé automatique (avancé) expliqué, avec le texte de la tâche planifiée à copier. Rien n'est créé sans que l'utilisateur le décide.

## 0.4.1 — 2026-12-16
- Test abandonné : lire les limites par la ligne d'état de Claude Code (0.4.0). L'onglet Code de Claude Desktop n'exécute pas la ligne d'état, les limites ne remontaient donc pas. Si le test avait été activé, l'application remet les réglages de Claude Code comme avant et met le dossier `~/.claude/suivi-conso` à la Corbeille.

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
