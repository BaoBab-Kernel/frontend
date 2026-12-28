# G9B — Rapport de tests et validations

## Contrôles réussis

- `npm --prefix /home/janus03/frontend run typecheck` — réussi.
- `npm --prefix /home/janus03/frontend run build` — réussi; build Next.js 14 standalone, vérification de types intégrée et génération des pages achevées.
- Smoke test HTTP local sur le serveur standalone, limité à `127.0.0.1:3101` et arrêté ensuite :
  - accueil : `200`;
  - `/dashboard`, `/agent`, `/graph` sans session : `307` vers la connexion;
  - `/api/backend` et POST `/api/mcp` sans session : `401`.
  - destination externe vers `/auth/callback` ramenée à `/dashboard`; redirection interne `/graph?view=1` conservée.
- Ces smoke tests ont utilisé l’environnement local déjà présent sans afficher ni recopier ses valeurs. Aucun appel n’a été adressé au VPS, au Backend, au MCP ou à un fournisseur OAuth.
- `git diff --check` — réussi.
- Recherche ciblée dans le code fonctionnel, les dépendances et les ressources statiques : aucun appel Railway/Stripe, ancien endpoint REST MCP, clé de test codée en dur ou variable `NEXT_PUBLIC_*` de connexion détecté. L’unique occurrence source de `NEXT_PUBLIC_` est l’avertissement de configuration du README.
- `package.json` et `package-lock.json` ne contiennent aucun paquet Railway, Stripe ou Vercel. Le code distribué de NextAuth garde un fallback optionnel à `VERCEL_URL`; `NEXTAUTH_URL` est requis et documenté, de sorte que l’application n’en dépend pas.
- Le YAML de `docker-compose.frontend.yml` a été analysé avec le parseur YAML déjà disponible.

## Contrôles non exécutables ou restant en attente

- `npm run lint` — non exécuté : aucun fichier de configuration ESLint n’est présent et `next lint` demande une sélection interactive. Aucun fichier de configuration n’a été ajouté pour masquer cette limite.
- Tests applicatifs — aucun script ou jeu de tests n’est configuré dans le projet.
- Build de l’image Docker et validation Compose par Docker — non exécutés : la commande Docker n’est pas disponible dans cet environnement WSL.
- Connexion réelle et authentification OAuth — en attente de configuration fournisseur/allowlist et d’un environnement accessible.
- Protocole MCP, appels d’outils, routes Backend, clé API, tenant et graphe Neo4j — en attente de test avec les services accessibles; la comparaison MCP est documentaire/historique, pas une validation réseau.
- Règles firewall, exposition réseau et reverse proxy privé — en attente de vérification par l’opérateur sur Hetzner.

## Note de configuration standalone

Un premier démarrage standalone sans environnement runtime a renvoyé `500` sur les proxys parce que `NEXTAUTH_SECRET` n’était pas fourni au processus. Une fois l’environnement local déjà configuré chargé, le smoke test a obtenu les réponses attendues ci-dessus. En production, Compose doit fournir `NEXTAUTH_SECRET` et toutes les variables documentées; ne pas lancer le service sans cette configuration.
