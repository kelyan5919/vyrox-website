# VYROX — Site web et espace propriétaire

Projet unique à importer dans Vercel. Site public responsive, thème spatial, espace client et administration distincte. Sans données fictives ni dépendances npm externes. Le site s'appuie sur le véritable backend VYROX Fastify/PostgreSQL ; il ne crée pas une seconde base de licences.

## 1. Importer le site

1. Extraire cette archive. Dans GitHub, créer un dépôt privé `vyrox-website` et y importer **le contenu** du dossier extrait (le `package.json`, `vercel.json`, `api/`, `public/`, `lib/`, etc. doivent être à la racine du dépôt). Ne pas mettre les sources de l'application Windows ni les secrets du backend dans ce dépôt.
2. Dans Vercel, New Project → Import Git Repository → GitHub → sélectionner `vyrox-website`.
3. Framework Preset : Other. Root Directory : racine du dépôt. Les paramètres de build et de sortie sont déjà dans `vercel.json` ; laisser les valeurs du projet.
4. Déployer. La page publique est visible même sans backend, mais affiche honnêtement que les téléchargements sont indisponibles. L'espace compte et admin échouent de manière fermée tant que le serveur n'est pas configuré.
5. Dans Settings → Environment Variables, ajouter les variables ci-dessous et redéployer. Utiliser une URL de production stable, pas une URL temporaire de preview.

| Variable Vercel (serveur uniquement) | Valeur |
|---|---|
| `SITE_ORIGIN` | Origine HTTPS du site public, sans chemin ni slash final (ex. `https://vyrox.example.com`) |
| `VYROX_BACKEND_URL` | Origine HTTPS du véritable serveur Fastify, différente de celle du site (ex. `https://api.vyrox.example.com`) |
| `VYROX_OWNER_DISCORD_ID` | Ton identifiant Discord numérique unique, associé au rôle `owner` dans la base VYROX |
| `VYROX_DOWNLOAD_ORIGIN` | Origine HTTPS qui distribue les fichiers publiés (souvent identique au backend) |

Ce sont des exemples, pas des domaines réservés. Ne pas publier de fichier `.env` réel ; `.env.example` ne contient aucun secret. Le client Discord et les clés de signature restent sur le backend. Pour un hébergement commercial, vérifier les conditions du plan choisi avec un adulte responsable avant de souscrire.

## 2. Connecteur pour ton backend existant

Le ZIP de sources backend retrouvé est un instantané partiel : pas de base réelle, ni scripts de migration, ni fichier `.env`. Utiliser le backend qui fonctionne déjà sur ton PC et faire une sauvegarde complète. Ne pas remplacer sa base. Ne pas envoyer ici tes clés ou ton `.env`.

Le connecteur ajoute une route de vérification des sessions **web** et un contrôle propriétaire strict sur les routes admin de Fastify, y compris si quelqu'un appelle directement le backend. Il ne modifie pas les licences, la base ou les clés de signature. Vérifie la structure de `src/server.ts` avant toute modification. Dans PowerShell, depuis le dossier extrait du site :

```powershell
node .\backend-connector\install.mjs "$env:USERPROFILE\Desktop\vyrox-app\server"
node .\backend-connector\install.mjs "$env:USERPROFILE\Desktop\vyrox-app\server" --apply
```

La première commande est une simulation. Adapter le chemin si le serveur est dans `optipc-api` ou ailleurs. Si la structure ne correspond pas, arrêter : il faut examiner les sources actuelles, pas forcer le patch. La seconde commande crée une sauvegarde de `src/server.ts`. Dans le dossier backend, lancer `npm run build`, puis vérifier en local. Pour revenir en arrière, restaurer le fichier sauvegardé.

Sur l'hébergement réel du backend (serveur Node persistant avec PostgreSQL et stockage durable des versions), conserver les secrets et la base existants et ajuster seulement les paramètres nécessaires :

```dotenv
NODE_ENV=production
PUBLIC_API_URL=https://vyrox.example.com
WEB_ORIGIN=https://vyrox.example.com
VYROX_OWNER_DISCORD_ID=TON_ID_DISCORD
VYROX_PUBLIC_BASE_URL=https://api.vyrox.example.com
```

`PUBLIC_API_URL` désigne ici l'origine du site proxy, pour que le callback OAuth et le cookie soient sur le même domaine. `VYROX_BACKEND_URL` dans Vercel désigne, lui, le serveur Fastify lui-même. Ne pas les confondre. Le client Windows peut continuer à utiliser l'origine directe de Fastify pour toutes ses API natives, y compris `/v1/license/sync` ; si nécessaire configurer son URL backend de production séparément. Ne pas changer sa clé publique Tauri ni ses clés de signature.

Dans le Discord Developer Portal, enregistrer **l'URL exacte** : `https://vyrox.example.com/v1/auth/discord/callback`. Le proxy vérifie le state OAuth via un cookie HttpOnly, en plus de la vérification backend. Le compte propriétaire doit déjà être marqué `owner` dans PostgreSQL via la procédure de gestion du backend. Aucune inscription publique ne confère ce rôle. Les anciennes sessions applicatives ne peuvent pas accéder au panneau.

Le serveur `localhost:8081` n'est pas accessible depuis Vercel. Il faut un hébergement HTTPS du backend ou un environnement de test séparé, avec TLS, base persistante et sauvegardes. Ne pas ouvrir directement les ports du PC ni exposer PostgreSQL sur Internet. Vercel héberge le site et le petit proxy, pas le serveur Fastify persistant existant.

## 3. Pages et fonctionnalités

- `/`, `/pricing`, `/download`, `/updates`, `/support` : présentation, offres, téléchargement de la dernière publication, notes et FAQ. Ces routes renvoient vers les sections correspondantes de l'accueil.
- `/account` : authentification Discord, profil, plan réel, activation de licence et codes promo. Le même compte est utilisé par le logiciel.
- `/admin` : tableau de bord propriétaire ; `/admin/users`, `/admin/licenses`, `/admin/promos`, `/admin/releases`, `/admin/billing`, `/admin/audit`.
- Les formulaires admin utilisent les API réelles de génération/révocation de clés, attribution/retrait d'accès, suspension/réactivation, création et activation/désactivation des codes, brouillons/signatures/publications et lecture du registre financier et du journal. Les actions destructives demandent confirmation.
- Le panneau web ne permet pas de changer le rôle propriétaire ou de créer un second owner. Pas de statistiques ou de paiements inventés.

## 4. Ce qui n'est pas encore implémenté

- Connexion e-mail, achat en ligne, prix administrables, support avec tickets, mode maintenance et édition dynamique du site : pas d'API correspondante dans les sources retrouvées. La traduction anglaise actuelle couvre seulement les principaux textes d'accueil. Les tarifs restent non publiés tant qu'ils ne sont pas définis.
- Le registre financier est en lecture seule et ne constitue pas un système de paiement. Les revenus/téléchargements non mesurés sont affichés comme indisponibles.
- Les archives MSI/ZIP peuvent dépasser les limites des Vercel Functions. Les téléchargements vont directement vers l'origine de distribution HTTPS configurée. Le panneau peut préparer un brouillon, enregistrer une signature existante et publier une version dont le ZIP est déjà déposé. **Le dépôt des ZIP reste à faire via un mécanisme d'administration direct et sécurisé sur le serveur existant** ; il n'est pas inclus dans le proxy Vercel. Si aucun mécanisme n'est encore accessible dans la configuration de production, utiliser une procédure de publication locale existante dans un environnement contrôlé ou développer un upload direct avec autorisations temporaires avant d'activer cette fonction. Ne pas transférer la clé privée au site. La signature ne doit être générée que par ta procédure Tauri habituelle.
- Les tests utilisent un serveur simulé ; aucun accès à la vraie base ou au compte Discord, ni déploiement réel. Les API ont été raccordées d'après l'instantané du backend, pas une instance V36/V37 vérifiée. Le connecteur doit être compilé et validé sur ton serveur actuel avant production. Aucun examen de sécurité exhaustif n'a été effectué.

## 5. Vérification locale et production

Depuis le dossier du site, avec Node 22 :

```powershell
npm run build
npm test
npm run dev
```

Ouvrir `http://localhost:3000`. Le serveur local n'est qu'un aperçu, sans HTTPS ; la connexion Discord de production nécessite le domaine et le callback de production configurés.

Avant ouverture au public : vérifier le compte propriétaire, un compte client ordinaire et une session déconnectée. Les accès `/admin` et les API admin doivent renvoyer respectivement succès, refus 403 ou connexion requise 401. Tester une licence non utilisée dans une base de test, vérifier sa remontée dans le logiciel et vérifier une publication signée de test. S'assurer que les règles Vercel redirigent `/v1/*` correctement, notamment avec les paramètres OAuth. Vérifier également l'absence de cache sur les réponses privées et les sauvegardes de la base.

Documentation : https://vercel.com/docs/git ; https://vercel.com/docs/functions/limitations ; https://vercel.com/docs/routing/rewrites
