# Backend CapEnvia

API Java/Quarkus de CapEnvia : catalogue de destinations, projets de voyage, recommandations explicables, comptes, avis, favoris et administration.

Le backend conserve les règles métier et les données. L’interface web consomme l’API ; elle ne remplace pas le moteur de scoring.

## Stack et organisation

- Java 25 et Quarkus.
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

## Environnement local

Lancer directement les commandes Maven depuis `backend/`. Quarkus écoute sur le port `8080` par défaut. Pour le parcours complet, la base PostgreSQL locale doit être disponible sur `localhost:5432` avec les identifiants configurés dans `application.properties` ou dans l’environnement.

Mailpit, s’il est lancé avec le service Compose local, reçoit les messages de développement sur `localhost:1025` et les affiche sur `http://localhost:8025`. Le profil Quarkus `dev` utilise ces paramètres automatiquement et désactive le mode mail simulé. Mailpit capture les e-mails sans les transmettre aux destinataires.

Voir le [guide de développement local](../docs/capenvia-local.md) et le [README principal](../README.md).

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
| `SMTP_HOST`, `SMTP_PORT` | Serveur SMTP et port d’envoi (587 par défaut) |
| `SMTP_USERNAME`, `SMTP_PASSWORD` | Identifiants SMTP, si requis par le fournisseur |
| `SMTP_FROM`, `SMTP_START_TLS` | Adresse expéditrice et mode TLS SMTP |
| `FRONTEND_BASE_URL` | Origine de l’interface utilisée dans le lien de réinitialisation |
| `PASSWORD_RESET_EMAIL_PROVIDER` | Fournisseur des e-mails de récupération : `smtp` (défaut) ou `emailjs` |
| `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID` | Identifiants du service et du modèle EmailJS |
| `EMAILJS_PUBLIC_KEY`, `EMAILJS_PRIVATE_KEY` | Clés EmailJS ; garder la clé privée uniquement côté backend |

### Récupération du mot de passe

Les routes publiques `POST /api/auth/password/forgot` et `POST /api/auth/password/reset` envoient un lien à usage unique, valable 30 minutes. Quand l’envoi réussit, la réponse à la demande est identique que l’adresse corresponde ou non à un compte. Le jeton est conservé sous forme hachée ; le jeton brut reste dans le fragment de l’URL, qui n’est pas transmis au serveur web. Les erreurs d’envoi sont journalisées et renvoyées sous la forme d’une erreur générique 503.

Avec le fournisseur `smtp`, l’e-mail utilise le modèle HTML/texte du code. Le profil de développement local utilise Mailpit sans authentification ni TLS : les messages se consultent sur `http://localhost:8025` et ne sont pas livrés aux adresses réelles.

Pour utiliser un modèle EmailJS, créer un modèle qui adresse le message à `{{to_email}}` et place `{{reset_url}}` dans le lien de réinitialisation. Configurer `PASSWORD_RESET_EMAIL_PROVIDER=emailjs`, puis les quatre variables EmailJS listées ci-dessus dans l’environnement du backend. Le sujet et la présentation sont alors gérés dans EmailJS. Désactiver l’historique des variables du modèle si l’option est disponible, car `reset_url` contient un jeton temporaire. Ne jamais placer la clé privée dans le frontend, dans Git ou dans un message.

Pour revenir à SMTP/Mailpit, utiliser `PASSWORD_RESET_EMAIL_PROVIDER=smtp` (ou retirer la variable). Pour un vrai envoi SMTP, configurer un fournisseur SMTP et `FRONTEND_BASE_URL` ; STARTTLS est requis par défaut.

Pour conserver les identifiants EmailJS en local sans les saisir à chaque terminal, remplir `backend/.env` (un modèle est fourni dans `.env.example`). Quarkus lit ce fichier quand `./mvnw quarkus:dev` est lancé depuis `backend/`. Le fichier `.env` est ignoré par Git : ne pas le forcer dans un commit. En production, renseigner les mêmes variables dans le gestionnaire de secrets de la plateforme d’hébergement, pas dans ce fichier.

### IA et météo optionnelles

Dans le profil local préparé, les appels IA et Open-Meteo sont désactivés.

L’absence de clé Gemini ne bloque plus le démarrage lorsque l’analyse IA est désactivée. Ne pas ajouter de clé fictive pour lancer l’application. Une clé absente ou invalide n’autorise pas pour autant un véritable appel Gemini.

L’analyse des avis est distincte du classement des destinations. Réactiver un service externe suppose de vérifier sa configuration, ses quotas et le traitement des données concernées.

## Démarrer les services locaux

Depuis la racine du dépôt, démarrer PostgreSQL et Mailpit avec Docker Compose :

```bash
docker compose -f infra/compose/docker-compose.yml up -d postgres mailpit
```

Ouvrir `http://localhost:8025` pour consulter les e-mails capturés.

## Tester, construire et lancer

Depuis `backend/` :

```bash
./mvnw test
```

Développement :

```bash
./mvnw quarkus:dev
```

L’API est disponible sur `http://localhost:8080`.

Le parcours JVM est celui vérifié dans cet environnement. La compilation native n’est pas couverte par les présentes instructions.

## Migrations et données

Flyway applique les migrations de `src/main/resources/db/migration/`. Le premier démarrage sur la base locale dédiée a appliqué les 39 migrations jusqu’à V39 ; le redémarrage suivant les a validées sans les réappliquer.

- Ne pas modifier une migration déjà appliquée pour faire disparaître un avertissement d’espacement ou un échec de validation.
- Ajouter une nouvelle migration pour une évolution de schéma ou de données.
- Prévoir sauvegarde, validation et reprise séparément avant une migration distante.

La réussite des 145 tests de l’instantané initial et du packaging ne remplace pas des tests d’intégration complets, une recette des parcours authentifiés ou une validation de migration sur une base de production.

## Avant un déploiement

Préparer une base dédiée, des secrets et clés propres à l’environnement cible, les URL, l’écoute réseau et les origines CORS appropriées. Ne pas déployer le fichier `runtime.json`, les clés de développement ou le lanceur local comme configuration de production.

Pour le contexte produit et les limites des recommandations, voir le [README principal](../README.md).
