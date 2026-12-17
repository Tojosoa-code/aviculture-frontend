# Préparation de la démonstration — Aviculture

## Démarrage

1. Dans le backend Laravel, conservez votre fichier `.env` actuel (en particulier `APP_KEY`) et appliquez le ZIP de correctifs fourni à la racine du projet.
2. Exécutez :

```powershell
php artisan optimize:clear
php artisan serve
```

3. Dans le frontend React :

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

Vérifiez que `VITE_API_URL` pointe vers `http://localhost:8000/api` dans le `.env` du frontend.

Pour les tâches différées et les notifications planifiées, ouvrez des terminaux supplémentaires :

```powershell
php artisan queue:work
php artisan schedule:work
```

## Démonstration conseillée

Avant la connexion, commencer par la page d’accueil publique : présenter l’identité Aviculture, les modules métier, la méthode de suivi et les différents rôles. Utiliser le bouton « Se connecter » pour entrer dans l’application.

1. Se connecter avec un compte administrateur ou responsable.
2. Présenter les cartes du tableau de bord : cliquer sur les bâtiments, les lots, les stocks et les finances.
3. Ouvrir un lot : montrer le calendrier de vaccination, puis les onglets Activités et Production.
4. Ouvrir Stocks : utiliser le filtre des stocks critiques, afficher l'historique d'un intrant et enregistrer un mouvement.
5. Ouvrir Notifications : montrer une alerte puis la marquer comme lue.
6. Ouvrir Registre sécurisé : montrer le statut d'intégrité, les maillons, une empreinte SHA-256 et une signature HMAC-SHA256.
7. Expliquer que l'API contrôle les rôles et l'isolation côté serveur ; le frontend ne fait qu'afficher les actions autorisées.

## Point à expliquer sur la cryptographie

- SHA-256 produit une empreinte du contenu d'une vaccination et de l'empreinte précédente.
- HMAC-SHA256 signe cette empreinte avec une clé dérivée de `APP_KEY`.
- Le chaînage rend les altérations et suppressions intermédiaires détectables.
- Ce mécanisme garantit l'intégrité des enregistrements ; il ne chiffre pas toutes les données et ne prouve pas qu'une vaccination a réellement eu lieu.

## Limites à connaître

Le frontend couvre les routes API métier présentes dans le backend. Certaines opérations ne sont pas exposées par l'API actuelle et ne sont donc pas simulées dans l'interface : création/modification du catalogue des intrants, modification/clôture d'un lot et administration générale de la fiche exploitation. Les écrans n'inventent pas de données lorsqu'une ressource ou une tendance est absente.
