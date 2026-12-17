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
