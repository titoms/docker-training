# TP 2 - Conteneuriser une application Angular, Node.js et PostgreSQL

https://github.com/titoms/docker-training

## Contexte

Vous disposez du code source d'une application de gestion de tâches composée d'un frontend Angular, d'une API Node.js Express et d'une base de données PostgreSQL.
Votre mission consiste à créer un environnement entièrement conteneurisé, sans installer Node.js ni PostgreSQL sur votre ordinateur.

## Contraintes

- Ne pas utiliser Docker Compose.
- Ne pas publier d'images sur Docker Hub.
- Créer vos propres Dockerfiles pour Angular et Node.js.
- Utiliser l'image officielle PostgreSQL 17.
- Utiliser les commandes Docker vues en cours.

## Partie 1 - Analyser le projet

Clonez le dépôt Git fourni par le formateur.
Examinez les dossiers frontend et backend.
Identifiez pour chaque application :
- Le langage et le runtime nécessaires.
- Les dépendances.
- La commande d'installation.
- La commande de démarrage.
- Le port utilisé.

## Partie 2 - Conteneuriser le backend Node.js

Créez un Dockerfile dans le dossier backend.
Votre Dockerfile doit :

1. Utiliser une image Node.js 22 adaptée.
2. Définir /app comme répertoire de travail.
3. Copier les fichiers de gestion des dépendances.
4. Installer les dépendances.
5. Copier le code source.
6. Documenter le port 3000.
7. Définir la commande de démarrage.

Créez également un fichier .dockerignore pour exclure les fichiers inutiles.
Construisez une image nommée workshop-api:1.0.
Démarrez un conteneur nommé api et rendez-le accessible sur le port 3000.

Vérifiez les routes :

- http://localhost:3000/health
- http://localhost:3000/api/tasks

L'application utilise pour l'instant un stockage en mémoire.

## Partie 3 - Conteneuriser le frontend Angular

Reproduisez la même démarche dans le dossier frontend.
Créez un Dockerfile et un fichier .dockerignore.
Construisez une image nommée workshop-front:1.0.
Démarrez un conteneur nommé frontend, accessible sur le port 4200.
Attention : le serveur Angular doit écouter sur 0.0.0.0.
Vérifiez que l'application est accessible et peut communiquer avec l'API Node.js.
Créez quelques tâches depuis l'interface.

## Partie 4 - Ajouter PostgreSQL

Créez un réseau Docker nommé workshop-network.
Démarrez un conteneur PostgreSQL nommé db avec les paramètres suivants :
- Image : postgres:17
- Utilisateur : postgres
- Mot de passe : postgres
- Base de données : workshop
- Réseau : workshop-network

Il n'est pas nécessaire de publier le port PostgreSQL sur votre machine.
Consultez les logs pour vérifier que PostgreSQL a démarré.
Connectez le frontend au réseau Docker.
Recréez le conteneur API en le connectant au même réseau et en utilisant les variables d'environnement suivantes :

- STORAGE=postgres
- DATABASE_URL=postgres://postrges:postrges@db:5432/workshop

Vérifiez que l'application fonctionne toujours.
Créez de nouvelles tâches puis vérifiez directement dans PostgreSQL qu'elles sont enregistrées dans la base.

## Partie 5 - Reconstruire et déboguer

Modifiez un titre dans l'application Angular.
Reconstruisez l'image avec le tag workshop-front:1.1.
Remplacez le conteneur frontend par un nouveau utilisant cette image.
Vérifiez que la modification apparaît dans le navigateur.
Observez les étapes mises en cache lors du build.

## Bonus

- Arrêtez PostgreSQL et observez le comportement de l'application.
- Consultez les logs de l'API.
- Redémarrez PostgreSQL et vérifiez le fonctionnement.
- Comparez la taille de vos images.
- Identifiez les paramètres de démarrage de chaque conteneur avec docker inspect.

Conservez votre projet, vos Dockerfiles et vos images : ils seront réutilisés lors de la deuxième journée.
