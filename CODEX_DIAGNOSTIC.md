# Correction contrôlée — nouveau bug Vercel

Le problème précédent concernant l'authentification GitHub a été identifié et corrigé.

Un nouveau problème apparaît maintenant sur Vercel.

## 1. Fichiers de référence obligatoires

Avant toute intervention :

1. Lis `CODEX_DIAGNOSTIC.md`.
2. Lis `infos-pour-codex.txt`.
3. Lis `next_bug_vercel.txt`.

Ces trois fichiers constituent le contexte de référence pour cette intervention.

Respecte les principes de sécurité et de prudence définis dans `CODEX_DIAGNOSTIC.md`.

## 2. Nouveau problème

Le nouveau log contient notamment :

```text
(node:4) [DEP0169] DeprecationWarning: `url.parse()` behavior is not standardized and prone to errors that have security implications. Use the WHATWG URL API instead. CVEs are not issued for `url.parse()` vulnerabilities.

(Use `node --trace-deprecation ...` to show where the warning was created)
```

Le fichier `next_bug_vercel.txt` contient le log complet.

## 3. Objectif

Je veux que tu identifies la cause exacte de ce warning et que tu corriges le problème **avec le minimum de modifications nécessaires**.

Ne pars pas du principe que `url.parse()` est utilisé directement par notre code.

Détermine d'abord si l'appel provient :

* du code applicatif ;
* de Next.js ;
* de NextAuth ;
* de `@auth/core` ;
* d'une autre dépendance directe ;
* d'une dépendance transitive ;
* ou du runtime Node/Vercel.

## 4. Diagnostic avant modification

Avant de modifier quoi que ce soit :

### A. Analyse du log

Analyse intégralement `next_bug_vercel.txt`.

Identifie :

* à quel moment le warning apparaît ;
* s'il est accompagné d'une erreur fonctionnelle ;
* si le processus continue normalement ;
* s'il s'agit uniquement d'un warning ou d'une véritable cause de panne.

### B. Localisation de `url.parse()`

Recherche dans le repository et dans les dépendances quelle partie du code utilise :

```text
url.parse()
```

ou une API susceptible de l'appeler indirectement.

Ne modifie pas immédiatement le premier fichier trouvé.

Détermine d'abord si le code concerné appartient à notre application ou à une dépendance.

### C. Stack trace

Si `next_bug_vercel.txt` ne fournit pas suffisamment d'informations pour identifier l'origine, utilise les moyens de diagnostic disponibles pour obtenir une stack trace plus précise, notamment l'équivalent de :

```bash
node --trace-deprecation
```

ou une méthode appropriée au runtime Vercel.

Si une reproduction locale est possible, reproduis le problème localement.

### D. Versions

Vérifie les versions effectivement utilisées de :

* Node.js ;
* Next.js ;
* NextAuth ;
* `@auth/core` ;
* dépendances liées à OAuth ;
* autres dépendances impliquées dans la stack trace.

Compare-les avec le `package-lock.json`.

## 5. Point de vigilance important

Ne fais PAS les choses suivantes sans justification :

* supprimer simplement le warning ;
* désactiver les warnings Node ;
* ajouter `--no-deprecation` ;
* ajouter une variable d'environnement destinée à masquer le problème ;
* modifier massivement les dépendances ;
* mettre à jour Next.js vers une version majeure ;
* mettre à jour NextAuth vers une version majeure ;
* remplacer une librairie uniquement parce qu'elle apparaît dans la stack trace.

Le but est de **corriger la cause**, pas de masquer le symptôme.

## 6. Vérification de l'impact

Détermine si ce warning :

1. est purement informatif et sans impact fonctionnel ;
2. indique une dépendance obsolète mais non bloquante ;
3. provoque réellement le nouveau comportement observé sur Vercel ;
4. révèle un problème de compatibilité entre Node.js, Next.js et une dépendance ;
5. ou accompagne une autre erreur qui constitue en réalité le véritable bug.

Si le warning n'est pas la cause du problème fonctionnel, dis-le clairement avant de modifier le code.

## 7. Correction

Une fois la cause identifiée :

* applique la correction minimale ;
* ne touche pas à l'authentification GitHub qui vient d'être corrigée, sauf si les preuves montrent qu'elle est directement concernée ;
* ne modifie pas les secrets ;
* ne modifie pas les valeurs des variables d'environnement ;
* ne refactore pas le projet sans nécessité.

Si une dépendance doit être mise à jour, explique :

* pourquoi ;
* de quelle version vers quelle version ;
* pourquoi cette modification est nécessaire ;
* quels risques de régression elle introduit.

## 8. Tests obligatoires après correction

Après modification, exécute au minimum :

```bash
npm run build
```

et, si disponibles :

```bash
npm run typecheck
npm run lint
```

Vérifie également que les routes suivantes continuent à fonctionner :

```text
/api/auth/[...nextauth]
/api/backend
/api/mcp
/auth/login
/dashboard
```

Porte une attention particulière à l'authentification GitHub puisqu'elle vient d'être corrigée.

## 9. Vérification spécifique Vercel

Détermine si la correction doit être testée :

* uniquement localement ;
* lors d'un nouveau déploiement Vercel ;
* ou dans les deux environnements.

Si une différence entre Node local et Node Vercel est pertinente, identifie-la précisément.

Ne change pas la version Node de Vercel sans justification technique.

## 10. Règle de modification

Cette fois, contrairement au diagnostic précédent, **tu es autorisé à modifier le code si et seulement si ton analyse démontre que la modification est nécessaire**.

Avant de modifier un fichier, indique brièvement :

* le fichier concerné ;
* le problème identifié ;
* la modification envisagée.

Puis effectue la correction.

Ne fais aucune modification sans lien démontré avec le problème.

## 11. Rapport final

À la fin, retourne un rapport structuré :

### 1. Cause identifiée

Explique précisément l'origine de `DEP0169`.

### 2. Cause fonctionnelle ou simple warning

Indique clairement si ce warning était :

* la cause du bug ;
* un symptôme ;
* ou un warning indépendant.

### 3. Fichiers modifiés

Liste exactement les fichiers modifiés et explique chaque modification.

### 4. Dépendances modifiées

Indique précisément toute dépendance ajoutée, supprimée ou mise à jour.

### 5. Tests effectués

Donne les résultats de :

```text
npm run build
npm run typecheck
npm run lint
```

lorsqu'ils sont disponibles.

### 6. Risques de régression

Indique notamment si la correction peut affecter :

* NextAuth ;
* GitHub OAuth ;
* Google OAuth ;
* les appels backend Railway ;
* MCP ;
* le runtime Vercel.

### 7. Action Vercel

Indique exactement ce que je dois faire ensuite pour déployer et vérifier la correction.

### 8. Résultat

Termine par l'une des trois conclusions :

* `CORRIGÉ — prêt pour déploiement`
* `CORRIGÉ — nécessite une vérification Vercel`
* `NON CORRIGÉ — cause non suffisamment établie`

Ne déclare pas le problème corrigé uniquement parce que le warning a disparu. Vérifie le comportement fonctionnel.
