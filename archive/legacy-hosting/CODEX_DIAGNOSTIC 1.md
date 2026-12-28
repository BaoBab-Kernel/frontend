# Diagnostic primaire — frontend Propylee sur Vercel

Tu dois effectuer un **diagnostic primaire uniquement** du problème rencontré par le frontend Propylee déployé sur Vercel.

## 1. Repository

Le repository GitHub du frontend est :

https://github.com/BaoBab-Kernel/frontend

Tu peux inspecter le repository et l'ensemble de son code.

## 2. Architecture du projet

L'architecture actuelle est :

Utilisateur
→ Frontend Next.js
→ Vercel
→ Backend/API
→ Railway
→ MCP / Neo4j / autres services

La communication frontend → backend se fait en HTTPS.

Le frontend utilise également NextAuth pour l'authentification OAuth.

## 3. Environnement technique

Le frontend utilise :

* Next.js 14.2.35
* React 18.3.1
* NextAuth 4.24.11
* Node.js 20.20.2 en local
* npm 11.18.0 en local
* TypeScript 5.7.2

Le projet est en `"type": "module"`.

Le script de build est :

`next build`

## 4. Situation importante à prendre en compte

Le build de production fonctionne correctement en local.

La commande :

`npm run build`

produit :

* Linting OK
* Type checking OK
* Collecte des pages OK
* Génération des pages statiques OK
* Build terminé sans erreur

Les routes générées comprennent notamment :

* `/`
* `/agent`
* `/api/auth/[...nextauth]`
* `/api/backend`
* `/api/mcp`
* `/auth/login`
* `/dashboard`

**Conclusion à vérifier : le problème ne semble a priori pas être une erreur de compilation Next.js.**

## 5. Erreur observée sur Vercel

Le log Vercel du 18 août 2026 contient :

`[next-auth][error][OAUTH_CALLBACK_ERROR]`

puis :

`OAuthCallbackError: no access token provided`

avec :

`providerId: 'github'`

et :

`message: 'no access token provided'`

L'erreur intervient dans le traitement du callback OAuth GitHub de NextAuth.

Il faut donc examiner en priorité :

1. la configuration NextAuth ;
2. le provider GitHub ;
3. les variables d'environnement disponibles sur Vercel ;
4. la différence entre `.env.local` et les variables Vercel ;
5. les URLs OAuth ;
6. les callbacks NextAuth ;
7. la compatibilité entre la configuration actuelle et NextAuth 4.24.11 ;
8. le chemin `/api/auth/[...nextauth]`.

## 6. Variables actuellement connues

Le fichier `.env.local` local contient notamment :

`NEXTAUTH_URL=https://frontend-propylee.vercel.app`

`NEXTAUTH_SECRET=xxx`

`GITHUB_ID=...`

`GITHUB_SECRET=xxx`

`GOOGLE_CLIENT_ID=...`

`GOOGLE_CLIENT_SECRET=xxx`

`NEXT_PUBLIC_RAILWAY_BACKEND_URL=https://propylee-backend-developpement.up.railway.app`

`RAILWAY_BACKEND_URL=https://propylee-backend-developpement.up.railway.app`

`NEXT_PUBLIC_MCP_HTTP_URL=https://demo-mcp-server.up.railway.app`

`NEXT_PUBLIC_MCP_WS_URL=wss://demo-mcp-server.up.railway.app`

`MCP_HTTP_URL=https://demo-mcp-server.up.railway.app`

`NODE_ENV=development`

**Attention : les valeurs secrètes ne doivent jamais être affichées, copiées dans les logs ou proposées dans une correction.**

## 7. Ce que je veux que tu vérifies

Effectue le diagnostic dans cet ordre.

### A. NextAuth

Inspecte le code du repository pour identifier :

* où NextAuth est configuré ;
* comment le provider GitHub est déclaré ;
* comment le provider Google est déclaré ;
* quelles variables d'environnement sont effectivement utilisées ;
* les callbacks `jwt`, `session`, `signIn`, `redirect`, etc. ;
* la gestion du callback OAuth ;
* les éventuelles transformations ou validations du token ;
* toute logique personnalisée susceptible de supprimer ou modifier l'access token.

Détermine pourquoi NextAuth peut arriver au callback GitHub avec :

`no access token provided`

### B. Variables d'environnement

Vérifie dans le code quelles variables sont réellement attendues.

Compare ensuite ces attentes avec les variables fournies dans `.env.local`.

Identifie notamment :

* variables obligatoires ;
* variables uniquement côté serveur ;
* variables `NEXT_PUBLIC_*` ;
* variables nécessaires au runtime Vercel ;
* éventuelles incohérences de nommage ;
* variables présentes localement mais probablement absentes de Vercel.

**Ne demande jamais à l'utilisateur de révéler une valeur secrète.**

### C. Configuration GitHub OAuth

Inspecte la configuration du provider GitHub et détermine quelles URLs doivent être configurées côté GitHub OAuth.

Vérifie notamment la cohérence entre :

`NEXTAUTH_URL=https://frontend-propylee.vercel.app`

et le callback NextAuth correspondant.

Ne suppose pas que la configuration GitHub est correcte : vérifie-la à partir du code.

### D. Vercel

Détermine quelles variables doivent obligatoirement être présentes dans :

* Production
* Preview

et lesquelles peuvent rester uniquement en développement.

Signale toute différence potentiellement problématique entre `.env.local` et Vercel.

### E. Backend

Ne pars pas du principe que Railway est responsable de l'erreur.

Détermine d'abord si l'erreur OAuth intervient **avant toute communication avec le backend**.

Si c'est le cas, indique clairement que le backend Railway n'est probablement pas la cause primaire de cette erreur.

### F. Build / runtime

Puisque `npm run build` fonctionne localement, vérifie néanmoins :

* `next.config.js`
* `package.json`
* `tsconfig.json`
* éventuelles différences Node/npm entre local et Vercel ;
* configuration Vercel ;
* éventuelles dépendances ou comportements spécifiques au runtime Vercel.

## 8. Règle importante

**Ne modifie aucun fichier pour le moment.**

Je veux d'abord un diagnostic.

Ne fais pas de refactoring.
Ne mets pas à jour Next.js ou NextAuth.
Ne change pas les versions des dépendances.
Ne change pas les variables d'environnement.
Ne change pas la configuration GitHub.

Si tu identifies plusieurs causes possibles, classe-les par probabilité.

## 9. Format attendu du diagnostic

Retourne exactement les sections suivantes :

### 1. Symptôme observé

Explique précisément ce que signifie :

`OAuthCallbackError: no access token provided`

### 2. Ce qui fonctionne

Liste ce qui est déjà validé, notamment le build local.

### 3. Cause primaire la plus probable

Donne une hypothèse principale et explique-la techniquement.

### 4. Causes secondaires possibles

Classe les autres hypothèses par ordre de probabilité.

### 5. Vérifications à effectuer

Donne uniquement les vérifications nécessaires pour confirmer ou infirmer les hypothèses.

Pour chaque vérification, indique :

* où la faire ;
* ce qu'il faut regarder ;
* ce que le résultat signifierait.

### 6. Variables Vercel nécessaires

Donne la liste des **noms** des variables qui doivent être présentes sur Vercel, sans jamais afficher leurs valeurs.

Indique pour chacune si elle est :

* serveur uniquement ;
* client (`NEXT_PUBLIC_*`) ;
* Production ;
* Preview ;
* optionnelle.

### 7. Configuration GitHub OAuth attendue

Indique les paramètres OAuth qui doivent être vérifiés côté GitHub.

### 8. Plan de correction

Propose ensuite un plan de correction minimal, **sans l'appliquer**.

L'objectif est de corriger la cause réelle avec le minimum de modifications.

### 9. Niveau de confiance

Pour chaque hypothèse, donne un niveau :

* élevé ;
* moyen ;
* faible.

## 10. Contraintes de sécurité

Ne révèle jamais :

* `GITHUB_SECRET`
* `GOOGLE_CLIENT_SECRET`
* `NEXTAUTH_SECRET`
* tokens OAuth
* clés API
* credentials Railway
* credentials Vercel

Tu peux afficher les noms des variables, mais jamais leurs valeurs.

**Ne considère pas le problème comme résolu tant que la cause de `no access token provided` n'est pas identifiée.**

Commence par inspecter le repository et produire le diagnostic primaire. Ne fais aucune modification de code pour cette première étape.
