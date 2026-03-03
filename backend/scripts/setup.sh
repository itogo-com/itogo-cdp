#!/bin/bash

echo "🚀 Configuration de l'environnement iTogo CDP Backend"

# Créer les dossiers nécessaires
echo "📁 Création des dossiers..."
mkdir -p logs
mkdir -p uploads
touch uploads/.gitkeep

# Installer les dépendances
echo "📦 Installation des dépendances..."
npm install

# Copier .env.example si .env n'existe pas
if [ ! -f .env ]; then
    echo "⚙️ Création du fichier .env..."
    cp .env.example .env
    echo "⚠️ N'oubliez pas de configurer votre fichier .env"
fi

# Générer le client Prisma
echo "🔨 Génération du client Prisma..."
npm run prisma:generate

echo "✅ Configuration terminée!"
echo ""
echo "Prochaines étapes:"
echo "1. Configurez votre fichier .env"
echo "2. Créez la base de données PostgreSQL"
echo "3. Lancez: npm run prisma:migrate"
echo "4. (Optionnel) Lancez: npm run prisma:seed"
echo "5. Démarrez le serveur: npm run dev"
