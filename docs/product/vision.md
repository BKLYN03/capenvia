# Vision produit - DestiMatch V2

## Objectif

DestiMatch V2 est un moteur de décision voyage personnalisé.

L’objectif n’est pas de proposer une liste infinie de destinations, mais d’aider l’utilisateur à choisir une destination pertinente selon son profil, son intention, ses contraintes et le contexte réel du voyage.

## Problème utilisateur

Choisir une destination peut devenir difficile parce que l’utilisateur doit souvent comparer :

- trop de destinations ;
- trop d’informations dispersées ;
- des budgets variables ;
- des saisons différentes ;
- des avis parfois contradictoires ;
- des contraintes personnelles ;
- des préférences mal exprimées.

Les plateformes classiques demandent souvent à l’utilisateur de savoir déjà où et quand il veut partir.

DestiMatch inverse cette logique.

## Promesse

> Dis-moi qui tu es, ce que tu veux vivre, ce que tu peux supporter, et quand tu veux partir ; je te dirai où aller, pourquoi, et avec quel niveau de confiance.

## Positionnement

DestiMatch est un moteur de recommandation voyage explicable.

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

Puis elle produit une shortlist de destinations pertinentes, accompagnées d’explications compréhensibles.

## Différenciation

DestiMatch ne doit pas se différencier uniquement par l’usage de l’IA.

La différenciation repose sur :

1. **Le matching par intention**
   - Le produit ne demande pas seulement où l’utilisateur veut aller.
   - Il cherche à comprendre ce que l’utilisateur veut vivre.

2. **Le scoring explicable**
   - Chaque destination recommandée doit expliquer pourquoi elle apparaît.
   - Le système doit montrer les forces, les compromis et les limites.

3. **La qualité de données**
   - Les destinations sont traitées comme des objets décisionnels.
   - Une destination doit être évaluée selon son coût, sa saisonnalité, son ambiance, son accessibilité, ses preuves sociales et son niveau de confiance.

4. **La feedback loop**
   - Le produit apprend progressivement des réactions utilisateur.
   - Les feedbacks comme “trop cher”, “pas mon style” ou “trop touristique” doivent devenir des signaux exploitables.

5. **La confiance**
   - Le système doit dire quand il est sûr.
   - Il doit aussi signaler quand les données sont faibles.

## Périmètre V1

La V1 cible d’abord le voyageur solo.

Ce choix permet de limiter la complexité initiale tout en construisant un moteur extensible vers d’autres personas.

La V1 doit permettre :

- un onboarding simple ;
- la création d’une intention de voyage ;
- le calcul d’une shortlist ;
- l’explication des recommandations ;
- la sauvegarde de destinations ;
- la collecte de feedbacks.

## Hors périmètre V1

La V1 ne doit pas chercher à tout couvrir.

Sont hors périmètre initial :

- les microservices ;
- le machine learning profond ;
- la réservation directe ;
- le paiement ;
- les personas famille et business ;
- l’optimisation temps réel des vols et hôtels ;
- une dépendance forte à de nombreuses APIs externes.

## Principe directeur

> Vision large. Périmètre initial étroit. Fondations irréprochables.
