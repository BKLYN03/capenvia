# Architecture technique - DestiMatch V2

## 1. Objectif

Cette page définit l’architecture technique cible de **DestiMatch V2**.

La V2 doit être :

- suffisamment solide pour soutenir une plateforme ambitieuse ;
- suffisamment simple pour être construite et maintenue par un solo builder ;
- suffisamment modulaire pour évoluer sans réécriture complète.

---

## 2. Décision centrale

DestiMatch V2 démarre avec un **monolithe modulaire**.

Les microservices ne sont **pas** utilisés au départ.

---

## 3. Pourquoi un monolithe modulaire ?

Un monolithe modulaire permet de :

- garder un seul système à lancer ;
- réduire la complexité opérationnelle ;
- faciliter le développement solo ;
- préserver la cohérence transactionnelle ;
- structurer le code par domaines métier ;
- préparer une extraction future si nécessaire.

Les microservices seront envisagés uniquement si :

- une frontière métier devient stable ;
- un module nécessite un cycle de déploiement séparé ;
- la charge technique le justifie ;
- l’équipe ou l’infrastructure peut absorber la complexité.

---

## 4. Stack technique

### 4.1 Backend

Le backend utilise :

| Élément | Choix |
|---|---|
| Langage | Java 25 |
| Framework | Quarkus |
| API | REST |
| ORM | Hibernate ORM |
| Base de données | PostgreSQL |
| Migrations | Flyway |
| Validation | Jakarta Validation |
| Documentation API | SmallRye OpenAPI |
| Tests | JUnit, RestAssured |

### 4.2 Frontend

Le frontend utilise :

| Élément | Choix |
|---|---|
| Framework | Next.js |
| Langage | TypeScript |
| Styling | Tailwind CSS |
| UI | Shadcn UI si nécessaire |
| Validation | Zod |
| Data fetching | TanStack Query si nécessaire |

---

## 5. Base de données

La base principale est **PostgreSQL**.

### 5.1 Raisons du choix

PostgreSQL est retenu pour :

- les données relationnelles ;
- les contraintes fortes ;
- l’auditabilité ;
- l’analyse produit ;
- le versioning ;
- la cohérence du modèle.

### 5.2 Usage de JSONB

PostgreSQL peut utiliser `JSONB` pour les zones flexibles.

Exemples :

- réponses brutes IA ;
- métadonnées externes ;
- règles de scoring versionnées ;
- explications de recommandation.

---

## 6. Architecture logique


À court terme, il n’y a pas de séparation physique en microservices.

La séparation est **logique**, dans le code.

---

## 7. Modules backend

### 7.1 `identity`

Responsable de :

- authentification ;
- JWT ;
- hash de mot de passe ;
- rôles.

### 7.2 `users`

Responsable de :

- profil utilisateur ;
- préférences stables ;
- contraintes ;
- informations de base.

### 7.3 `tripintent`

Responsable de :

- intentions de voyage ;
- envie du moment ;
- période ;
- priorités ;
- flexibilité.

### 7.4 `destinations`

Responsable de :

- catalogue destinations ;
- tags ;
- contexte mensuel ;
- qualité des données.

### 7.5 `reviews`

Responsable de :

- avis utilisateurs ;
- notes ;
- modération de base.

### 7.6 `recommendations`

Responsable de :

- hard filters ;
- scoring ;
- ranking ;
- explications ;
- snapshots.

### 7.7 `feedback`

Responsable de :

- réactions utilisateur ;
- signaux explicites ;
- apprentissage futur.

### 7.8 `wishlist`

Responsable de :

- destinations sauvegardées ;
- notes utilisateur.

### 7.9 `admin`

Responsable de :

- gestion des destinations ;
- correction des données ;
- gestion des tags ;
- contrôle qualité.

### 7.10 `shared`

Responsable de :

- erreurs communes ;
- pagination ;
- utilitaires ;
- types partagés ;
- conventions transverses.

---

## 8. Principes d’architecture

### 8.1 Domaine avant technique

Le découpage du code doit suivre les domaines métier, pas uniquement les couches techniques.

### 8.2 Modularité stricte

Chaque module doit avoir une responsabilité claire.

Un module ne doit pas manipuler directement les détails internes d’un autre module.

### 8.3 Scoring versionné

Le moteur de recommandation doit être versionné.

Chaque recommandation doit pouvoir être reliée :

- aux inputs utilisés ;
- aux règles de scoring ;
- aux scores produits ;
- aux explications générées.

### 8.4 Observabilité minimale

Le système doit logger :

- les erreurs backend ;
- les erreurs de scoring ;
- les recommandations calculées ;
- les feedbacks utilisateur ;
- les données manquantes ;
- les erreurs d’analyse IA si l’IA est utilisée.

### 8.5 Tests métier

Les tests ne doivent pas seulement vérifier les endpoints.

Ils doivent vérifier les règles métier :

- filtre budget ;
- filtre continent ;
- calcul d’affinité ;
- calcul de confiance ;
- ranking ;
- génération d’explications.

---

## 9. Structure cible

### 9.1 Backend

```
backend/src/main/java/com/destimatch/
├── identity/
├── users/
├── tripintent/
├── destinations/
├── reviews/
├── recommendations/
├── feedback/
├── wishlist/
├── admin/
└── shared/
```

### 9.2 Frontend

```
frontend/
├── app/
├── components/
├── features/
├── lib/
├── services/
└── styles/
```

---

## 10. Infrastructure locale

L’environnement local doit permettre de lancer :

- PostgreSQL ;
- backend Quarkus ;
- frontend Next.js.

Docker Compose sera utilisé pour PostgreSQL.

---

## 11. Hors périmètre initial

La V2 ne démarre pas avec :

- Kubernetes ;
- microservices ;
- Kafka ;
- Elasticsearch ;
- vector database externe ;
- architecture cloud complexe ;
- machine learning profond.

Ces éléments pourront être ajoutés plus tard si le besoin devient réel.

---

## 12. Principe directeur

> Un seul système à opérer. Plusieurs domaines clairement séparés. Une extraction future possible, mais non prématurée.
