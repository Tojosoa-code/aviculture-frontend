# Aviculture — frontend React

Interface de la plateforme de gestion d'élevage avicole (API Laravel).

## Installation

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

Par défaut le front appelle `http://localhost:8000/api` (variable `VITE_API_URL`).
Lancez l'API avant : `php artisan serve`.

## Interface actualisée

La page d’accueil publique (`/`) a été entièrement repensée : présentation du produit, photographie d’élevage, fonctionnalités, méthode de travail et rôles. La navigation latérale de l’espace connecté est compacte, sans barres de défilement natives visibles, et reste défilable sur les petits écrans.

Le tableau de bord propose des indicateurs cliquables, une tendance financière réelle fournie par l'API, les alertes de stock et un accès rapide aux modules. Le registre sécurisé permet de consulter les vaccinations scellées et de lancer la vérification cryptographique. L’historique des mouvements est accessible depuis chaque intrant. Les notifications peuvent être marquées comme lues.

Le frontend n'affiche pas de données de démonstration lorsque l'API ne fournit aucune donnée : les graphiques restent vides jusqu'à la saisie d'écritures réelles.

## Commandes

- `npm run dev` : serveur de développement
- `npm run build` : vérification TypeScript + build de production
- `npm run lint` : analyse du code

## Pages

| Route | Page | Rôles |
| --- | --- | --- |
| `/` | Accueil public | tous |
| `/connexion` | Connexion | tous |
| `/app` | Tableau de bord | connectés |
| `/app/lots`, `/app/lots/:id` | Lots, vaccinations, activités, production | connectés (création : administrateur, responsable) |
| `/app/stocks` | Stocks et mouvements | connectés (mouvements : administrateur, responsable) |
| `/app/finances` | Dépenses et recettes | administrateur, responsable |
| `/app/batiments` | Bâtiments | connectés (écriture : administrateur, responsable) |
| `/app/utilisateurs` | Utilisateurs | administrateur |
| `/app/notifications` | Notifications | connectés |
| `/app/registre` | Registre cryptographique SHA-256 / HMAC-SHA256 | administrateur, responsable |
