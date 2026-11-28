# VYROX V3.0 — Installation de la version complète

Cette archive est un site complet, pas un patch. Elle conserve le design V2.8 et les pages client/admin, avis, licences, promotions et mises à jour. Elle ne contient aucun secret et ne modifie pas le backend Render ni PostgreSQL. Les anciens guides README et CONFIGURATION_ADMIN décrivent l'installation historique du backend, pas une opération à refaire maintenant.

## 1. GitHub et Vercel

- Sauvegarder le dépôt GitHub actuel. Extraire le ZIP dans un nouveau dossier.
- Dans le dépôt `vyrox-website` branche `main`, importer le **contenu** du dossier extrait à la racine : `api`, `lib`, `public`, `backend-connector`, `tests`, `package.json`, `vercel.json` et les autres fichiers. Ne pas importer le ZIP ni créer un dossier VYROX_SITE_VERCEL. Ne pas importer de .env réel.
- Vercel > Settings > Build and Deployment : Root Directory vide, Framework Other, Node 22.x, Build Command npm run build, Output Directory public.
- Garder les variables Production suivantes :
  - SITE_ORIGIN=https://vyrox-website-alpha.vercel.app
  - VYROX_BACKEND_URL=https://vyrox-backend-nchm.onrender.com
  - VYROX_DOWNLOAD_ORIGIN=https://vyrox-backend-nchm.onrender.com
  - VYROX_OWNER_DISCORD_ID : identifiant numérique réel du propriétaire (identique à Render).
- Les trois URL publiques ont des valeurs par défaut dans `lib/deployment.mjs` pour ce projet précis. Les valeurs explicitement invalides sont refusées. Aucune valeur par défaut pour le propriétaire, aucun secret dans le code.
- Dans Deployments, sélectionner le commit V3, puis promouvoir ce déploiement. Si l'ancien rollback est toujours actif, Overview > Undo Rollback, choisir V3. Ne pas sélectionner Instant Rollback.
- Alternative officielle, depuis PowerShell avec Node installé, après connexion au compte autorisé : `npx vercel@latest promote URL_DU_DEPLOIEMENT_V3` (remplacer par l'URL unique visible dans les détails du déploiement, et confirmer le projet). Cette commande ne crée pas de nouveau projet.
- Doc : https://vercel.com/docs/instant-rollback

## 2. Contrôle avant connexion

Exécuter `VERIFIER_VYROX.cmd` après promotion. Ou ouvrir manuellement :

1. https://vyrox-website-alpha.vercel.app/version.json — version 3.0.0-stable.
2. https://vyrox-website-alpha.vercel.app/v1/gateway-status — version 3.0.0-stable, ready true, état des variables (configured/default/missing/invalid). Aucun identifiant ou secret n'est affiché. `ready` concerne la configuration de la passerelle, pas la santé du backend.
3. https://vyrox-website-alpha.vercel.app/v1/me — HTTP 401 Connexion requise sans session. Cela ne teste pas le backend : la passerelle bloque les accès anonymes localement.
4. https://vyrox-backend-nchm.onrender.com/health — HTTP 200 avec ok true si PostgreSQL est accessible. Un démarrage à froid peut retarder la réponse.
5. https://vyrox-website-alpha.vercel.app/login — relancer un nouveau parcours Discord, pas un ancien callback.
6. https://vyrox-website-alpha.vercel.app/admin/login — tester le propriétaire et vérifier le refus pour un compte client ordinaire.

Si la version est absente, l'ancien déploiement est probablement encore actif. Si version.json affiche V3 mais pas gateway-status, vérifier les sources api/lib et les rewrites. Si une variable est invalide, corriger uniquement celle-ci puis reconstruire/promouvoir. Si le backend est indisponible, consulter les logs Render. Ne jamais partager les URL OAuth complètes, cookies, clés ou secrets.

## 3. Limites

Les tests locaux utilisent Node 22 et un backend simulé ; pas d'accès à ton compte Vercel, Discord ou PostgreSQL. La connexion réelle et les actions admin ne sont pas garanties avant les tests de production. Les plans d'hébergement gratuits peuvent se mettre en veille et ne fournissent pas nécessairement de stockage durable. Ne pas publier de mises à jour sur un disque éphémère. Aucun système de paiement, Google ou e-mail n'est ajouté. Vérifier les conditions d'âge et d'usage commercial des hébergeurs avec un adulte responsable avant une publication commerciale.
