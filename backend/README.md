# 🎓 iTogo CDP - Backend API

API REST professionnelle pour la plateforme éducative iTogo CDP (Togo).

## 📋 Table des matières

- [Technologies](#technologies)
- [Prérequis](#prérequis)
- [Installation](#installation)
- [Configuration](#configuration)
- [Démarrage](#démarrage)
- [Documentation API](#documentation-api)
- [Structure du projet](#structure-du-projet)
- [Scripts disponibles](#scripts-disponibles)
- [Tests](#tests)

---

## 🛠️ Technologies

- **Runtime**: Node.js 20 LTS
- **Framework**: Express.js
- **Base de données**: PostgreSQL 16
- **ORM**: Prisma
- **Authentification**: JWT + Passport.js
- **Validation**: Joi
- **Documentation**: Swagger/OpenAPI
- **Logger**: Winston
- **Upload**: Multer + Cloudinary
- **Email**: Nodemailer

---

## 📦 Prérequis

Avant de commencer, assurez-vous d'avoir installé :

- [Node.js](https://nodejs.org/) >= 20.0.0
- [PostgreSQL](https://www.postgresql.org/) >= 16.0
- [npm](https://www.npmjs.com/) >= 10.0.0

---

## 🚀 Installation

### 1. Cloner le projet
```bash
git clone https://github.com/votre-repo/itogo-cdp.git
cd itogo-cdp/backend
```

### 2. Installer les dépendances
```bash
npm install
```

### 3. Configurer la base de données
```bash
# Se connecter à PostgreSQL
psql -U postgres

# Créer la base de données
CREATE DATABASE itogo_cdp;

# Créer un utilisateur
CREATE USER itogo_user WITH PASSWORD 'itogo_password123';

# Donner les permissions
GRANT ALL PRIVILEGES ON DATABASE itogo_cdp TO itogo_user;

# Quitter
\q
```

---

## ⚙️ Configuration

### 1. Créer le fichier .env

Copiez le fichier `.env.example` et renommez-le en `.env` :
```bash
cp .env.example .env
```

### 2. Configurer les variables d'environnement

Éditez le fichier `.env` avec vos paramètres :
```env
# Application
NODE_ENV=development
PORT=5000

# Base de données
DATABASE_URL="postgresql://itogo_user:itogo_password123@localhost:5432/itogo_cdp?schema=public"

# JWT
JWT_SECRET=votre-super-secret-jwt-tres-long
JWT_EXPIRE=24h

# Email (optionnel)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=votre-email@gmail.com
EMAIL_PASSWORD=votre-mot-de-passe

# Cloudinary (optionnel)
CLOUDINARY_CLOUD_NAME=votre-cloud-name
CLOUDINARY_API_KEY=votre-api-key
CLOUDINARY_API_SECRET=votre-api-secret
```

### 3. Générer le client Prisma et les migrations
```bash
# Générer le client Prisma
npm run prisma:generate

# Créer les tables dans la base de données
npm run prisma:migrate

# (Optionnel) Insérer des données de test
npm run prisma:seed
```

---

## 🏃 Démarrage

### Mode développement
```bash
npm run dev
```

Le serveur démarrera sur `http://localhost:5000`

### Mode production
```bash
npm start
```

---

## 📚 Documentation API

Une fois le serveur démarré, accédez à la documentation Swagger :

- **Interface Swagger UI**: http://localhost:5000/api-docs
- **JSON OpenAPI**: http://localhost:5000/api-docs.json

### Endpoints principaux

#### Authentification
- `POST /api/v1/auth/register` - Inscription
- `POST /api/v1/auth/login` - Connexion
- `POST /api/v1/auth/forgot-password` - Mot de passe oublié
- `GET /api/v1/auth/me` - Utilisateur connecté

#### Utilisateurs
- `GET /api/v1/users` - Liste des utilisateurs
- `GET /api/v1/users/:id` - Détails d'un utilisateur
- `PUT /api/v1/users/:id` - Mettre à jour
- `DELETE /api/v1/users/:id` - Supprimer

#### Étudiants
- `GET /api/v1/students` - Liste des étudiants
- `POST /api/v1/students` - Créer un étudiant
- `GET /api/v1/students/:id` - Détails
- `PUT /api/v1/students/:id` - Mettre à jour

#### Enseignants
- `GET /api/v1/teachers` - Liste des enseignants
- `POST /api/v1/teachers` - Créer un enseignant
- `GET /api/v1/teachers/:id` - Détails

#### Cours
- `GET /api/v1/courses` - Liste des cours
- `POST /api/v1/courses` - Créer un cours
- `GET /api/v1/courses/:id` - Détails

#### Inscriptions
- `POST /api/v1/enrollments` - Inscrire un étudiant
- `GET /api/v1/enrollments/student/:studentId` - Inscriptions d'un étudiant
- `PATCH /api/v1/enrollments/:id/complete` - Compléter une inscription

---

## 📁 Structure du projet
```
backend/
├── src/
│   ├── config/           # Configuration (DB, Passport, Swagger)
│   ├── controllers/      # Contrôleurs (logique des routes)
│   ├── middleware/       # Middlewares (auth, validation, errors)
│   ├── routes/           # Définition des routes
│   ├── services/         # Logique métier
│   ├── validators/       # Schémas de validation Joi
│   ├── utils/            # Utilitaires (logger, helpers)
│   ├── jobs/             # Jobs asynchrones
│   └── app.js            # Point d'entrée
├── prisma/
│   ├── schema.prisma     # Schéma de base de données
│   ├── migrations/       # Migrations
│   └── seed.js           # Données de test
├── tests/                # Tests
├── logs/                 # Fichiers de logs
├── uploads/              # Uploads temporaires
├── .env                  # Variables d'environnement
├── .env.example          # Exemple de configuration
├── package.json          # Dépendances
└── README.md             # Documentation
```

---

## 📜 Scripts disponibles
```bash
# Développement
npm run dev              # Démarrer en mode dev (nodemon)

# Production
npm start                # Démarrer en mode production

# Prisma
npm run prisma:generate  # Générer le client Prisma
npm run prisma:migrate   # Créer/appliquer les migrations
npm run prisma:studio    # Ouvrir l'interface Prisma Studio
npm run prisma:seed      # Insérer des données de test
npm run prisma:reset     # Réinitialiser la base de données

# Tests
npm test                 # Lancer tous les tests
npm run test:watch       # Tests en mode watch

# Qualité de code
npm run lint             # Vérifier le code (ESLint)
npm run format           # Formater le code (Prettier)
```

---

## 🧪 Tests

### Lancer les tests
```bash
npm test
```

### Tests avec couverture
```bash
npm test -- --coverage
```

---

## 🔒 Sécurité

- **JWT** pour l'authentification
- **Helmet** pour les headers HTTP sécurisés
- **Rate limiting** pour prévenir les attaques
- **CORS** configuré
- **Validation** des entrées avec Joi
- **Mots de passe** hashés avec bcryptjs
- **Soft delete** pour les données sensibles

---

## 📝 Conventions de code

- **Nom des fichiers**: camelCase pour les fichiers, PascalCase pour les classes
- **Fonctions**: async/await pour l'asynchrone
- **Erreurs**: Utiliser la classe ApiError
- **Logging**: Utiliser Winston logger
- **Commits**: Format conventionnel (feat:, fix:, docs:, etc.)

---

## 🤝 Contribution

1. Fork le projet
2. Créer une branche (`git checkout -b feature/amazing-feature`)
3. Commit les changes (`git commit -m 'feat: add amazing feature'`)
4. Push vers la branche (`git push origin feature/amazing-feature`)
5. Ouvrir une Pull Request

---

## 📄 Licence

MIT License - voir le fichier [LICENSE](LICENSE) pour plus de détails.

---

## 👥 Équipe

Développé par l'équipe iTogo CDP pour le Ministère de l'Éducation du Togo.

---

## 📞 Support

Pour toute question ou problème :

- **Email**: support@itogo.tg
- **Documentation**: http://localhost:5000/api-docs
- **Issues**: https://github.com/votre-repo/itogo-cdp/issues

---

**iTogo CDP** - Plateforme Éducative Nationale du Togo 🇹🇬
