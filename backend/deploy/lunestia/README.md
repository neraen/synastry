# Lunestia — préparation Coolify

La configuration initiale provenait de `6809e887` (`feat/rectification`), correspondant à la sauvegarde OVH du 3 novembre 2026. Depuis le 11 novembre, elle est intégrée à `main`, avec les correctifs pré-beta et « Ton Ciel ». La base restaurée doit recevoir les migrations ajoutées depuis cette sauvegarde avant de démarrer le nouveau code. Les anciennes tables de rectification peuvent rester présentes ; ne pas utiliser `doctrine:schema:update --force` pour les supprimer.

## Configuration de la ressource

- Stratégie Compose, base `/`, fichier `/compose.lunestia.yaml`.
- Le domaine HTTPS doit être attaché au service `web`, port interne 80.
- Conserver `LUNESTIA_WORKER_ENABLED=false` pendant toute la validation. Le conteneur worker est volontairement inactif.
- `LUNESTIA_DATA_NETWORK` doit correspondre au réseau partagé par les ressources MySQL et Redis (valeur par défaut `coolify`).
- Ne pas activer les déploiements automatiques pendant la migration.

## Prérequis privés sur le VPS

Installer `/data/lunestia/runtime.env` (mode 640, propriétaire root, groupe 82) avant le déploiement. Ce fichier est monté en lecture seule dans `/var/www/.env.local` et lu par Symfony et ne doit jamais être committé. Il contient les variables applicatives de production préservées et les nouvelles connexions MySQL/Redis. Utiliser l'utilisateur applicatif MySQL `lunestia`, base `astromatch`, serveur MySQL 8.0.45. Préserver APP_SECRET, JWT_PASSPHRASE et les identifiants des services externes. Garder APP_ENV=prod et APP_DEBUG=0.

Installer les clés JWT existantes dans `/data/lunestia/jwt` (UID/GID 82, répertoire 700, fichiers 600). JWT_SECRET_KEY et JWT_PUBLIC_KEY doivent pointer vers `/var/www/config/jwt/private.pem` et `/var/www/config/jwt/public.pem` dans les conteneurs. Vérifier séparément les éventuelles clés Apple.

Les ressources MySQL/Redis sont indépendantes de cette composition ; elle ne crée ni ne remplace leur volume. Le worker dispose d'un cache persistant distinct.

## Validation et bascule

La vérification de démarrage est en lecture seule : présence des migrations, colonnes mappées par Doctrine et paire JWT valide. Elle ne migre pas automatiquement la base. Le healthcheck vérifie également PHP-FPM. La construction et les contrôles en conditions réelles restent à effectuer avant toute bascule DNS.

Tester les lectures authentifiées sur la base restaurée et garder les notifications arrêtées. Lors de la bascule : suspendre les écritures OVH, arrêter le worker source, sauvegarder puis restaurer l'état final, vérifier les données, basculer les domaines et activer un seul worker avec LUNESTIA_WORKER_ENABLED=true. Conserver l'ancien nom `astro-api.clement-silvestre.com` pour les clients mobiles déjà installés, en plus de `api.lunestia.app`.

Le cache stateful du scheduler source doit être examiné avant activation : il n'était pas dans les archives (var/cache exclu). Redis DB 0 était vide au contrôle, mais cela ne prouve pas que toutes les autres bases le sont. Aucun cache source n'est purgé par cette configuration.

## Déploiements futurs

Une pipeline séparée reste à préparer après validation de la migration. Les changements de schéma nécessitent une sauvegarde et une stratégie de compatibilité avant remplacement du code. Cette branche n'installe aucun webhook ni déclenchement automatique sur OVH.

### API `unhealthy` après un changement de code

Consulter les **logs du conteneur API**, pas uniquement ceux du build Coolify. Le contrôle de démarrage refuse volontairement une base incomplète. Les logs CLI indiquent la migration ou la colonne manquante ; le point HTTP `/healthz` conserve une réponse générique sans détail interne.

1. Sauvegarder la base et vérifier la sauvegarde.
2. Examiner le SQL des migrations en attente et leur compatibilité avec les données existantes.
3. Exécuter les migrations validées dans un conteneur ponctuel utilisant **la nouvelle image**, le réseau de données et les mêmes montages privés. Remplacer l'entrypoint par `php` : l'entrypoint habituel exige déjà que les migrations soient appliquées. Faire d'abord un `--dry-run`.
4. Relancer le déploiement Coolify, puis vérifier les healthchecks API/web et les routes publiques. Conserver le réglage du worker ; son activation est une opération distincte.

Exemple pour la migration additive « Ton Ciel » (remplacer `IMAGE` par l'image exacte du déploiement) :

```sh
docker run --rm --network coolify \
  --mount type=bind,src=/data/lunestia/runtime.env,dst=/var/www/.env.local,readonly \
  --mount type=bind,src=/data/lunestia/jwt,dst=/var/www/config/jwt,readonly \
  --entrypoint php IMAGE \
  bin/console doctrine:migrations:execute 'DoctrineMigrations\Version20261111000001' \
  --up --dry-run --no-interaction --env=prod
```

Après validation et sauvegarde, retirer `--dry-run`. Ne pas rejouer une migration déjà appliquée. Ne pas contourner le healthcheck ni lancer automatiquement toutes les migrations à chaque redémarrage.

Incident du 11 novembre 2026 : `Version20261111000001` manquait dans la base Coolify. Après sauvegarde, son application a ajouté `birth_profile.sky_discovered` et `birth_profile.constellation_name`, puis permis le démarrage de PHP-FPM.
