# Déploiement privé du frontend Propylee sur Hetzner

## Architecture cible

- Conteneur Next.js distinct de Server2, construit depuis le Dockerfile de ce dépôt et exécuté en utilisateur non-root.
- Le conteneur écoute sur son port 3000. Le compose dédié publie ce port uniquement sur `127.0.0.1:3100`; il ne crée ni port public, ni DNS, ni règle firewall.
- L’application utilise NextAuth, le backend et le MCP exclusivement par configuration serveur. Le frontend ne publie ni les URL internes ni la clé API.
- Le compose crée son propre réseau. L’opérateur doit fournir une connectivité privée depuis ce conteneur vers le backend et MCP, sans modifier la stack Server2 dans le cadre de ce sprint.
- Un éventuel reverse proxy privé/VPN doit rester limité à l’accès autorisé. Sa configuration n’est pas incluse et aucun réglage Nginx n’a été effectué.

## Variables d’environnement

Fournir les noms suivants à l’exécution, sans les placer dans Git :

- `NEXTAUTH_URL`
- `NEXTAUTH_SECRET`
- `AUTH_ALLOWED_EMAILS`
- `GITHUB_ID` et `GITHUB_SECRET` (si GitHub OAuth est activé)
- `GOOGLE_CLIENT_ID` et `GOOGLE_CLIENT_SECRET` (si Google OAuth est activé)
- `PROPYLEE_BACKEND_URL`
- `PROPYLEE_API_KEY`
- `MCP_HTTP_URL`

`AUTH_ALLOWED_EMAILS` doit contenir les adresses exactes autorisées, séparées par des virgules; sans liste, toute connexion est refusée. Configurer au moins un fournisseur OAuth complet. Son URL callback doit correspondre à `NEXTAUTH_URL` et être accessible au navigateur autorisé pendant le parcours OAuth. Aucune valeur n’est fournie ou générée par ce sprint.

`PROPYLEE_BACKEND_URL` et `MCP_HTTP_URL` doivent être des URL atteignables depuis le conteneur par réseau privé. Le dashboard contrôle la disponibilité Backend avec `GET /tenants` et l’API key : seul HTTP 200 indique que REST est en ligne. Il ne lit pas la structure de réponse de cet endpoint et ne prétend pas obtenir une version Backend. HTTP 401/403 indique un problème d’autorisation, HTTP 404 un endpoint indisponible et une erreur réseau un service inaccessible. Les autres routes Backend utilisées sont `/health` et `/graph/query`. `PROPYLEE_API_KEY` est transmis par le serveur uniquement au Backend.

Créer le fichier `.env.production` sur l’hôte à partir de `.env.example`, puis le renseigner hors du dépôt. Le fichier est exclu de l’image Docker et ignoré par Git. Ne pas copier de secrets dans les commandes, les journaux ou les rapports.

## Construction et démarrage (à exécuter ultérieurement par l’opérateur)

Depuis une copie contrôlée de `frontend-vps-g9`, avec Docker Compose installé et le fichier de configuration serveur déjà préparé :

```bash
docker compose -f docker-compose.frontend.yml build
docker compose -f docker-compose.frontend.yml up -d
docker compose -f docker-compose.frontend.yml ps
```

Ces commandes ne sont pas exécutées dans ce sprint. Le fichier Compose est autonome et ne référence ni ne reconstruit Server2.

## Validation privée après déploiement

1. Vérifier que le service écoute uniquement sur l’adresse loopback hôte `127.0.0.1:3100` et qu’aucun port n’est publié sur `0.0.0.0`.
2. Vérifier l’accueil, puis confirmer qu’un navigateur sans session autorisée est redirigé depuis `/dashboard`, `/agent` et `/graph`.
3. Vérifier qu’un appel anonyme à `/api/backend` et `/api/mcp` reçoit `401`, sans requête upstream.
4. Avec un compte OAuth explicitement autorisé, vérifier la session, le callback OAuth et l’accès au dashboard.
5. Valider séparément `GET /tenants` pour le diagnostic dashboard, `GET /health` si nécessaire, `POST /graph/query`, puis `initialize`, `tools/list` et un `tools/call` MCP. Confirmer les réponses et le contexte tenant avec les propriétaires du Backend/MCP.
6. Contrôler les logs et les ressources servies au navigateur pour s’assurer qu’aucune clé API ou URL interne n’est divulguée.
7. Vérifier hors conteneur les règles firewall et l’exposition du reverse proxy/VPN. Cette configuration et les tests d’accès réseau restent à la charge de l’opérateur.

La requête graphique libre et les outils MCP peuvent avoir des effets ou des permissions dépendant du Backend/MCP. Le filtrage d’e-mails protège l’accès au frontend, mais ne remplace pas l’autorisation par tenant dans ces services.

## Limites de validation

Aucune connexion réelle au VPS, au Backend, au MCP ou à un fournisseur OAuth n’a été effectuée. La connectivité privée entre stacks, les callbacks OAuth, les routes upstream, l’isolation tenant et l’absence d’exposition réseau doivent rester des contrôles de déploiement obligatoires.
