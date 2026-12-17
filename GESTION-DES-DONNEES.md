# Gestion du cycle de vie des données — Aviculture

Cette version ajoute des actions contrôlées pour éviter les suppressions qui casseraient l'historique métier.

## Règles appliquées

| Donnée | Action disponible | Règle |
|---|---|---|
| Lot | Clôturer | Le lot et son historique sont conservés. Les vaccinations en attente doivent être réalisées ou annulées avant clôture. |
| Bâtiment | Mettre hors service / remettre en service | Impossible de mettre hors service un bâtiment qui héberge un lot en cours. Suppression définitive uniquement sans aucun lot rattaché. |
| Intrant | Archiver / réactiver | Un intrant archivé ne peut plus être utilisé dans une nouvelle opération. Un vaccin avec vaccinations programmées ne peut pas être archivé. Suppression définitive uniquement avec stock nul et sans mouvement ni vaccination. |
| Utilisateur | Désactiver / réactiver | Les historiques sont conservés et les jetons Sanctum sont révoqués à la désactivation. Impossible de désactiver son propre compte ou le dernier administrateur actif. |
| Vaccination | Annuler une programmation | Seules les vaccinations non réalisées peuvent être annulées. Une vaccination réalisée et signée reste immuable depuis l'interface. |
| Activité | Annuler | Motif obligatoire. Si des stocks ont été consommés, des mouvements inverses sont créés ; l'activité originale reste dans l'historique. Une activité issue d'une vaccination ne peut pas être annulée. |
| Production | Annuler | Motif obligatoire. L'enregistrement reste visible et est exclu des états de gestion concernés. |
| Dépense / recette | Annuler | Motif obligatoire. L'écriture reste visible et est exclue des totaux et calculs de marge du tableau de bord. |
| Mouvement de stock | Compenser | Pas de suppression directe ; une annulation d'activité crée un mouvement inverse lié au mouvement d'origine. |
| Notification | Marquer comme lue | La notification reste conservée. |

## Mise à jour du backend

1. Faire une sauvegarde de la base de données.
2. Conserver le fichier `.env` actuel et la valeur `APP_KEY` existante.
3. Copier le code de cette archive dans le dossier du backend en remplaçant les fichiers sources, sans remplacer `.env`.
4. Installer les dépendances si nécessaire : `composer install`.
5. Exécuter la migration :

```bash
php artisan migrate
php artisan optimize:clear
php artisan serve
```

La migration `2026_12_17_180000_add_audited_lifecycle_actions.php` ajoute les indicateurs d'activation et les champs d'annulation/audit. Aucune donnée historique n'est supprimée par cette migration.

## Mise à jour du frontend

1. Copier le frontend complet de cette archive dans son dossier.
2. Conserver ou créer `.env` avec :

```env
VITE_API_URL=http://localhost:8000/api
```

3. Installer et lancer :

```bash
npm install
npm run dev
```

## Rôles

- Administrateur et responsable : peuvent réaliser les actions de gestion sensibles prévues par les autorisations Laravel.
- Technicien : peut consulter et saisir les opérations techniques autorisées, mais ne peut pas clôturer un lot ni annuler les enregistrements sensibles.

Les boutons masqués dans React ne constituent pas la sécurité : les contrôles d'autorisation et d'appartenance à l'exploitation sont également réalisés côté Laravel.

## Limites connues à vérifier après installation

Les tests automatisés Laravel et le build complet React doivent être lancés dans l'environnement local du projet, avec les dépendances installées. Cette archive a fait l'objet d'une vérification syntaxique PHP et d'une transpilation syntaxique TS/TSX, mais pas d'une exécution complète avec la base de données de l'exploitation.
