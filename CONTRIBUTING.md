# Guide de Contribution - ITogo CDP

Merci de votre intérêt pour contribuer à ITogo CDP ! 🎉

Ce document fournit des lignes directrices pour contribuer au projet.
En suivant ces directives, vous nous aidez à maintenir un projet de qualité et à
faciliter la collaboration.

## 📋 Table des Matières

1. [Code de Conduite](#code-de-conduite)
2. [Comment Contribuer](#comment-contribuer)
3. [Configuration de l'Environnement](#configuration-de-lenvironnement)
4. [Processus de Développement](#processus-de-développement)
5. [Standards de Code](#standards-de-code)
6. [Conventions de Commits](#conventions-de-commits)
7. [Pull Requests](#pull-requests)
8. [Review de Code](#review-de-code)
9. [Signaler des Bugs](#signaler-des-bugs)
10. [Proposer des Fonctionnalités](#proposer-des-fonctionnalités)

---

## 📜 Code de Conduite

Ce projet adhère au [Code de Conduite](CODE_OF_CONDUCT.md). En participant, vous vous engagez à respecter ce code. Veuillez signaler tout comportement inacceptable à conduct@itogo-cdp.com.

---

## 🤝 Comment Contribuer

Il existe plusieurs façons de contribuer :

- 🐛 Signaler des bugs
- 💡 Proposer de nouvelles fonctionnalités
- 📝 Améliorer la documentation
- 🔧 Corriger des bugs
- ✨ Implémenter de nouvelles fonctionnalités
- 🧪 Écrire des tests
- 👀 Review de code

---

## 🔧 Configuration de l'Environnement

### 1. Forker le Projet

Cliquez sur le bouton "Fork" en haut à droite de la page du repository.

### 2. Cloner votre Fork
```bash
git clone https://github.com/VOTRE-USERNAME/itogo-cdp.git
cd itogo-cdp
```

### 3. Ajouter le Remote Upstream
```bash
git remote add upstream https://github.com/itogo-org/itogo-cdp.git
```

### 4. Installer les Dépendances

**Backend:**
```bash
cd backend
./mvnw clean install
```

**Frontend:**
```bash
cd frontend
npm install
```

### 5. Configurer les Variables d'Environnement
```bash
# Backend
cp backend/src/main/resources/application.properties.example backend/src/main/resources/application-local.properties

# Frontend
cp frontend/.env.example frontend/.env.local
```

---

## 🔄 Processus de Développement

### 1. Créer une Branche
```bash
# Mettre à jour develop
git checkout develop
git pull upstream develop

# Créer votre branche
git checkout -b feature/ma-nouvelle-fonctionnalite
# ou
git checkout -b bugfix/correction-du-bug
```

### Convention de Nommage des Branches

- `feature/nom-de-la-fonctionnalite` - Nouvelles fonctionnalités
- `bugfix/description-du-bug` - Corrections de bugs
- `hotfix/correction-urgente` - Corrections urgentes
- `docs/sujet-documentation` - Documentation
- `refactor/composant-refactorise` - Refactoring
- `test/ajout-tests` - Ajout de tests

### 2. Développer

- Écrivez du code clair et maintenable
- Suivez les standards de code du projet
- Ajoutez des tests pour votre code
- Mettez à jour la documentation si nécessaire

### 3. Tester
```bash
# Backend
cd backend
./mvnw test

# Frontend
cd frontend
npm test
npm run lint
```

### 4. Committer

Suivez les [Conventions de Commits](#conventions-de-commits).
```bash
git add .
git commit -m "feat(auth): ajouter l'authentification à deux facteurs"
```

### 5. Synchroniser avec Upstream
```bash
git fetch upstream
git rebase upstream/develop
```

### 6. Pousser vos Changements
```bash
git push origin feature/ma-nouvelle-fonctionnalite
```

### 7. Créer une Pull Request

Rendez-vous sur GitHub et créez une Pull Request depuis votre branche vers `develop`.

---

## 📏 Standards de Code

### Backend (Java/Spring Boot)

#### Style de Code
- Suivre les conventions Java standard
- Utiliser les annotations Spring appropriées
- Maximum 120 caractères par ligne
- Indentation : 4 espaces

#### Structure
```java
@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    /**
     * Crée un nouvel utilisateur dans le système.
     *
     * @param userDto Les données de l'utilisateur à créer
     * @return L'utilisateur créé
     * @throws UserAlreadyExistsException Si l'email existe déjà
     */
    @Transactional
    public User createUser(UserDto userDto) {
        // Implémentation
    }
}
```

#### Bonnes Pratiques
- ✅ Utiliser `@RequiredArgsConstructor` pour l'injection de dépendances
- ✅ Documenter avec JavaDoc les méthodes publiques
- ✅ Utiliser des exceptions métier personnalisées
- ✅ Valider les entrées avec `@Valid` et Bean Validation
- ✅ Écrire des tests unitaires et d'intégration

### Frontend (React)

#### Style de Code
- Suivre les conventions JavaScript/TypeScript standard
- Utiliser ESLint et Prettier
- Maximum 100 caractères par ligne
- Indentation : 2 espaces

#### Structure des Composants
```jsx
import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';

/**
 * Composant pour afficher les détails d'un utilisateur
 *
 * @param {Object} props - Les propriétés du composant
 * @param {string} props.userId - L'ID de l'utilisateur
 */
const UserDetails = ({ userId }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Logique de chargement
  }, [userId]);

  if (loading) return <Spinner />;

  return (
    <div className="user-details">
      {/* Contenu */}
    </div>
  );
};

UserDetails.propTypes = {
  userId: PropTypes.string.isRequired,
};

export default UserDetails;
```

#### Bonnes Pratiques
- ✅ Utiliser des composants fonctionnels avec Hooks
- ✅ Décomposer en composants réutilisables
- ✅ Gérer les états de chargement et d'erreur
- ✅ Utiliser PropTypes ou TypeScript
- ✅ Écrire des tests avec React Testing Library

### GraphQL

#### Conventions de Nommage
- Types : PascalCase (`User`, `Course`)
- Champs : camelCase (`firstName`, `enrolledCourses`)
- Mutations : verbe + Objet (`createUser`, `updateCourse`)
- Queries : nom descriptif (`userById`, `allCourses`)
```graphql
type User {
  id: ID!
  email: String!
  firstName: String!
  lastName: String!
  roles: [Role!]!
  createdAt: DateTime!
}

type Query {
  userById(id: ID!): User
  allUsers(page: Int, size: Int): UserConnection!
}

type Mutation {
  createUser(input: CreateUserInput!): User!
  updateUser(id: ID!, input: UpdateUserInput!): User!
  deleteUser(id: ID!): Boolean!
}
```

---

## 💬 Conventions de Commits

Nous utilisons [Conventional Commits](https://www.conventionalcommits.org/fr/) pour maintenir un historique clair.

### Format
```
<type>(<scope>): <description>

[corps optionnel]

[footer(s) optionnel(s)]
```

### Types

| Type | Description | Exemple |
|------|-------------|---------|
| `feat` | Nouvelle fonctionnalité | `feat(auth): ajouter connexion OAuth` |
| `fix` | Correction de bug | `fix(graphql): corriger la pagination` |
| `docs` | Documentation uniquement | `docs(readme): mettre à jour installation` |
| `style` | Formatage, point-virgules, etc. | `style(frontend): formater avec Prettier` |
| `refactor` | Refactorisation du code | `refactor(service): simplifier UserService` |
| `test` | Ajout ou modification de tests | `test(auth): ajouter tests JWT` |
| `chore` | Tâches de maintenance | `chore(deps): mettre à jour Spring Boot` |
| `perf` | Amélioration des performances | `perf(query): optimiser requête SQL` |
| `ci` | Changements CI/CD | `ci(actions): ajouter workflow deployment` |

### Scope (Optionnel)

Indique la partie du code affectée :
- `auth` - Authentification
- `graphql` - API GraphQL
- `frontend` - Frontend
- `backend` - Backend
- `db` - Base de données
- `security` - Sécurité
- `api` - API

### Exemples
```bash
# Nouvelle fonctionnalité
git commit -m "feat(auth): implémenter refresh token JWT"

# Correction de bug
git commit -m "fix(graphql): corriger la mutation updateUser"

# Documentation
git commit -m "docs(api): ajouter documentation GraphQL schema"

# Refactoring
git commit -m "refactor(backend): extraire la logique de validation"

# Breaking change
git commit -m "feat(api)!: changer le format de réponse GraphQL

BREAKING CHANGE: Le format de réponse des erreurs a changé."
```

### Règles

- ✅ Utiliser l'impératif présent ("ajouter" pas "ajouté")
- ✅ Ne pas mettre de point à la fin
- ✅ Limiter la première ligne à 72 caractères
- ✅ Un commit = une modification logique
- ✅ Référencer les issues : `fix(auth): corriger validation email (#123)`

---

## 🔀 Pull Requests

### Avant de Créer une PR

- [ ] Les tests passent (`npm test` et `./mvnw test`)
- [ ] Le code respecte les standards (lint)
- [ ] La documentation est à jour
- [ ] Les commits suivent les conventions
- [ ] La branche est à jour avec `develop`

### Template de PR

Lors de la création d'une PR, le template automatique apparaîtra. Remplissez-le complètement.

### Checklist PR

- [ ] J'ai testé mes modifications localement
- [ ] J'ai ajouté des tests pour couvrir mes modifications
- [ ] J'ai mis à jour la documentation si nécessaire
- [ ] Mes commits suivent les conventions du projet
- [ ] Ma PR cible la branche `develop` (pas `main`)
- [ ] J'ai résolu tous les conflits
- [ ] Les tests CI passent

### Taille de la PR

- ✅ Idéal : < 400 lignes de code
- ⚠️ Acceptable : 400-800 lignes
- ❌ Trop grand : > 800 lignes (à décomposer)

Si votre PR est grande, expliquez pourquoi dans la description.

---

## 👁️ Review de Code

### Pour les Auteurs

- Répondez aux commentaires de manière constructive
- Faites les modifications demandées rapidement
- Demandez des clarifications si nécessaire
- Soyez ouvert aux suggestions

### Pour les Reviewers

#### Ce qu'il faut vérifier

- ✅ Le code fonctionne et résout le problème
- ✅ Les tests sont présents et suffisants
- ✅ Pas de régression introduite
- ✅ Le code est lisible et maintenable
- ✅ Les standards sont respectés
- ✅ Pas de problème de sécurité évident
- ✅ La performance est acceptable

#### Bonnes Pratiques de Review

- 🎯 Soyez spécifique et constructif
- 💬 Posez des questions plutôt que d'ordonner
- 👍 Reconnaissez le bon code
- 📚 Partagez des ressources pour apprendre
- ⏱️ Répondez dans les 24-48h

#### Types de Commentaires
```
🔴 DOIT être corrigé (blocker)
🟡 DEVRAIT être corrigé (important)
🟢 POURRAIT être amélioré (suggestion)
💡 Note informative
👍 Bon travail !
```

### Approbation

- **1 approbation minimum** pour merge dans `develop`
- **2 approbations minimum** pour merge dans `main`
- Les mainteneurs peuvent merger après approbations

---

## 🐛 Signaler des Bugs

### Avant de Créer une Issue

1. Vérifiez que le bug n'a pas déjà été signalé
2. Assurez-vous que c'est bien un bug (et non une question)
3. Testez avec la dernière version

### Utiliser le Template Bug

Créez une nouvelle issue avec le template "Bug Report" et remplissez :

- **Description** : Décrivez clairement le bug
- **Étapes pour reproduire** : Comment reproduire le problème
- **Comportement attendu** : Ce qui devrait se passer
- **Comportement actuel** : Ce qui se passe réellement
- **Environnement** : OS, navigateur, versions
- **Screenshots** : Si applicable
- **Logs** : Messages d'erreur pertinents

---

## 💡 Proposer des Fonctionnalités

### Utiliser le Template Feature Request

Créez une nouvelle issue avec le template "Feature Request" :

- **Problème** : Quel problème cela résout-il ?
- **Solution proposée** : Comment voyez-vous la fonctionnalité ?
- **Alternatives** : Avez-vous considéré d'autres solutions ?
- **Contexte** : Informations supplémentaires

### Discussion

Les fonctionnalités importantes seront discutées :
- Dans les issues pour feedback communautaire
- Dans les meetings techniques si nécessaire
- Validation par les mainteneurs avant implémentation

---

## 🏷️ Labels

Nous utilisons des labels pour organiser les issues et PR :

### Type
- `bug` - Quelque chose ne fonctionne pas
- `feature` - Nouvelle fonctionnalité
- `enhancement` - Amélioration existante
- `documentation` - Documentation

### Priorité
- `priority: critical` - À traiter immédiatement
- `priority: high` - Important
- `priority: medium` - Priorité moyenne
- `priority: low` - Peut attendre

### Statut
- `status: needs-triage` - Besoin d'évaluation
- `status: ready` - Prêt pour développement
- `status: in-progress` - En cours
- `status: blocked` - Bloqué
- `status: needs-review` - En attente de review

### Composant
- `backend` - Backend Spring Boot
- `frontend` - Frontend React/Vue
- `api` - API GraphQL
- `database` - Base de données
- `security` - Sécurité
- `devops` - DevOps/CI/CD

### Autre
- `good first issue` - Bon pour les nouveaux contributeurs
- `help wanted` - Aide externe bienvenue
- `question` - Question
- `duplicate` - Doublon
- `wontfix` - Ne sera pas corrigé

---

## 📞 Besoin d'Aide ?

- 💬 **Discord** : [Lien serveur]
- 📧 **Email** : dev@itogo-cdp.com
- 📖 **Documentation** : https://docs.itogo-cdp.com
- 🐛 **Issues** : https://github.com/itogo-org/itogo-cdp/issues

---

## 🙏 Remerciements

Merci pour votre contribution à ITogo CDP ! Chaque contribution, petite ou grande, fait la différence.

**Contributeurs** : Consultez notre [liste de contributeurs](https://github.com/itogo-org/itogo-cdp/graphs/contributors)

---

*Ce guide est vivant et peut être amélioré. N'hésitez pas à proposer des modifications !*
```

---

### `LICENSE` (MIT)
```
MIT License

Copyright (c) 2026 ITogo CDP Team

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
