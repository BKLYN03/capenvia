# Backend CapEnvia

API Java/Quarkus de CapEnvia : catalogue de destinations, projets de voyage, recommandations explicables, comptes, avis, favoris et administration.

Le backend conserve les règles métier et les données. L’interface web consomme l’API ; elle ne remplace pas le moteur de scoring.

## Stack et organisation

- Java 21 et Quarkus.
- API REST et sérialisation JSON.
- PostgreSQL, Hibernate ORM avec Panache et migrations Flyway.
- Validation des entrées et authentification JWT.
- Tests Java exécutés avec le wrapper Maven.

```text
backend/
├── src/main/java/com/destimatch/   # Modules métier et API
├── src/main/resources/
│   ├── application.properties
│   ├── data/                      # Données et notices associées
│   └── db/migration/              # Migrations Flyway
├── src/test/java/                 # Tests Java
└── mvnw                          # Wrapper Maven
```

Les noms `com.destimatch`, `destimatch-backend` et les paramètres `destimatch.*` sont encore des identifiants techniques du projet. L’issuer JWT reste également inchangé à ce stade. Ne pas les renommer à l’aveugle pour les aligner sur la marque.

## Environnement local documenté

Les commandes ci-dessous sont à lancer **depuis la racine du dépôt CapEnvia**, pas depuis `backend/`. Le lanceur choisit lui-même le répertoire backend et charge la configuration privée.

Prérequis : Java 21, Python 3, Docker/Compose pour PostgreSQL et une configuration locale déjà préparée dans `~/.config/capenvia-local/`.

Le lanceur ne crée pas cette configuration. Sur un nouveau clone, les clés, le mot de passe et le fichier `runtime.json` doivent d’abord être préparés pour le chemin de ce dépôt ; cette initialisation n’est pas encore un outil autonome versionné. Voir le [guide local](../docs/capenvia-local.md) et le [README principal](../README.md).

| Élément | Valeur locale |
| --- | --- |
| API | `http://127.0.0.1:8081` |
| PostgreSQL | `127.0.0.1:5433` |
| Base et utilisateur | `capenvia_local` |
| Projet Compose | `capenvia-local` |
| Volume dédié | `capenvia-local_postgres_data` |
| Origine du frontend | `http://127.0.0.1:3001` |

Ce parcours Linux/WSL cible le socket Docker local `/var/run/docker.sock`, pas un contexte Docker distant.

## Configuration requise

Les propriétés de connexion et de clés JWT n’ont plus de repli vers l’ancienne base ou des clés embarquées.

| Variable | Rôle |
| --- | --- |
| `DB_JDBC_URL` | URL JDBC PostgreSQL |
| `DB_USERNAME` | Utilisateur de la base |
| `DB_PASSWORD` | Mot de passe de la base |
| `JWT_PRIVATE_KEY_LOCATION` | Emplacement de la clé de signature JWT |
| `JWT_PUBLIC_KEY_LOCATION` | Emplacement de la clé de vérification JWT |
| `CORS_ORIGINS` | Origines web autorisées |
| `DESTIMATCH_AI_REVIEWS_ENABLED` | Activation de l’analyse IA des avis |
| `GEMINI_API_KEY` | Clé du service Gemini, nécessaire lors de son utilisation |
| `DESTIMATCH_CONTEXT_OPEN_METEO_ENABLED` | Activation des appels de contexte Open-Meteo |

Le lanceur local fournit aussi les variables Quarkus/SmallRye correspondantes, l’adresse d’écoute et le port. Il retire certaines anciennes variables applicatives et options JVM héritées pour limiter les confusions avec l’environnement précédent.

Les clés et le fichier `runtime.json` restent hors Git. Ce fichier doit être accessible au propriétaire seulement (`0600`) et doit correspondre au chemin du dépôt ; ne jamais le joindre à un rapport de diagnostic.

### IA et météo optionnelles

Dans le profil local préparé, les appels IA et Open-Meteo sont désactivés.

L’absence de clé Gemini ne bloque plus le démarrage lorsque l’analyse IA est désactivée. Ne pas ajouter de clé fictive pour lancer l’application. Une clé absente ou invalide n’autorise pas pour autant un véritable appel Gemini.

L’analyse des avis est distincte du classement des destinations. Réactiver un service externe suppose de vérifier sa configuration, ses quotas et le traitement des données concernées.

## Démarrer PostgreSQL

Après contrôle des ports et du volume dédié :

```bash
python3 scripts/capenvia-local.py db config --quiet
python3 scripts/capenvia-local.py db up -d --wait
```

Ne pas utiliser `docker compose config` sans `--quiet`, car la configuration interpolée contient le mot de passe. Ne pas utiliser une suppression de volume comme procédure de dépannage.

## Tester, construire et lancer

Tests seuls :

```bash
python3 scripts/capenvia-local.py backend ./mvnw test
```

Packaging JVM avec les tests :

```bash
python3 scripts/capenvia-local.py backend ./mvnw package
```

Lancement de l’artefact construit :

```bash
python3 scripts/capenvia-local.py backend java -jar target/quarkus-app/quarkus-run.jar
```

Le packaging est un **fast-jar** : conserver tout le dossier `target/quarkus-app/`, notamment ses bibliothèques. Copier uniquement `quarkus-run.jar` ne suffit pas.

Le profil Quarkus `prod` affiché au lancement du JAR désigne le mode d’exécution du framework ; avec ces réglages, l’application reste locale. Ce message ne prouve pas un déploiement de production.

### Variante de développement

À la place du JAR, et sans autre API déjà active sur le port `8081` :

```bash
python3 scripts/capenvia-local.py backend ./mvnw quarkus:dev
```

Le parcours JVM est celui vérifié dans cet environnement. La compilation native n’est pas couverte par les présentes instructions.

## Migrations et données

Flyway applique les migrations de `src/main/resources/db/migration/`. Le premier démarrage sur la base locale dédiée a appliqué les 39 migrations jusqu’à V39 ; le redémarrage suivant les a validées sans les réappliquer.

- Ne pas modifier une migration déjà appliquée pour faire disparaître un avertissement d’espacement ou un échec de validation.
- Ajouter une nouvelle migration pour une évolution de schéma ou de données.
- Ne pas pointer le lanceur local vers une base existante d’un autre environnement.
- Prévoir sauvegarde, validation et reprise séparément avant une migration distante.

La réussite des 145 tests de l’instantané initial et du packaging ne remplace pas des tests d’intégration complets, une recette des parcours authentifiés ou une validation de migration sur une base de production.

## Avant un déploiement

Préparer une base dédiée, des secrets et clés propres à l’environnement cible, les URL, l’écoute réseau et les origines CORS appropriées. Ne pas déployer le fichier `runtime.json`, les clés de développement ou le lanceur local comme configuration de production.

Pour le contexte produit et les limites des recommandations, voir le [README principal](../README.md).
