# TP final - Environnements Docker de développement et de production

## Contexte

Vous devez préparer une application web pouvant être utilisée par une équipe de développement et déployée dans un environnement de production conteneurisé.
Vous choisissez librement vos technologies et votre sujet applicatif.

## Contraintes

L'application doit comporter au minimum trois conteneurs :

- Un frontend.
- Un backend exposant une API.
- Une base de données.
- Un conteneur de monitoring Prometheus (BONUS)

Elle doit permettre d'enregistrer et de consulter des données.

Vous pouvez utiliser une application existante ou générer un squelette applicatif simple. Ne consacrez pas plus de 15 minutes au développement du code métier.

## Partie 1 - Conteneurisation

- Créez les Dockerfiles nécessaires.
- Créez les fichiers .dockerignore.
- Construisez les images.

## Partie 2 - Docker Compose

- Créez un fichier docker-compose.yaml.
- Configurez les trois services.
- Configurez les ports et les variables d'environnement.
- Configurez les réseaux.
- Ajoutez un volume nommé pour la base de données.
- Ajoutez un healthcheck à la base de données.

## Partie 3 - Développement

Configurez le montage des fichiers sources et le hot reload.
Vérifiez qu'une modification du frontend ou du backend est visible sans reconstruire les images.

## Partie 4 - Production

Créez un Dockerfile de production pour le frontend.

BONUS : (Utilisez un multi-stage build si votre technologie nécessite une compilation.
Vérifiez que l'application de production fonctionne.)

## Partie 5 - Validation

- Vérifiez la communication entre les services.
- Vérifiez la persistance de la base après suppression et recréation des conteneurs.

## Bonus

- Mettre en place l'environnement de production sur docker-compose
- Ne publier que le port du frontend. (Rajouter des variables d'environnement)
- Ajouter des limites de ressources.
- Ajouter un script de tests HTTP.
- Configurer une CI construisant et testant les images.

## Livrables

Un dépôt contenant le code source(si vous pouvez/voulez), les Dockerfiles, les configurations Docker Compose, un fichier .env.example et un README expliquant comment démarrer les deux environnements.