# CapEnvia

**Vos envies donnent le cap.**

CapEnvia est une application d’aide au choix de destination. À partir des envies de voyage, du budget, de la durée du séjour, de la période et du lieu de départ, elle propose des destinations classées, avec des explications et des points de vigilance.

L’objectif n’est pas seulement de parcourir un catalogue : c’est de comprendre **où partir, pourquoi une destination ressort et quelles limites prendre en compte avant de choisir**.

## Le parcours

1. Décrire son projet de voyage et ses préférences.
2. Découvrir une sélection de destinations et les raisons de leur classement.
3. Examiner les budgets sur place, les réserves et les informations disponibles.
4. Explorer les fiches, les photos, les points d’intérêt et les repères géographiques.
5. Avec un compte, conserver ses idées et comparer ses destinations favorites.

Les guides expliquent les critères de choix et les limites des recommandations. Des liens de recherche de transport permettent de poursuivre la préparation sur un service externe.

## Ce que les résultats signifient

- Le score est un indicateur comparatif, pas une probabilité de satisfaction ni une garantie de voyage réussi.
- Les budgets affichés concernent les dépenses sur place. Ils n’incluent pas le transport aller-retour ; les conversions en euros sont indicatives.
- Les distances géographiques ne sont ni des itinéraires, ni des durées de trajet, ni des prix de transport.
- Les recommandations dépendent des destinations, des avis et de la qualité des données disponibles. Une information manquante ou peu étayée ne doit pas être présentée comme une certitude.
- Le moteur de recommandation repose sur un scoring explicable. L’analyse des avis par Gemini est une fonctionnalité distincte et optionnelle, pas une réservation ou une génération automatique de voyages.

## Architecture

Le projet associe une API organisée en monolithe modulaire et une interface web.

| Partie | Technologies principales |
| --- | --- |
| Backend | Java 21, Quarkus, API REST, Hibernate ORM/Panache, validation, JWT |
| Données | PostgreSQL, migrations Flyway |
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS, composants Radix |
| Cartographie | MapLibre GL JS, avec un fond de carte à configurer explicitement |

```text
.
├── backend/                 # API, règles métier, migrations et tests Java
├── frontend/web/            # Interface Next.js et tests de régression Node
├── infra/compose/           # PostgreSQL du développement local
├── scripts/capenvia-local.py
└── docs/                    # Guide local et documentation de conception
```

Le nom public est **CapEnvia**. Les packages Java `com.destimatch`, certains identifiants Maven, paramètres `destimatch.*` et identifiants de compatibilité restent présents volontairement. Leur renommage n’est pas un simple remplacement de texte.

## Développement local

### Prérequis

- Java 21 ; le wrapper Maven est fourni dans `backend/`.
- Node.js et npm ; Node.js 24 est utilisé pour le parcours de tests Node du projet.
- Python 3 pour le lanceur local.
- Docker avec Docker Compose et le socket local `/var/run/docker.sock`, pour le parcours Linux/WSL documenté.
- Une configuration locale privée déjà préparée pour ce dossier de travail.

**Important pour un nouveau clone :** le lanceur charge `~/.config/capenvia-local/runtime.json`, mais ne crée ni ce fichier, ni le mot de passe PostgreSQL, ni les clés JWT. La préparation initiale de cet environnement n’est pas encore fournie comme outil autonome versionné dans le dépôt. Les commandes suivantes supposent cette préparation terminée ; cloner le dépôt ne suffit donc pas à les exécuter.

Ne pas copier les secrets d’un autre environnement. Le fichier de configuration est lié au chemin du dépôt et doit rester privé. Voir le [guide de développement local](docs/capenvia-local.md).

### Adresses de l’environnement séparé

| Composant | Adresse |
| --- | --- |
| Interface | `http://127.0.0.1:3001` |
| API | `http://127.0.0.1:8081` |
| PostgreSQL | `127.0.0.1:5433`, base `capenvia_local` |

Utiliser `127.0.0.1` pour CapEnvia dans ce parcours. Si l’ancienne application reste sur `localhost`, cela distingue les hôtes de leurs cookies ; changer seulement de port ne suffirait pas.

### Construire et lancer la version locale

Depuis la racine du dépôt, après vérification des ports et du volume Docker dédiés, et avec l’API et l’interface arrêtées pendant leur reconstruction :

```bash
python3 scripts/capenvia-local.py db config --quiet
python3 scripts/capenvia-local.py db up -d --wait
python3 scripts/capenvia-local.py backend ./mvnw package
python3 scripts/capenvia-local.py frontend npm ci
python3 scripts/capenvia-local.py frontend npm run build
```

Dans un terminal :

```bash
python3 scripts/capenvia-local.py backend java -jar target/quarkus-app/quarkus-run.jar
```

Dans un second terminal :

```bash
python3 scripts/capenvia-local.py frontend npm run start -- --hostname 127.0.0.1 --port 3001
```

Les variantes de développement et les contrôles détaillés sont décrits dans les README [backend](backend/README.md) et [frontend](frontend/web/README.md).

## État et vérifications

Le premier instantané de la bêta a été testé localement : 145 tests backend et 146 tests Node réussis, packaging Quarkus, contrôle TypeScript et build Next.js réussis. ESLint ne signalait aucune erreur, mais un avertissement restait présent.

L’audit npm hors dépendances de développement ne signalait aucune vulnérabilité lors de ce contrôle ; l’audit complet conservait des alertes de développement. Ce constat daté de l’instantané initial ne remplace pas une nouvelle vérification après modification des dépendances.

Ces contrôles ne constituent ni une recette complète de tous les parcours, ni un audit de sécurité exhaustif, ni une validation d’hébergement. Le code est enregistré dans le nouveau dépôt GitHub ; **le déploiement de cette version reste à préparer**.

Dans la configuration locale actuelle, l’analyse IA des avis et les appels Open-Meteo sont désactivés ; les réglages publics des cartes sont laissés vides. Leur utilisation doit être configurée et vérifiée séparément.

## Configuration et sécurité

- Ne jamais versionner les fichiers `.env`, les clés PEM, `runtime.json`, les mots de passe ou les sauvegardes privées.
- Ne jamais transmettre le dossier `~/.config/capenvia-local/`.
- Ne pas afficher la configuration Compose interpolée sans `--quiet` : elle contient le mot de passe de la base.
- Ne pas supprimer ou réutiliser un volume de base de données pour contourner un problème de configuration.
- Ne pas réutiliser les clés, les URL locales ou le profil de développement pour un déploiement.

## Documentation

- [Développement local](docs/capenvia-local.md)
- [Backend](backend/README.md)
- [Frontend](frontend/web/README.md)
- [Architecture technique](docs/architecture/technical-architecture.md)
- [Moteur de recommandation](docs/scoring/recommendation-engine-v1.md)

Certains documents de conception dans `docs/` conservent encore l’historique DestiMatch et les anciens jalons V1/V2. Leur alignement est un travail distinct ; les trois README décrivent ici le parcours CapEnvia actuel.

Aucune licence globale n’est actuellement fournie dans le dépôt. Les notices et attributions propres aux données, images et dépendances doivent être conservées.
