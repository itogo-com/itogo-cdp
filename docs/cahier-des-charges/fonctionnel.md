# Cahier des charges fonctionnel – iTogo-CDP (MVP)

## 1. Présentation générale

**Nom du projet :** iTogo-CDP (Centre de Données Pédagogiques)

**Initiateur du projet :** Directeur du BDE (porteur unique du projet)

**Contexte :**
L’établissement universitaire ne dispose pas actuellement d’une plateforme
e-learning fonctionnelle. Le projet iTogo-CDP vise à mettre en place une
application web moderne, sécurisée et scalable,
capable de servir jusqu’à 3 millions d’étudiants.

---

## 2. Objectifs du projet

### 2.1 Objectif principal

Mettre en place une plateforme e-learning fiable permettant d’améliorer la vie académique et administrative des étudiants, enseignants et de l’administration.

### 2.2 Objectifs spécifiques

- Centraliser les cours et supports pédagogiques
- Faciliter la gestion des devoirs et des notes
- Offrir un accès clair aux emplois du temps
- Améliorer la communication via des notifications
- Garantir la sécurité et la confidentialité des données

---

## 3. Périmètre du MVP

Le MVP couvre uniquement les fonctionnalités essentielles permettant une utilisation réelle et efficace de la plateforme.

---

## 4. Rôles utilisateurs

### 4.1 Super Administrateur

- Accès total à la plateforme
- Gestion globale du système
- Supervision et configuration

### 4.2 Administration

- Gestion des étudiants
- Création et gestion des emplois du temps
- Envoi d’annonces administratives

### 4.3 Enseignant

- Création des cours
- Dépôt de supports pédagogiques
- Création et correction des devoirs
- Publication des notes

### 4.4 Étudiant

- Accès aux cours
- Dépôt des devoirs
- Consultation des notes
- Consultation de l’emploi du temps
- Réception des notifications

---

## 5. Fonctionnalités détaillées

### 5.1 Gestion académique

- Gestion des établissements, facultés, filières, niveaux, classes
- Gestion des matières
- Gestion des années académiques

### 5.2 Cours

- Création de cours par matière
- Association d’un cours à plusieurs classes
- Association à un enseignant et une année académique

### 5.3 Supports pédagogiques

- Dépôt de fichiers (PDF, documents, liens)
- Accès contrôlé par rôle et classe

### 5.4 Devoirs

- Création de devoirs par cours et par classe
- Dépôt des devoirs par les étudiants
- Date limite configurable

### 5.5 Notes

- Attribution des notes par devoir
- Consultation sécurisée par les étudiants

### 5.6 Emplois du temps

- Création d’emplois du temps par classe
- Consultation par les étudiants

### 5.7 Notifications

- Notifications liées aux devoirs
- Notifications liées aux notes
- Notifications liées aux emplois du temps
- Notifications administratives

---

## 6. Règles de gestion

- Un étudiant est inscrit à une seule classe par année académique
- Les notes et devoirs sont spécifiques à un cours et une classe
- Les cours peuvent être partagés entre plusieurs classes

---

## 7. Sécurité et conformité

- Authentification sécurisée
- Gestion des rôles et permissions (RBAC)
- Protection des données personnelles
- Conformité aux normes internationales de protection des données

---

## 8. Contraintes techniques

- Application web scalable
- Support de forte charge (jusqu’à 3 millions d’étudiants)
- Base de données PostgreSQL
- Architecture modulaire

---

## 9. Évolutivité

Le système doit permettre :

- L’ajout futur d’une application mobile
- L’intégration de nouveaux modules (paiement, examens en ligne, statistiques avancées)
- Une évolution continue sans perte de performance

---

## 10. Conclusion

iTogo-CDP est un projet stratégique visant à moderniser durablement la gestion académique et l’e-learning au sein de l’établissement. Le MVP pose des bases solides, sécurisées et évolutives pour une croissance future.
