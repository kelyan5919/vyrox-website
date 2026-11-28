# VYROX — Connexion Discord (V2.6)

## 1. Importer le site
Importer le contenu de ce ZIP dans le dossier `VYROX_SITE_VERCEL` du dépôt existant, puis Commit changes. Garder les réglages Vercel actuels. Utiliser le domaine de production (pas l'URL de prévisualisation).

## 2. Discord Developer Portal
Dans https://discord.com/developers/applications, sélectionner l'application Discord existante, puis OAuth2. Dans Redirects, ajouter exactement :

`https://vyrox-website-alpha.vercel.app/v1/auth/discord/callback`

Enregistrer. Le bot n'a pas besoin de permissions administrateur pour la connexion. Le Client ID et le Client Secret OAuth2 sont distincts du token du bot. Ne jamais communiquer le secret, ni le publier dans GitHub.

## 3. Backend — étape indispensable
Le site doit atteindre le véritable serveur Fastify VYROX via HTTPS. Si le serveur tourne seulement sur localhost:8081, Vercel ne peut pas le joindre. Prévoir un hébergement adapté avec un adulte responsable ; ne pas ouvrir les ports de ton PC ou de PostgreSQL sur Internet.

Une fois le backend hébergé, suivre CONFIGURATION_ADMIN.md : installer les connecteurs, conserver la base PostgreSQL existante, configurer ses variables privées DISCORD_CLIENT_ID et DISCORD_CLIENT_SECRET, PUBLIC_API_URL et WEB_ORIGIN (origine du site), VYROX_OWNER_DISCORD_ID (ton ID utilisateur Discord, pas celui du bot), VYROX_PUBLIC_BASE_URL (origine HTTPS du backend). Le compte doit avoir le rôle owner dans la base selon la procédure existante.

Dans Vercel, variables de production : SITE_ORIGIN, VYROX_BACKEND_URL, VYROX_OWNER_DISCORD_ID, VYROX_DOWNLOAD_ORIGIN. Voir .env.example et CONFIGURATION_ADMIN.md. Ne jamais utiliser une URL exemple comme vraie adresse. Redéployer après avoir enregistré les variables.

## 4. Tester
- Ouvrir https://vyrox-website-alpha.vercel.app/account
- Continuer avec Discord (actif une fois la configuration complète).
- Ouvrir https://vyrox-website-alpha.vercel.app/admin avec le compte propriétaire. Un compte client doit recevoir un refus.
- Les avis, licences et mises à jour utilisent le backend existant.

Le site ne demande pas le mot de passe Discord. Google et e-mail ne sont pas activés : il manque un système de connexion et de liaison de comptes validé pour ces fournisseurs. Aucun faux compte ou paiement n'est créé. Les tests sont locaux avec backend simulé ; la connexion réelle nécessite tes réglages et ton hébergement.
