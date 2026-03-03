# 🎓 iTogo CDP - Connecter, Digitaliser, Performer

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Java](https://img.shields.io/badge/Java-17-orange.svg)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.x-green.svg)
![React](https://img.shields.io/badge/React-18.x-blue.svg)
![GraphQL](https://img.shields.io/badge/GraphQL-16.x-e10098.svg)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-blue.svg)

> 🇹🇬 **Plateforme Éducative Numérique Nationale du Togo**
> *Vers la digitalisation de 3 millions d'étudiants*

---

## 📖 Vision du Projet

iTogo CDP (Connecter, Digitaliser, Performer) est la plateforme nationale de gestion éducative du Togo, conçue pour :

- 🎯 **Digitaliser** l'ensemble du système éducatif togolais
- 👥 **Connecter** 3 millions d'étudiants et leurs enseignants
- 📊 **Centraliser** la gestion académique à l'échelle nationale
- 🚀 **Moderniser** l'administration éducative
- 📈 **Améliorer** la qualité de l'enseignement par la data

### 🌟 Impact National

- **3 000 000+** étudiants ciblés
- **150 000+** enseignants
- **5 000+** établissements
- **5** régions administratives
- **1** système unifié

---

## ✨ Fonctionnalités Principales

### Pour les Étudiants
- 📚 Consultation des notes et bulletins
- 📅 Emploi du temps personnalisé
- 📄 Téléchargement de documents officiels
- 💬 Communication avec les enseignants
- 📊 Suivi de progression académique

### Pour les Enseignants
- ✍️ Saisie et gestion des notes
- 👥 Gestion des classes
- 📋 Émargement numérique
- 📊 Statistiques de performance
- 📝 Génération de rapports

### Pour l'Administration
- 🏛️ Gestion multi-établissements
- 👤 Gestion centralisée des utilisateurs
- 📊 Tableaux de bord analytiques
- 📈 Statistiques nationales
- 🔒 Contrôle d'accès granulaire (RBAC)

### Pour les Parents
- 👀 Suivi en temps réel
- 📧 Notifications automatiques
- 📊 Historique académique
- 💬 Communication école-famille

---

## 🏗️ Architecture Technique

### Stack Technologique

#### Backend
- **Framework:** Spring Boot 3.2+
- **API:** GraphQL + REST
- **Base de données:** PostgreSQL 15
- **Sécurité:** JWT + OAuth 2.0 + RBAC
- **Cache:** Redis
- **Files d'attente:** RabbitMQ
- **Tests:** JUnit 5, Mockito, TestContainers

#### Frontend
- **Framework:** React 18 + TypeScript
- **État:** Redux Toolkit
- **Requêtes:** Apollo Client (GraphQL)
- **UI:** Tailwind CSS + shadcn/ui
- **Tests:** Vitest, React Testing Library
- **Build:** Vite

#### Mobile
- **Framework:** React Native
- **Navigation:** React Navigation
- **API:** GraphQL via Apollo

#### Infrastructure
- **Conteneurisation:** Docker
- **Orchestration:** Kubernetes
- **CI/CD:** GitHub Actions
- **Monitoring:** Prometheus + Grafana
- **Logs:** ELK Stack
- **Cloud:** Azure/AWS

---

## 🚀 Démarrage Rapide

### Prérequis
```bash
# Versions minimales requises
- Java JDK 17+
- Node.js 18+
- PostgreSQL 15+
- Docker 24+ & Docker Compose
- Maven 3.8+
```

### Installation avec Docker (Recommandé)
```bash
# 1. Cloner le repository
git clone https://github.com/itogo-tg/iTogo-CDP.git
cd iTogo-CDP

# 2. Configurer les variables d'environnement
cp .env.example .env
# Éditer .env avec vos paramètres

# 3. Lancer avec Docker Compose
docker-compose up -d

# 4. Vérifier les services
docker-compose ps
```

L'application sera accessible sur :
- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:8080
- **GraphQL Playground:** http://localhost:8080/graphiql
- **Documentation API:** http://localhost:8080/swagger-ui

### Installation Manuelle

#### Backend
```bash
cd backend

# Créer la base de données
createdb itogo_cdp

# Configurer
cp src/main/resources/application-dev.yml.example src/main/resources/application-dev.yml
# Éditer avec vos paramètres

# Build et lancement
./mvnw clean install
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
```

#### Frontend
```bash
cd frontend

# Installer les dépendances
npm install

# Configurer
cp .env.example .env.local
# Éditer avec vos paramètres

# Lancer en développement
npm run dev
```

---

## 📚 Documentation

### Documentation Officielle

- **[Vision & Stratégie](docs/vision/)** - Vision du projet et impact national
- **[Gouvernance](docs/gouvernance/)** - Organisation et processus
- **[Architecture](docs/architecture/)** - Architecture technique détaillée
- **[Base de données](docs/database/)** - Schémas et migrations
- **[API](docs/api/)** - Documentation API GraphQL et REST
- **[Roadmap](docs/roadmap/)** - Planification et jalons
- **[Cahier des charges](docs/cahier-des-charges/)** - Spécifications

### Guides Utilisateurs

- **[Guide Administrateur](docs/guides/utilisation/guide-administrateur.md)**
- **[Guide Enseignant](docs/guides/utilisation/guide-enseignant.md)**
- **[Guide Étudiant](docs/guides/utilisation/guide-etudiant.md)**
- **[Guide Parent](docs/guides/utilisation/guide-parent.md)**

### Guides Développeurs

- **[Installation](docs/guides/installation/)**
- **[Contribution](CONTRIBUTING.md)**
- **[Standards de code](docs/guides/developpement/standards-code.md)**
- **[Tests](docs/guides/developpement/tests.md)**

---

## 🧪 Tests

### Backend
```bash
cd backend

# Tous les tests
./mvnw test

# Tests unitaires uniquement
./mvnw test -Dtest="*UnitTest"

# Tests d'intégration
./mvnw test -Dtest="*IntegrationTest"

# Avec couverture
./mvnw verify
```

### Frontend
```bash
cd frontend

# Mode watch
npm test

# Single run
npm run test:ci

# Avec couverture
npm run test:coverage
```

### Tests E2E
```bash
cd tests/e2e
npm install
npm run test:e2e
```

---

## 📊 Roadmap

### ✅ Phase 1 - MVP (Mois 1-3)
- [x] Architecture de base
- [x] Authentification JWT
- [ ] Gestion utilisateurs
- [ ] Module académique de base
- [ ] Saisie de notes
- [ ] Interface administrateur

### 🔄 Phase 2 - Pilote (Mois 4-6)
- [ ] Déploiement sur 5 établissements pilotes
- [ ] Module parent
- [ ] Notifications
- [ ] Rapports et statistiques
- [ ] Application mobile (MVP)

### 🎯 Phase 3 - Régional (Mois 7-12)
- [ ] Déploiement régional (1 région)
- [ ] Intégration Ministère
- [ ] Paiements en ligne
- [ ] Analytics avancés

### 🚀 Phase 4 - National (Année 2-3)
- [ ] Déploiement national
- [ ] 3 millions d'étudiants
- [ ] 5000+ établissements
- [ ] IA pour recommandations
- [ ] Système de certification

Voir la [roadmap détaillée](docs/roadmap/)

---

## 🤝 Contribution

Nous accueillons toutes les contributions ! Consultez notre **[Guide de Contribution](CONTRIBUTING.md)**.

### Conventions de Commits
```bash
feat(module): description courte
fix(module): correction bug
docs(section): mise à jour doc
style(composant): formatage
refactor(service): refactorisation
test(unit): ajout tests
chore(deps): mise à jour dépendances
```

---

## 🔒 Sécurité

Pour signaler une vulnérabilité : [SECURITY.md](SECURITY.md)

Fonctionnalités de sécurité :
- ✅ Authentification JWT avec refresh tokens
- ✅ OAuth 2.0
- ✅ RBAC (Role-Based Access Control)
- ✅ Chiffrement des données sensibles
- ✅ Protection CSRF
- ✅ Rate limiting
- ✅ Audit logging
- ✅ Tests de sécurité automatisés

---

## 📈 Métriques du Projet

![GitHub stars](https://img.shields.io/github/stars/itogo-tg/iTogo-CDP)
![GitHub forks](https://img.shields.io/github/forks/itogo-tg/iTogo-CDP)
![GitHub issues](https://img.shields.io/github/issues/itogo-tg/iTogo-CDP)
![GitHub pull requests](https://img.shields.io/github/issues-pr/itogo-tg/iTogo-CDP)

---

## 👥 Équipe

### Gouvernance
- **Chef de Projet:** [Nom]
- **Comité de Pilotage:** [Membres]

### Équipe Technique
- **Tech Lead:** [Nom]
- **Lead Backend:** [Nom]
- **Lead Frontend:** [Nom]
- **Lead Mobile:** [Nom]
- **DevOps Lead:** [Nom]
- **Security Lead:** [Nom]

<!--### Partenaires
 - **Ministère de l'Éducation Nationale**
- **Ministère de l'Enseignement Supérieur et de la Recherche**
- **[Autres partenaires]** -->

---

## 📝 Licence

Ce projet est sous licence MIT - voir [LICENSE](LICENSE)

---

## 📞 Contact

- **Email:** contact@itogo-cdp.tg
- **Site Web:** https://itogo-cdp.tg
- **Documentation:** https://docs.itogo-cdp.tg
- **Support:** support@itogo-cdp.tg

---

## 🌍 Suivez-nous

- Twitter: [@iTogoCDP](https://twitter.com/iTogoCDP)
- LinkedIn: [iTogo CDP](https://linkedin.com/company/itogo-cdp)
- Facebook: [iTogo CDP](https://facebook.com/iTogoCDP)

---

<div align="center">

**Développé avec ❤️ pour l'éducation au Togo**

*iTogo CDP - Connecter, Digitaliser, Performer*

</div>
