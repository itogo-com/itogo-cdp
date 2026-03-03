# Architecture globale – iTogo-CDP (MVP)

## 1. Vue d’ensemble

L’architecture globale de **iTogo-CDP** repose sur une approche **monolithe modulaire**, conçue pour garantir :

- une mise en œuvre simple au MVP,
- une forte maintenabilité,
- une montée en charge progressive jusqu’à 3 millions d’étudiants.

Le système est **100 % web** au départ, avec une ouverture prévue vers le mobile.

---

## 2. Choix architecturaux clés

### 2.1 Style d’architecture

- **Monolithe modulaire**
- Une seule application backend
- Séparation logique stricte par modules métiers

### 2.2 Communication client–serveur

- **API GraphQL**
- Format d’échange : JSON
- Point d’entrée unique pour tous les clients

GraphQL permet :

- une flexibilité élevée pour plusieurs frontends (admin / étudiant),
- une réduction des surcharges réseau,
- une bonne préparation pour les clients mobiles futurs.

---

## 3. Architecture globale (logique)

### 3.1 Vue logique (description textuelle du diagramme)

1. **Navigateurs Web (Frontend)**

   - Frontend Étudiant
   - Frontend Administration / Enseignant

2. **API Gateway logique (GraphQL)**

   - Point d’entrée unique
   - Validation des requêtes
   - Gestion des autorisations

3. **Backend iTogo-CDP (Spring Boot)**

   - Module Authentification & Sécurité
   - Module Utilisateurs
   - Module Académique
   - Module Cours & Supports
   - Module Devoirs & Notes
   - Module Emplois du temps
   - Module Notifications

4. **Base de données PostgreSQL (unique)**

   - Données académiques
   - Données utilisateurs
   - Notes, devoirs, emplois du temps
   - Journaux d’audit

5. **Stockage de fichiers**

   - Stockage local (MVP)
   - Prévu pour stockage cloud ultérieur

---

## 4. Découpage modulaire du backend

### 4.1 Module Auth & Sécurité

- Authentification JWT + Refresh Token
- Préparation OAuth2 / SSO
- Gestion des rôles (RBAC)

### 4.2 Module Utilisateurs

- Étudiants
- Enseignants
- Administration
- Super Administrateur

### 4.3 Module Académique

- Établissements
- Facultés
- Filières
- Niveaux
- Classes
- Années académiques

### 4.4 Module Cours & Supports

- Cours partagés entre plusieurs classes
- Supports pédagogiques

### 4.5 Module Devoirs & Notes

- Devoirs spécifiques par cours et classe
- Notes sécurisées

### 4.6 Module Emplois du temps

- Création et gestion par classe

### 4.7 Module Notifications

- Devoirs
- Notes
- Emplois du temps
- Annonces administratives

---

## 5. Base de données

- **PostgreSQL – base unique**
- Modèle relationnel normalisé
- Indexation optimisée pour forte volumétrie

### Sécurité des données

- Données sensibles chiffrées
- Séparation logique des accès

---

## 6. Sécurité & audit

### 6.1 Authentification

- JWT + Refresh Token
- Préparation OAuth2 / SSO

### 6.2 Autorisation

- RBAC strict

### 6.3 Audit & traçabilité

- Journalisation des connexions
- Journalisation des actions critiques :

  - modification de notes
  - suppressions
  - actions administratives

---

## 7. Performance & scalabilité

- Mise en cache (prévu)
- Load balancer (prévu)
- Anticipation des pics de charge dès le MVP

---

## 8. Déploiement

### 8.1 Environnement

- Environnement Dev (MVP)

### 8.2 Conteneurisation

- Docker dès le départ
- Kubernetes prévu à l’évolution

### 8.3 Serveur

- Serveur unique au MVP

---

## 9. Évolutions futures

L’architecture permet l’ajout de :

- Application mobile
- Examens en ligne
- Statistiques avancées
- Intégration institutionnelle

---

## 10. Diagrammes à réaliser

### Diagramme logique

- Clients Web → API GraphQL → Modules Backend → PostgreSQL + Stockage fichiers

### Diagramme UML (simplifié)

- Diagramme de composants
- Diagramme de packages par module

---

## 11. Conclusion

L’architecture globale de iTogo-CDP est conçue pour être robuste, évolutive et adaptée à un contexte universitaire à grande échelle, tout en restant réaliste pour un développement autonome au MVP.
