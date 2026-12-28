# G9B — Rapport des modifications

## Changements fonctionnels et sécurité

- `lib/mcp-client.ts`, `app/api/mcp/route.ts`, `components/agent-workspace.tsx` : remplacent les routes REST `/tools` et `/tools/call` par des requêtes HTTP POST `{method:"initialize"}`, `{method:"tools/list"}` et `{method:"tools/call",params:{name,arguments}}`, en accord avec les trois versions historiques vérifiées sur `main`. Le client passe exclusivement par le proxy local, initialise avant de lister et n’affiche plus de faux outils de remplacement. Le WebSocket optionnel a été retiré; aucun transport WS n’est imposé.
- `app/api/backend/route.ts`, `lib/api-client.ts` : remplacent les références Railway par `PROPYLEE_BACKEND_URL`; limitent le proxy à `GET /health`, `GET /tenants` et `POST /graph/query`; transmettent `x-api-key` seulement côté serveur; refusent les chemins/méthodes hors liste et masquent les détails d’erreurs upstream.
- `lib/auth.ts`, `lib/access.ts`, `middleware.ts`, `app/dashboard/page.tsx`, `app/api/backend/route.ts`, `app/api/mcp/route.ts` : ajoutent une liste d’autorisation `AUTH_ALLOWED_EMAILS` fail-closed, déterminent les fournisseurs OAuth selon la présence de leurs deux identifiants, et protègent pages et proxys par session et adresse autorisée.
- `app/auth/login/page.tsx` : n’affiche que les fournisseurs réellement configurés.
- `app/auth/callback/route.ts` : empêche les redirections OAuth vers une origine externe.
- `app/graph/page.tsx`, `components/graph-explorer.tsx`, suppression de `app/api/test-graph/route.ts` : font passer les requêtes graphiques par le proxy protégé et suppriment la clé codée en dur ainsi que l’URL publique de test.
- `app/page.tsx`, `app/dashboard/page.tsx`, `components/agent-workspace.tsx` : mettent à jour les libellés, retirent l’affichage Railway/WebSocket et conservent le dashboard, les appels d’outils et l’explorateur.
- `.env.example`, `README.md` : documentent uniquement les variables serveur nécessaires et les règles de configuration OAuth.

## Préparation de déploiement et archives

- `next.config.js` active la sortie standalone et supprime l’origine de Server Actions limitée à localhost (aucune Server Action n’est utilisée par l’application). `package.json` démarre le serveur standalone; `components/app-shell.tsx` traite une route nullable.
- `.gitignore` exclut `.env.production` et retire l’ancienne règle `vercel.json`. `next-env.d.ts` a reçu la référence de compatibilité Next générée par le build.
- `Dockerfile`, `.dockerignore`, `docker-compose.frontend.yml` : ajoutent un conteneur Next.js non-root, une image multi-stage et une publication loopback uniquement (`127.0.0.1:3100`).
- `FRONTEND_VPS_DEPLOYMENT.md` décrit les prérequis, variables sans valeurs, démarrage ultérieur et contrôles privés.
- `CODEX_DIAGNOSTIC.md`, `CODEX_DIAGNOSTIC 1.md`, `infos-pour-codex.txt`, `next_bug_vercel.txt` ont été déplacés sans modification dans `archive/legacy-hosting/`.
- `G9B_AUDIT_REPORT.md` consigne l’état observé avant correction. `G9B_TEST_REPORT.md` consigne les validations réalisées et leurs limites.

## Dépendances

Aucun paquet Railway, Vercel ou Stripe n’était déclaré en dépendance fonctionnelle; aucune dépendance package n’a été ajoutée. Les éventuels modules de plateforme transitifs livrés avec Next.js ne sont pas des intégrations applicatives du frontend.

## Risques et limites restants

- L’isolation tenant, les permissions Cypher et les effets des outils MCP dépendent du Backend/MCP et ne peuvent pas être garanties par le frontend.
- La connectivité inter-conteneurs, l’authentification OAuth réelle et la joignabilité des endpoints doivent être vérifiées sur le VPS.
- Les noms `/health`, `/tenants` et `/graph/query` proviennent du périmètre et des usages frontend existants; leur disponibilité réelle n’a pas été testée.
- Aucun déploiement, push, commit, accès VPS ou changement d’un autre dépôt n’a été effectué.

## Inventaire des fichiers

- Modifiés : `.env.example`, `.gitignore`, `README.md`, `package.json`, `next.config.js`, `next-env.d.ts`, `app/page.tsx`, `app/dashboard/page.tsx`, `app/agent/page.tsx`, `app/graph/page.tsx`, `app/auth/login/page.tsx`, `app/auth/callback/route.ts`, `app/api/backend/route.ts`, `app/api/mcp/route.ts`, `components/app-shell.tsx`, `components/agent-workspace.tsx`, `lib/api-client.ts`, `lib/auth.ts`, `lib/mcp-client.ts`.
- Ajoutés : `.dockerignore`, `Dockerfile`, `docker-compose.frontend.yml`, `middleware.ts`, `components/graph-explorer.tsx`, `lib/access.ts`, `G9B_AUDIT_REPORT.md`, `G9B_CHANGES_REPORT.md`, `G9B_TEST_REPORT.md`, `FRONTEND_VPS_DEPLOYMENT.md`.
- Déplacés vers `archive/legacy-hosting/` : `CODEX_DIAGNOSTIC.md`, `CODEX_DIAGNOSTIC 1.md`, `infos-pour-codex.txt`, `next_bug_vercel.txt`.
- Supprimé : `app/api/test-graph/route.ts`, route obsolète contenant une clé codée en dur.
