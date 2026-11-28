# V2.4 — Island & Stream

Menu flottant responsive, bandeau pleine largeur en boucle (environ 83 px/s avec mesure dynamique), commande pause/reprise et possibilité de lancer explicitement le bandeau si la préférence de réduction des animations est active. Nouvelle section Transparence. L’identité VYROX et les API existantes sont conservées. Voir `CONFIGURATION_ADMIN.md` et `check-connection.mjs` pour raccorder le backend existant. Aucun serveur réel ni compte n’est configuré par ce ZIP.

# VYROX — Site web V2 et espace propriétaire

Projet unique à importer dans Vercel. Site public responsive, thème spatial, espace client et administration distincte. Sans données fictives ni dépendances npm externes. Le site s'appuie sur le véritable backend VYROX Fastify/PostgreSQL ; il ne crée pas une seconde base de licences.

## 0. Mettre à jour le site déjà déployé

Le projet existant utilise le sous-dossier GitHub `VYROX_SITE_VERCEL`. Extraire le ZIP V2 sur le PC, ouvrir ce dossier dans le dépôt, puis remplacer son contenu par **les fichiers et dossiers extraits**, sans ajouter de second dossier ni le ZIP. Enregistrer un nouveau commit sur `main` et laisser Vercel le déployer. Garder `Other`, `Root Directory = VYROX_SITE_VERCEL`, `Build Command = npm run build`, `Output Directory = public`, `Install Command = npm install`, Node 22. Si les fichiers ont été déplacés à la racine depuis, laisser Root Directory vide.

La V2 ajoute des animations à l'apparition, au défilement, au survol et sur les orbites, avec respect de la préférence de réduction des mouvements. Le site public peut être mis à jour indépendamment du backend.

## 1. Importer le site

1. Extraire cette archive. Dans GitHub, créer un dépôt privé `vyrox-website` et y importer **le contenu** du dossier extrait (le `package.json`, `vercel.json`, `api/`, `public/`, `lib/`, etc. doivent être dans le dossier racine configuré dans Vercel : `VYROX_SITE_VERCEL` pour ton dépôt actuel). Ne pas mettre les sources de l'application Windows ni les secrets du backend dans ce dépôt.
2. Dans Vercel, New Project → Import Git Repository → GitHub → sélectionner `vyrox-website`.
3. Framework Preset : Other. Root Directory : racine du dépôt. Les paramètres de build et de sortie sont déjà dans `vercel.json` ; laisser les valeurs du projet.
4. Déployer. La page publique est visible même sans backend, mais affiche honnêtement que les téléchargements sont indisponibles. L'espace compte et admin échouent de manière fermée tant que le serveur n'est pas configuré.
5. Dans Settings → Environment Variables, ajouter les variables ci-dessous et redéployer. Utiliser une URL de production stable, pas une URL temporaire de preview.

| Variable Vercel (serveur uniquement) | Valeur |
|---|---|
| `SITE_ORIGIN` | Origine HTTPS du site public, sans chemin ni slash final (ex. `https://vyrox-website-alpha.vercel.app`) |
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
- Le panneau V2 permet le transfert direct du ZIP au backend via un ticket éphémère, lié au brouillon et à la session propriétaire, à usage unique et valide deux minutes pour **commencer** le transfert. Le ZIP ne traverse pas Vercel. Il faut appliquer l'extension backend décrite ci-dessous. La limite existante du backend est 200 Mio ; le serveur doit avoir suffisamment de mémoire, un stockage persistant et une configuration HTTPS/CORS compatible. La signature Tauri est importée séparément ; ne jamais transmettre la clé privée. Les brouillons et les licences restent sur le backend existant.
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


## 6. Extension de transfert direct V2 (backend)

Après le connecteur V1 ci-dessus, depuis le dossier extrait du site :

```powershell
node .\backend-connector\install-upload.mjs "$env:USERPROFILE\Desktop\vyrox-app\server"
node .\backend-connector\install-upload.mjs "$env:USERPROFILE\Desktop\vyrox-app\server" --apply
```

La première commande simule, la deuxième sauvegarde `src/server.ts` et ajoute `src/vyrox-upload-tickets.ts`. Adapter le chemin réel. Compiler le backend avec `npm run build`. En cas de retour arrière, restaurer `server.ts` depuis la sauvegarde UPLOAD, puis supprimer seulement le module ajouté. Pour la production : `SITE_ORIGIN` côté Vercel et `WEB_ORIGIN` / `PUBLIC_API_URL` côté backend doivent correspondre à `https://vyrox-website-alpha.vercel.app` (ou au domaine personnalisé choisi). Utiliser une instance backend persistante unique, avec stockage durable et base PostgreSQL existante ; les tickets résident en mémoire. Le transfert doit être testé sur une version de test avant production. Aucun changement de clé de signature.

### Publier une version

1. Aller sur `/admin/releases` après connexion du compte propriétaire.
2. Créer un brouillon avec version, canal et notes.
3. Choisir le fichier `.msi.zip` ou `.nsis.zip` produit par Tauri et cliquer sur Envoyer le ZIP. Le transfert passe directement au backend HTTPS. Une nouvelle archive invalide la signature enregistrée.
4. Choisir le `.sig` associé, puis Enregistrer la signature. Ne pas importer la clé privée.
5. Publier. Les versions stables deviennent disponibles sur le site ; seules les versions compatibles et signées sont proposées par le manifeste Tauri. Vérifier également l'URL de mise à jour dans l'application Windows et la clé publique existante. Les versions bêta ne sont pas publiées aux clients ordinaires.

L'extension a été appliquée sur une copie de l'instantané backend et vérifiée pour la syntaxe de l'installateur, la répétition de l'installation et les règles de tickets. Le backend Fastify réel, le transfert CORS, la signature, le déploiement et Discord ne sont pas testés de bout en bout. Les tests de la passerelle utilisent un serveur simulé.

## 7. V2.2 — Avis authentiques et présentation

**Site** : importer le contenu de ce ZIP dans le dossier GitHub existant `VYROX_SITE_VERCEL/`, sans créer de sous-dossier supplémentaire. Cliquer sur Commit changes. Conserver Root Directory = `VYROX_SITE_VERCEL`, Output Directory = `public`, Build Command = `npm run build`. Le bandeau V2.1 est inclus. Les cartes des formules et le guide en trois étapes ont été retravaillés sans promettre de gains ou de risque nul ; les tarifs Premium et Ultra restent non définis, et les paiements non intégrés.

**Backend** : arrêter le backend, sauvegarder sa base PostgreSQL et les sources. Si nécessaire, installer le connecteur v1 décrit au §2 puis le connecteur de transfert au §6 pour conserver l'upload. Depuis le dossier extrait du site :

```powershell
node .\backend-connector\install-reviews.mjs "$env:USERPROFILE\Desktop\vyrox-app\server"
node .\backend-connector\install-reviews.mjs "$env:USERPROFILE\Desktop\vyrox-app\server" --apply
```

Adapter le chemin réel. La première commande est une simulation. La seconde sauvegarde `src/server.ts`, ajoute `src/vyrox-reviews.ts` et enregistre ses routes. Si le script refuse la structure, ne pas forcer. Dans le dossier backend, compiler (`npm run build`) puis redémarrer selon la procédure existante. Le rôle SQL utilisé au démarrage doit pouvoir créer une table et un index dans la base ; le module crée uniquement `vyrox_web_reviews` et son index. Utiliser PostgreSQL existant, jamais une base vide si tu veux conserver les comptes. Si besoin, faire créer cette table par l'administrateur de base avant démarrage. Ne pas exposer PostgreSQL sur Internet. En cas de retour arrière, restaurer `server.ts` depuis `_VYROX_BACKUP_REVIEWS_*`; la table est conservée afin de ne pas perdre les avis. Ne pas appliquer l'ancienne sauvegarde par-dessus des correctifs plus récents.

**Utilisation** : une personne connectée à `/account` peut déposer une note de 1 à 5 et un commentaire (10–1000 caractères), avec consentement à la publication du pseudo Discord. Un avis par compte ; toute modification repasse en attente. Le propriétaire ouvre `/admin/reviews` et peut publier, refuser avec motif ou retirer du site. La note et le texte ne sont pas modifiables par l'administrateur. Modérer indépendamment du nombre d'étoiles (spam, insultes, données personnelles, hors sujet). L'auteur peut retirer son avis. Seuls les avis publiés sont renvoyés par la route publique, sans ID de compte ni données privées. La moyenne utilise tous les avis publiés ; le site affiche au plus les 100 derniers et rafraîchit toutes les 30 secondes lorsque l'onglet est visible. Le carrousel est activé à partir de cinq avis, avec pause et respect du mouvement réduit. Aucun avis fictif ni badge de client payant non vérifié. Si aucun avis n'existe, le site l'indique.

**Vérifications** : 12 tests Node réussis (passerelle HTTP simulée, autorisation, module de modération avec base simulée et tickets d'upload), syntaxe JavaScript vérifiée et installateur testé sur une copie de l'instantané du backend. Le SQL réel, la compilation TypeScript Fastify complète, le rendu navigateur et le déploiement n'ont pas été vérifiés. Le backend HTTPS, les variables Vercel et la connexion Discord restent indispensables pour utiliser les avis et l'administration. Les traductions sont partielles.


## V2.3 — Typographie et fluidité

Le site, le compte et l'administration utilisent Inter (Google Fonts, sans fichier de police embarqué), avec Segoe UI et les polices système en secours si le navigateur bloque le chargement. Les CSP autorisent uniquement les origines de police nécessaires. La typographie est moins serrée, sans contours fins sur les chiffres ou le bandeau. Les animations du texte sont principalement des fondus; les cartes entrent avec un déplacement discret et ne sont plus agrandies au survol. Les boucles décoratives sont suspendues lorsque l'onglet est masqué et respectent les préférences de réduction des mouvements.

Importer les fichiers dans le dossier GitHub VYROX_SITE_VERCEL existant, sans modifier Root Directory ni les variables Vercel. Aucun changement de base de données ni de module backend par rapport à V2.2.

## V2.7 — Connexions distinctes et bandeau

- /login : connexion client Discord. /admin/login : connexion propriétaire Discord, style distinct. /account et /admin restent protégés par le serveur. Les propriétaires doivent correspondre à la fois au rôle et à l'identifiant Discord configuré. Les pages de connexion ne collectent pas de mot de passe.
- Bandeau indépendant, de gauche à droite, environ 85 pixels/s, avec commande pause/reprise et respect du mouvement réduit. En cas de mouvement réduit, cliquer sur ▶ pour l'activer volontairement. Les assets CSS et motion portent un paramètre de version pour limiter le cache obsolète.
- Animations décoratives sur la connexion (vague, anneaux, logo flottant). Les tarifs restent indicatifs et la remise n'est pas activée : aucun paiement n'est intégré.
- Installer en remplaçant le contenu du dossier VYROX_SITE_VERCEL sur GitHub. Garder les paramètres Vercel. Le backend HTTPS et les variables existantes restent indispensables. Aucune modification du DNS ou de Brevo. Ne pas publier de secrets.
- Vérifications : 14 tests Node réussis, avec assertions HTTP supplémentaires sur /login et /admin/login ; compilation syntaxique réussie. Test Chromium via injection locale du HTML/CSS/JS (sans police externe) : déplacement positif à 390, 1920 et 2560 px et après activation explicite du mouvement réduit. Navigation HTTP bloquée dans Chromium par l'environnement ; déploiement réel, authentification Discord et base réelle non testés.
