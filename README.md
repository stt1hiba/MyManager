<<<<<<< HEAD
# MyManager - Application Backoffice de Gestion

## Description

MyManager est une application backoffice de gestion développée en JavaScript vanilla (VanillaJS), HTML5 et CSS3, sans utilisation de frameworks modernes comme React ou Angular. L'application permet de gérer plusieurs entités avec des fonctionnalités CRUD complètes et un tableau de bord avec des statistiques visuelles.

## Fonctionnalités Principales

### Entités CRUD (5 entités)

1. **Utilisateurs** (`users.html`)
   - Création, lecture, mise à jour, suppression
   - Filtres par statut et ville
   - Tri par nom et email
   - Export CSV
   - Page de détails avec export PDF

2. **Produits** (`products.html`)
   - Gestion complète des produits
   - Filtres par catégorie et statut
   - Tri par nom et prix
   - Export CSV
   - Page de détails avec export PDF

3. **Commandes** (`orders.html`)
   - Gestion des commandes
   - Filtres par statut et date
   - Tri par date et montant
   - Export CSV
   - Page de détails avec export PDF

4. **Clients** (`clients.html`)
   - Gestion des clients
   - Filtres par ville et entreprise
   - Tri par nom et email
   - Export CSV
   - Page de détails avec export PDF

5. **Factures** (`invoices.html`)
   - Gestion des factures
   - Filtres par statut et date
   - Tri par date et montant
   - Export CSV
   - Page de détails avec export PDF

### Tableau de Bord

Le dashboard contient **7 graphiques** différents :

1. **Line Chart** - Commandes par mois
2. **Bar Chart** - Revenus par mois
3. **Pie Chart** - Produits par catégorie
4. **Doughnut Chart** - Commandes par statut
5. **Scatter Chart** - Prix vs Stock des produits
6. **Histogram (Bar Chart)** - Distribution des revenus
7. **Line Chart** - Croissance des utilisateurs

### Fonctionnalités par Entité

Pour chaque entité, les fonctionnalités suivantes sont disponibles :

- ✅ **Créer** : Formulaire d'ajout avec validation
- ✅ **Lire** : Tableau avec pagination (10 éléments par page)
- ✅ **Filtres** : Recherche textuelle et filtres par critères
- ✅ **Tri** : Tri par différents champs (ascendant/descendant)
- ✅ **Export CSV** : Export des données filtrées
- ✅ **Mettre à jour** : Édition via modal
- ✅ **Voir détails** : Page dédiée avec informations complètes
- ✅ **Export PDF** : Export PDF depuis la page de détails
- ✅ **Supprimer** : Suppression avec confirmation

### Authentification

- Page de login avec utilisateur statique
- Identifiants par défaut : **admin / admin**
- Gestion de session avec localStorage
- Protection des routes

### Internationalisation (i18n)

Support de 3 langues :
- 🇫🇷 Français (par défaut)
- 🇬🇧 English
- 🇲🇦 العربية (Arabe)

Le changement de langue est disponible dans :
- La navbar (dropdown)
- La page de login

## APIs Utilisées

### JSONPlaceholder
- **Endpoint** : `https://jsonplaceholder.typicode.com/users`
- **Utilisation** : Chargement des données utilisateurs
- **Documentation** : https://jsonplaceholder.typicode.com/

### Données Simulées
Pour les autres entités (Produits, Commandes, Clients, Factures), des données sont générées dynamiquement en JavaScript.

## Technologies Utilisées

### Frontend
- **HTML5** - Structure
- **CSS3** - Styles (avec Bootstrap 5.3.0)
- **JavaScript (ES6+)** - Logique métier (VanillaJS)
- **Bootstrap 5.3.0** - Framework CSS
- **Chart.js 4.4.0** - Bibliothèque de graphiques
- **Font Awesome 6.4.0** - Icônes

### Bibliothèques Autorisées
- ✅ Bootstrap (CSS Framework)
- ✅ Chart.js (Graphiques)
- ✅ Font Awesome (Icônes)
- ✅ jQuery autorisé (non utilisé actuellement)
- ✅ Lodash autorisé (non utilisé actuellement)

## Structure du Projet

```
JS PROJET/
│
├── index.html              # Page de login
├── dashboard.html          # Tableau de bord
│
├── users.html              # Gestion des utilisateurs
├── products.html           # Gestion des produits
├── orders.html             # Gestion des commandes
├── clients.html            # Gestion des clients
├── invoices.html           # Gestion des factures
│
├── user-details.html       # Détails utilisateur
├── product-details.html    # Détails produit
├── order-details.html      # Détails commande
├── client-details.html     # Détails client
├── invoice-details.html    # Détails facture
│
├── css/
│   └── style.css          # Styles CSS personnalisés
│
├── js/
│   ├── auth.js            # Gestion de l'authentification
│   ├── i18n.js            # Système d'internationalisation
│   ├── utils.js           # Utilitaires et DataManager
│   ├── dashboard.js       # Logique du dashboard
│   ├── users.js           # Logique CRUD utilisateurs
│   ├── products.js        # Logique CRUD produits
│   ├── orders.js          # Logique CRUD commandes
│   ├── clients.js         # Logique CRUD clients
│   └── invoices.js        # Logique CRUD factures
│
└── README.md              # Documentation (ce fichier)
```

## Installation et Exécution

### Prérequis

- Un navigateur web moderne (Chrome, Firefox, Edge, Safari)
- Un serveur web local (optionnel mais recommandé)

### Méthode 1 : Serveur Local Simple

1. **Python** (si installé) :
   ```bash
   python -m http.server 8000
   ```
   Accédez à : `http://localhost:8000`

2. **Node.js** (avec http-server) :
   ```bash
   npx http-server -p 8000
   ```
   Accédez à : `http://localhost:8000`

3. **PHP** (si installé) :
   ```bash
   php -S localhost:8000
   ```
   Accédez à : `http://localhost:8000`

### Méthode 2 : Ouverture Directe

Vous pouvez ouvrir `index.html` directement dans votre navigateur, mais certaines fonctionnalités (notamment les appels API) peuvent ne pas fonctionner à cause des restrictions CORS.

### Méthode 3 : VS Code Live Server

1. Installez l'extension "Live Server" dans VS Code
2. Clic droit sur `index.html`
3. Sélectionnez "Open with Live Server"

## Utilisation

### Connexion

1. Ouvrez `index.html` dans votre navigateur
2. Utilisez les identifiants :
   - **Nom d'utilisateur** : `admin`
   - **Mot de passe** : `admin`

### Navigation

- **Tableau de bord** : Vue d'ensemble avec statistiques et graphiques
- **Utilisateurs** : Gestion des utilisateurs du système
- **Produits** : Gestion du catalogue de produits
- **Commandes** : Gestion des commandes clients
- **Clients** : Gestion de la base de clients
- **Factures** : Gestion des factures

### Actions Disponibles

#### Pour chaque entité :

1. **Ajouter** : Cliquez sur le bouton "Ajouter"
2. **Rechercher** : Utilisez la barre de recherche
3. **Filtrer** : Sélectionnez des filtres dans les menus déroulants
4. **Trier** : Utilisez le menu de tri
5. **Modifier** : Cliquez sur l'icône d'édition (crayon)
6. **Voir détails** : Cliquez sur l'icône d'œil
7. **Supprimer** : Cliquez sur l'icône de poubelle
8. **Exporter CSV** : Cliquez sur "Exporter CSV"
9. **Exporter PDF** : Disponible depuis la page de détails

## Fonctionnalités Avancées

### Filtres Dynamiques
- Recherche en temps réel
- Filtres multiples combinables
- Tri multi-critères

### Pagination
- 10 éléments par page
- Navigation entre les pages
- Affichage du nombre total d'éléments

### Export de Données
- **CSV** : Export des données filtrées au format CSV
- **PDF** : Export des détails d'un élément au format PDF (via print)

### Internationalisation
- Changement de langue dynamique
- Support RTL pour l'arabe
- Traduction complète de l'interface

### Design Responsive
- Adaptation mobile et tablette
- Menu latéral rétractable
- Tableaux adaptatifs

## Stockage des Données

Les données sont stockées dans le **localStorage** du navigateur après le premier chargement depuis l'API. Cela permet :

- ✅ Persistance des données entre les sessions
- ✅ Fonctionnement hors ligne après le premier chargement
- ✅ Modifications locales (CRUD)

⚠️ **Note** : Les données sont stockées localement dans le navigateur. Si vous supprimez les données du navigateur, les modifications seront perdues.

## Limitations

1. **Pas de backend** : L'application fonctionne uniquement côté client
2. **Données locales** : Les modifications ne sont pas synchronisées entre navigateurs
3. **Export PDF basique** : Utilise la fonction `window.print()` du navigateur
4. **Authentification simple** : Utilisateur statique (admin/admin)

## Améliorations Possibles

- [ ] Intégration avec un backend (API REST)
- [ ] Authentification plus robuste (JWT, OAuth)
- [ ] Export PDF avancé (jsPDF, pdfmake)
- [ ] Notifications en temps réel
- [ ] Mode sombre
- [ ] Recherche avancée avec opérateurs
- [ ] Historique des modifications
- [ ] Gestion des permissions utilisateurs

## Auteur

Projet développé dans le cadre d'un projet académique.

## Licence

Ce projet est fourni à des fins éducatives.

## Support

Pour toute question ou problème, veuillez consulter la documentation ou créer une issue sur le dépôt Git.

---

**Version** : 1.0.0  
**Dernière mise à jour** : 2024
=======
# MyManager
Application de gestion locative en JavaScript Vanilla
>>>>>>> 980ddf81ffcb13bf5d568db21ce9333aadc20c4f
