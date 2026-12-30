# Propylee Frontend

Frontend Next.js 14 App Router pour Propylee.

## Stack

- Next.js 14 + TypeScript strict
- TailwindCSS + shadcn/ui local components
- next-themes en theme sombre force
- NextAuth OAuth GitHub et/ou Google, limité aux adresses de `AUTH_ALLOWED_EMAILS`
- Proxy serveur REST vers le backend Propylee
- Proxy serveur HTTP vers le MCP Server2

## Scripts

```bash
npm install
npm run dev
npm run typecheck
npm run build
```

## Configuration serveur

Copier `.env.example` vers un fichier d’environnement local non versionné et renseigner les valeurs dans l’environnement d’exécution. Aucune URL interne ni clé ne doit utiliser un préfixe `NEXT_PUBLIC_`.

```bash
NEXTAUTH_URL=
NEXTAUTH_SECRET=
AUTH_ALLOWED_EMAILS=
GITHUB_ID=
GITHUB_SECRET=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
PROPYLEE_BACKEND_URL=
PROPYLEE_API_KEY=
MCP_HTTP_URL=
```

`AUTH_ALLOWED_EMAILS` est une liste d’adresses e-mail OAuth autorisées, séparées par des virgules. Sans liste, toute connexion OAuth est refusée. Configurer au moins un fournisseur complet (GitHub ou Google), son callback OAuth vers `/api/auth/callback/github` ou `/api/auth/callback/google`, `NEXTAUTH_URL` et `NEXTAUTH_SECRET`.

Le proxy Backend ne permet que `GET /health`, `GET /tenants` et `POST /graph/query`; il transmet `PROPYLEE_API_KEY` uniquement côté serveur. Le dashboard vérifie la disponibilité REST par un `GET /tenants` authentifié : il affiche `online` uniquement pour HTTP 200, sans interpréter le corps de la réponse comme un état de santé ni déduire une version Backend. Il distingue les réponses 401/403 (autorisation), 404 (endpoint indisponible) et les erreurs réseau (service inaccessible). Le proxy MCP n’accepte que `initialize`, `tools/list` et `tools/call`. Les pages opérationnelles et les deux proxys API nécessitent une session authentifiée.

La connexion effective au backend et au MCP, le callback OAuth, l’isolation des tenants et les règles réseau doivent être validés dans l’environnement de déploiement.

Voir [FRONTEND_VPS_DEPLOYMENT.md](./FRONTEND_VPS_DEPLOYMENT.md) pour le conteneur et le démarrage privé.
