# Sécurité et confidentialité

- L'application installée demande l'**accès complet** de Claude Desktop pour lire `~/.claude/projects` et lancer `npx ccusage@20.1.3`. Elle ne supprime ni ne modifie aucun fichier ; elle écrit seulement son collecteur dans le dossier temporaire du système avant de l'exécuter.
- Seuls des compteurs, des titres de session et des noms de section ou de dossier sont enregistrés dans la base de l'artefact, privée et rattachée au compte Claude de la personne.
- Ne rends jamais ton artefact public : sur un artefact public, toute personne connectée qui a le lien peut lire sa base.
- Aucune interface non documentée de claude.ai n'est appelée, et aucun jeton ni cookie n'est lu.

Pour signaler un problème de sécurité, ouvre une issue sans détail exploitable et demande un canal privé.
