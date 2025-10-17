# VideDressing - Plateforme mode de seconde main

![VideDressing Logo](https://via.placeholder.com/200x80/e91e63/ffffff?text=VideDressing)

## 👗 À propos

VideDressing est une plateforme dédiée à la mode de seconde main. Elle permet aux utilisateurs de vendre et acheter des vêtements, chaussures et accessoires de marques à prix réduits, favorisant ainsi la mode durable et l'économie circulaire.

### ✨ Fonctionnalités principales

- **👗 Mode spécialisée** : Focus exclusif sur les vêtements, chaussures et accessoires
- **🏷️ Grandes marques** : Zara, H&M, Chanel, Louis Vuitton, Gucci et bien d'autres
- **🔍 Filtres avancés** : Recherche par taille, couleur, marque, prix et état
- **✅ Authentification** : Vérification de l'authenticité pour les articles de luxe
- **💝 Liste de souhaits** : Sauvegardez vos articles préférés
- **📱 Interface moderne** : Design épuré et intuitif inspiré des meilleures plateformes mode
- **🚚 Livraison sécurisée** : Expédition rapide et suivi des colis
- **🔒 Transactions sécurisées** : Paiement et échanges protégés

## 🚀 Démarrage rapide

### Prérequis

- Node.js (version 16 ou supérieure)
- MongoDB (version 4.4 ou supérieure)
- npm ou yarn

### Installation

1. **Cloner le repository**
   ```bash
   git clone https://github.com/votre-username/videdressing.git
   cd videdressing
   ```

2. **Installer les dépendances**
   ```bash
   npm install
   ```

3. **Configuration de l'environnement**
   ```bash
   cp .env.example .env
   ```
   
   Modifiez le fichier `.env` avec vos configurations :
   ```env
   MONGODB_URI=mongodb://localhost:27017/videdressing
   JWT_SECRET=votre-clé-secrète-jwt
   CLOUDINARY_CLOUD_NAME=votre-cloudinary-cloud-name
   CLOUDINARY_API_KEY=votre-cloudinary-api-key
   CLOUDINARY_API_SECRET=votre-cloudinary-api-secret
   ```

4. **Démarrer MongoDB**
   ```bash
   # Sur macOS avec Homebrew
   brew services start mongodb-community
   
   # Sur Ubuntu/Debian
   sudo systemctl start mongod
   
   # Sur Windows
   net start MongoDB
   ```

5. **Initialiser les données**
   ```bash
   npm run seed
   ```

6. **Démarrer l'application**
   ```bash
   # Mode développement
   npm run dev
   
   # Mode production
   npm start
   ```

7. **Accéder à l'application**
   Ouvrez votre navigateur et allez sur `http://localhost:3000`

## 📁 Structure du projet

```
secondevie/
├── models/                 # Modèles de données MongoDB
│   ├── User.js
│   ├── Item.js
│   ├── Category.js
│   └── Transaction.js
├── routes/                 # Routes API
│   ├── auth.js
│   ├── users.js
│   ├── items.js
│   ├── categories.js
│   ├── transactions.js
│   ├── delivery.js
│   └── notifications.js
├── middleware/             # Middleware personnalisés
│   └── auth.js
├── public/                 # Fichiers statiques
├── index.html             # Page principale
├── styles.css             # Styles CSS
├── script.js              # JavaScript côté client
├── server.js              # Serveur Express
├── seed.js                # Script d'initialisation des données
├── package.json           # Dépendances et scripts
└── README.md              # Documentation
```

## 🔧 API Endpoints

### Authentification
- `POST /api/auth/register` - Inscription
- `POST /api/auth/login` - Connexion
- `GET /api/auth/me` - Profil utilisateur
- `POST /api/auth/forgot-password` - Mot de passe oublié

### Utilisateurs
- `GET /api/users/profile` - Profil utilisateur
- `PUT /api/users/profile` - Modifier le profil
- `POST /api/users/upload-avatar` - Upload photo de profil
- `GET /api/users/:id` - Profil public
- `POST /api/users/change-password` - Changer le mot de passe

### Objets
- `GET /api/items` - Liste des objets (avec filtres)
- `GET /api/items/:id` - Détails d'un objet
- `POST /api/items` - Créer un objet
- `PUT /api/items/:id` - Modifier un objet
- `DELETE /api/items/:id` - Supprimer un objet
- `POST /api/items/:id/like` - Aimer/ne plus aimer
- `GET /api/items/user/:userId` - Objets d'un utilisateur

### Catégories
- `GET /api/categories` - Liste des catégories
- `GET /api/categories/:id` - Détails d'une catégorie

### Transactions
- `POST /api/transactions` - Créer une transaction
- `GET /api/transactions` - Mes transactions
- `GET /api/transactions/:id` - Détails d'une transaction
- `PUT /api/transactions/:id/status` - Modifier le statut
- `POST /api/transactions/:id/messages` - Ajouter un message
- `POST /api/transactions/:id/rate` - Noter une transaction

### Livraison
- `GET /api/delivery/partners` - Partenaires de livraison
- `POST /api/delivery/calculate` - Calculer le coût
- `POST /api/delivery/track` - Suivre une livraison
- `GET /api/delivery/coverage` - Couverture géographique

### Notifications
- `GET /api/notifications` - Mes notifications
- `PUT /api/notifications/:id/read` - Marquer comme lu
- `PUT /api/notifications/read-all` - Tout marquer comme lu
- `DELETE /api/notifications/:id` - Supprimer une notification

## 🌐 Fonctionnalités multilingues

L'application supporte trois langues :
- **Français** (par défaut)
- **Wolof** (langue locale)
- **Anglais** (international)

Le changement de langue se fait via le sélecteur dans la barre de navigation et est sauvegardé localement.

## 📱 Design responsive

L'application est conçue mobile-first avec :
- Interface adaptative pour tous les écrans
- Navigation tactile optimisée
- Chargement rapide sur connexions lentes
- Support des gestes tactiles

## 🔒 Sécurité

- Authentification JWT
- Validation des données côté serveur
- Protection CSRF
- Rate limiting
- Chiffrement des mots de passe (bcrypt)
- Headers de sécurité (Helmet.js)

## 🚚 Intégration livraison

### Partenaires supportés
- **Jumia Express** : Livraison rapide dans les grandes villes
- **Yobante Express** : Service fiable dans tout le pays
- **Livraison manuelle** : Rencontre directe entre vendeur et acheteur

### Fonctionnalités
- Calcul automatique des coûts
- Suivi en temps réel
- Couverture géographique
- Estimation des délais

## 🛠️ Développement

### Scripts disponibles

```bash
npm start          # Démarrer en production
npm run dev        # Démarrer en développement avec nodemon
npm run seed       # Initialiser les données
npm test           # Lancer les tests
```

### Variables d'environnement

| Variable | Description | Défaut |
|----------|-------------|---------|
| `MONGODB_URI` | URL de connexion MongoDB | `mongodb://localhost:27017/secondevie` |
| `PORT` | Port du serveur | `3000` |
| `JWT_SECRET` | Clé secrète JWT | Requis |
| `CLOUDINARY_CLOUD_NAME` | Nom du cloud Cloudinary | Requis pour les images |
| `CLOUDINARY_API_KEY` | Clé API Cloudinary | Requis pour les images |
| `CLOUDINARY_API_SECRET` | Secret Cloudinary | Requis pour les images |

## 📊 Base de données

### Collections principales

- **users** : Utilisateurs de la plateforme
- **items** : Objets à vendre/donner
- **categories** : Catégories d'objets
- **transactions** : Transactions entre utilisateurs

### Index géospatiaux

La base de données utilise des index géospatiaux pour :
- Recherche par proximité
- Filtrage par ville/région
- Calcul des distances

## 🤝 Contribution

1. Fork le projet
2. Créez une branche pour votre fonctionnalité (`git checkout -b feature/AmazingFeature`)
3. Committez vos changements (`git commit -m 'Add some AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrez une Pull Request

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.

## 📞 Support

- **Email** : contact@secondevie.sn
- **Téléphone** : +221 33 XXX XX XX
- **Adresse** : Dakar, Sénégal

## 🎯 Roadmap

### Version 1.1
- [ ] Notifications push
- [ ] Système de paiement intégré
- [ ] Chat en temps réel
- [ ] Application mobile native

### Version 1.2
- [ ] IA pour la recommandation d'objets
- [ ] Système de réputation avancé
- [ ] Intégration avec plus de partenaires de livraison
- [ ] Analytics et tableaux de bord

### Version 2.0
- [ ] Marketplace B2B
- [ ] Service de réparation
- [ ] Programme de fidélité
- [ ] Expansion régionale

---

**Fait avec ❤️ au Sénégal pour le Sénégal**