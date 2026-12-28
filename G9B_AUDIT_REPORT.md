# G9B — Rapport d’audit initial

## Périmètre et état Git

- Dépôt : `/home/janus03/frontend` (`Propylee/frontend`).
- Branche : `frontend-vps-g9`.
- Commit de départ : `ce57cc8f3f4d60d4f5fc726f75ad18ab701fc0ad`.
- Arbre de travail initial : propre.
- Aucun dépôt ni service autre que le frontend n’a été modifié ou contacté.
- Le fichier `.env.local` n’a pas été lu : seuls les noms de ses variables ont été relevés. Ses valeurs restent locales et ne sont pas incluses dans ce rapport.

## Architecture observée

- Next.js 14 App Router, React 18 et TypeScript strict.
- Interface d’accueil, dashboard, espace d’outils MCP et explorateur Neo4j.
- NextAuth v4 avec fournisseurs OAuth GitHub et Google, session JWT.
- Routes API locales : NextAuth, proxy backend, proxy MCP et route de test graphique.
- Les données du dashboard sont obtenues par `GET /health`; l’explorateur envoie une requête Cypher à `/graph/query`.
- L’espace MCP liste les outils et permet de les appeler. Il affichait aussi deux outils de remplacement codés en dur et ne lançait pas l’initialisation MCP avant la liste; leur disponibilité réelle n’était donc pas établie. L’interface de logs utilisait un WebSocket non validé pour Server2.
- Le code utilise les URL d’environnement pour le backend et MCP, mais la configuration était partiellement publique côté navigateur.

## Dépendances et héritage d’hébergement

- `package.json` et `package-lock.json` concordent sur Next.js, React, NextAuth, l’interface et `react-force-graph`.
- Aucune dépendance fonctionnelle Railway, Vercel ou Stripe n’est déclarée dans les dépendances racine du lockfile.
- Aucun paquet Stripe ou Railway n’est verrouillé. La présence de composants Vercel transitifs sous Next.js ne constitue pas une intégration Vercel du projet.
- Le code interne de NextAuth embarque un fallback optionnel vers `VERCEL_URL` lorsque `NEXTAUTH_URL` est absent; ce fallback de bibliothèque ne constitue pas une configuration du frontend. Le déploiement doit toujours définir explicitement `NEXTAUTH_URL`.
- Les références fonctionnelles à Railway étaient des noms de variables, un libellé de dashboard et du texte d’accueil. `.env.example` exposait aussi les URL HTTP MCP au navigateur.
- Le README et des notes historiques décrivent encore les anciens hébergeurs.
- Les scripts disponibles sont `dev`, `build`, `start`, `lint` et `typecheck`; aucun script de test applicatif n’est défini.

## Audit des échanges MCP

Les trois commits historiques locaux de `main` examinés sont `6f010ae`, `51d33f3` et `c63919f`. Le client du commit `6f010ae` (ainsi que celui de `51d33f3`) emploie HTTP POST et les formes suivantes :

- `{"method":"initialize"}`
- `{"method":"tools/list"}`
- `{"method":"tools/call","params":{"name":"…","arguments":{…}}}`

Le commit `c63919f` utilise, lui, les routes REST `/tools` et `/tools/call`; le client de la branche auditée en a repris ce schéma. Ce schéma ne satisfait pas le protocole Server2 indiqué dans la demande. Les clients historiques n’ajoutent ni enveloppe `jsonrpc` ni identifiant de requête et n’imposent pas de WebSocket.

Ces constats établissent la compatibilité des formes de requêtes avec les références historiques demandées, pas une connexion fonctionnelle au VPS. Aucune connexion Server2 n’a été tentée.

## Fonctionnement réel observé et limites de preuve

- Le code contient un appel de statut backend et des appels d’outils MCP, mais aucun test réseau n’établit que les services distants ou les chemins configurés sont disponibles.
- `/health` et `/graph/query` sont utilisés par le frontend existant. `/tenants` est dans le périmètre à préserver, sans appel effectif détecté dans le frontend actuel.
- L’authentification est configurée pour OAuth GitHub/Google, mais aucun filtrage d’identité n’était présent.
- Le dashboard récupérait une session sans refuser l’accès anonyme. Les pages Agent/Graph n’avaient pas de garde d’accès.
- Les routes backend et MCP n’exigeaient pas de session. Le proxy backend acceptait un chemin fourni par l’appelant et transmettait la clé serveur, créant un proxy ouvert et un risque de SSRF.
- `/api/test-graph` envoyait directement une clé codée en dur et dépendait d’une variable `NEXT_PUBLIC_API_URL`; ce chemin n’est pas sûr pour un déploiement.
- L’API MCP transmettait un chemin de requête libre et permettait plusieurs méthodes HTTP.
- `/auth/callback` acceptait une destination `callbackUrl` externe, créant un open redirect.
- Le dashboard convertissait un échec du backend en état « offline », ce qui est utile pour l’affichage, mais aucune disponibilité réelle ne peut être présumée à partir du code.

## Risques à traiter dans le sprint

1. Retirer les URL internes du bundle navigateur et imposer des proxys serveur.
2. Restreindre les routes et méthodes du proxy backend, garder `x-api-key` côté serveur et protéger les appels par session authentifiée.
3. Restreindre le proxy MCP à la cible configurée, à la méthode MCP et aux utilisateurs authentifiés.
4. Ajouter une autorisation explicite des identités OAuth pour éviter que tout compte GitHub/Google puisse accéder à l’interface privée.
5. Supprimer la clé et la route de test obsolètes, et utiliser le proxy backend protégé pour l’explorateur.
6. Documenter les contrôles restant nécessaires sur le VPS : variables, OAuth, filtrage réseau et validation réelle des endpoints.
