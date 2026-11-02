# DestiMatch V2

DestiMatch V2 est une plateforme de recommandation de destinations de voyage basée sur le profil, l’intention, les contraintes et le contexte réel des destinations.

L’objectif n’est pas de construire un simple catalogue de destinations, mais un moteur de décision voyage explicable.

## Vision

DestiMatch aide l’utilisateur à répondre à une question simple :

> Où devrais-je partir, pourquoi, et avec quel niveau de confiance ?

La plateforme analyse :
- le profil utilisateur ;
- l’intention de voyage ;
- le budget ;
- les préférences ;
- la période ;
- les contraintes ;
- les caractéristiques des destinations ;
- les preuves sociales ;
- la qualité des données disponibles.

## Périmètre V1

La V1 cible d’abord le voyageur solo.

Le produit V1 est centré sur :

- un onboarding simple ;
- une intention de voyage claire ;
- une shortlist de destinations ;
- un moteur de scoring explicable ;
- des explications de recommandation ;
- une wishlist ;
- une feedback loop.

## Stack technique

### Backend

- Java 21
- Quarkus
- REST API
- PostgreSQL
- Flyway
- Hibernate ORM
- Jakarta Validation
- SmallRye OpenAPI

### Frontend

- Next.js
- TypeScript
- Tailwind CSS
- Shadcn UI si nécessaire
- Zod
- TanStack Query si nécessaire

### Architecture

La V2 démarre avec un monolithe modulaire.

Les modules métier prévus sont :

- identity
- users
- tripintent
- destinations
- reviews
- recommendations
- feedback
- wishlist
- admin
- shared

Les microservices ne sont pas utilisés au départ. Ils pourront être envisagés plus tard uniquement si une frontière métier stable et un besoin technique réel apparaissent.

## Structure du projet

```
.
├── backend
├── docs/
│   ├── product/
│   │   ├── vision.md
│   │   ├── persona-v1-solo.md
│   │   └── glossary.md
│   ├── architecture/
│   │   ├── technical-architecture.md
│   │   └── modular-monolith.md
│   ├── data-model/
│   │   └── postgresql-model.md
│   ├── scoring/
│   │   └── recommendation-engine-v1.md
│   └── roadmap/
│       └── roadmap-v2.md
├── frontend
└── infra
```

## Documentation

La documentation projet se trouve dans `docs/`.

## Branches

- `main` : branche stable
- `develop` : branche d’intégration
- `feature/...` : développement de fonctionnalités
- `fix/...` : corrections

## Lancement local

À compléter après l’initialisation du backend, du frontend et de PostgreSQL.

## Décisions techniques majeures

- Nouveau repo propre pour DestiMatch V2.
- Backend en Java / Quarkus.
- Frontend en Next.js.
- PostgreSQL comme base principale.
- JSONB utilisé pour les données flexibles.
- Monolithe modulaire au départ.
- Scoring explicable avant ML avancé.
- IA gouvernée, versionnée, non centrale en V1.

