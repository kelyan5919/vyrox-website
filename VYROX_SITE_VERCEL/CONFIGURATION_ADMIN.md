# VYROX V2.4 — Raccordement du compte propriétaire

Le site ne possède pas une deuxième base de comptes. Le véritable backend VYROX doit être hébergé en HTTPS, avec PostgreSQL et un stockage persistant pour les mises à jour. Ne pas exposer directement les ports du PC ni PostgreSQL. Sans hébergement HTTPS du backend, la connexion ne fonctionne pas. Pour un hébergement payant ou commercial, vérifier les conditions avec un adulte responsable.

## 1. Backend existant

Sauvegarder la base et les sources. Les connecteurs fournis sont à appliquer dans l'ordre depuis le dossier extrait (PowerShell, Node 22) :

```powershell
$backend = "$env:USERPROFILE\Desktop\vyrox-app\server"
node .\backend-connector\install.mjs $backend
node .\backend-connector\install-upload.mjs $backend
node .\backend-connector\install-reviews.mjs $backend
```

Ces commandes sont des simulations. En cas de structure différente, ne pas forcer. Appliquer le premier connecteur avec `--apply`, puis refaire les simulations des suivants dans l'ordre et les appliquer individuellement avec `--apply` s'ils correspondent. Un connecteur déjà installé ne doit pas être réinstallé. Compiler le backend (`npm run build`) et vérifier les migrations, les sauvegardes et la connexion PostgreSQL avant tout déploiement. Voir README.md pour les précautions et instructions détaillées.

Variables de l'environnement du backend (conserver ses secrets existants, adapter les valeurs) :

```
NODE_ENV=production
PUBLIC_API_URL=https://vyrox-website-alpha.vercel.app
WEB_ORIGIN=https://vyrox-website-alpha.vercel.app
VYROX_OWNER_DISCORD_ID=REMPLACER_PAR_ID_NUMERIQUE
VYROX_PUBLIC_BASE_URL=REMPLACER_PAR_ORIGINE_HTTPS_BACKEND
```

Le compte Discord choisi doit déjà avoir le rôle owner dans la véritable base du backend. Utiliser la procédure propriétaire existante ; ne jamais donner le rôle via un formulaire public.

## 2. Discord Developer Portal

Dans l'application OAuth existante, ajouter cette URL de redirection exacte (sans slash final) :

`https://vyrox-website-alpha.vercel.app/v1/auth/discord/callback`

Les identifiants OAuth et le secret restent dans l'environnement du backend. Ne pas les mettre dans GitHub ni dans le frontend.

## 3. Vercel

Dans Settings > Environment Variables (Production), ajouter :

- SITE_ORIGIN = https://vyrox-website-alpha.vercel.app
- VYROX_OWNER_DISCORD_ID = ton ID Discord numérique exact, le même que sur le backend
- VYROX_BACKEND_URL = véritable origine HTTPS de Fastify, distincte du site Vercel
- VYROX_DOWNLOAD_ORIGIN = origine HTTPS de distribution des fichiers (souvent celle du backend)

Ne pas utiliser les valeurs de remplacement comme des URLs réelles. Ne pas renseigner localhost. Redéployer la production après modification.

## 4. Vérifications

Créer en local uniquement un fichier `.env` à partir de `.env.example`, avec les vraies valeurs ci-dessus. Il est ignoré par Git. Depuis le dossier extrait :

```powershell
node --env-file=.env check-connection.mjs
```

Le script vérifie les réponses HTTPS, les refus d'accès non authentifiés et le callback Discord. Aucun token n'est demandé. Ensuite ouvrir https://vyrox-website-alpha.vercel.app/admin et se connecter avec Discord ; un compte client ordinaire doit être refusé sur /admin et les API admin. Tester un avis, une licence et une mise à jour signée dans un environnement de test. L'authentification réelle et les mises à jour nécessitent le serveur existant ; aucun compte ni hébergement n'a été créé par ce correctif.
