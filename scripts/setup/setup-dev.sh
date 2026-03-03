#!/bin/bash

echo "🚀 Configuration de l'environnement local ITogo CDP..."

# Vérifier les prérequis
command -v java >/dev/null 2>&1 || { echo "❌ Java n'est pas installé"; exit 1; }
command -v node >/dev/null 2>&1 || { echo "❌ Node.js n'est pas installé"; exit 1; }
command -v docker >/dev/null 2>&1 || { echo "❌ Docker n'est pas installé"; exit 1; }

echo "✅ Prérequis vérifiés"

# Lancer Docker Compose
echo "🐳 Démarrage des conteneurs..."
cd docker && docker-compose up -d

echo "✅ Environnement local configuré avec succès!"
echo "📍 Backend: http://localhost:8080"
echo "📍 Frontend: http://localhost:3000"
echo "📍 GraphQL Playground: http://localhost:8080/graphiql"
