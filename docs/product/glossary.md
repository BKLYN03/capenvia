# Glossaire métier - DestiMatch V2

## Objectif

Ce glossaire définit les termes métier principaux utilisés dans DestiMatch V2.

Il sert à éviter les ambiguïtés entre produit, données, backend, frontend et moteur de recommandation.

## Utilisateur

Personne qui utilise DestiMatch pour trouver des destinations adaptées à son profil, ses envies et ses contraintes.

Un utilisateur peut avoir :
- un profil ;
- plusieurs intentions de voyage ;
- une wishlist ;
- des feedbacks ;
- des avis.

## Profil utilisateur

Ensemble des préférences et contraintes relativement stables d’un utilisateur.

Exemples :
- budget habituel ;
- style de voyage ;
- continents préférés ou exclus ;
- tolérance à la foule ;
- sensibilité à la sécurité ;
- besoins d’accessibilité ;
- niveau de confort attendu.

Le profil utilisateur ne doit pas être confondu avec l’intention de voyage.

## Persona

Catégorie de voyageur servant à structurer le produit et les règles de recommandation.

Personas prévues :
- Solo ;
- Couple ;
- Amis ;
- Famille ;
- Business.

La V1 cible d’abord le persona Solo.

## Intention de voyage

Expression du besoin de voyage à un moment donné.

Une intention peut changer d’un voyage à l’autre, même pour le même utilisateur.

Exemples :
- se reposer ;
- faire la fête ;
- découvrir une culture ;
- partir au soleil ;
- faire un city break ;
- vivre une aventure ;
- voyager à petit budget.

## Destination

Lieu pouvant être recommandé à un utilisateur.

Une destination peut être :
- une ville ;
- une région ;
- une île ;
- un pays ;
- un parc naturel ;
- une zone touristique.

Dans DestiMatch V2, une destination n’est pas une simple fiche descriptive. C’est un objet décisionnel.

## Objet décisionnel

Objet structuré pour aider à prendre une décision.

Une destination doit permettre de répondre à :

- pour qui est-elle pertinente ?
- à quelle période ?
- avec quel budget ?
- pour quelles envies ?
- avec quelles limites ?
- avec quel niveau de confiance ?

## Tag

Mot-clé contrôlé décrivant une destination, une intention ou une préférence.

Exemples :
- nature ;
- culture ;
- fête ;
- aventure ;
- urbain ;
- calme ;
- bord-de-mer ;
- gastronomie.

Les tags doivent être normalisés pour éviter les doublons et variantes inutiles.

## Taxonomie

Organisation contrôlée des tags et catégories.

Exemples de catégories :
- ambiance ;
- activité ;
- climat ;
- rythme ;
- culture ;
- nature ;
- confort ;
- public ;
- contrainte.

## Contrainte

Condition importante pouvant influencer ou bloquer une recommandation.

Exemples :
- budget maximum ;
- continent exclu ;
- besoin d’accessibilité ;
- niveau de sécurité minimal ;
- durée de vol maximale ;
- période fixe.

Une contrainte forte peut devenir un hard filter.

## Préférence

Élément souhaité mais non strictement obligatoire.

Exemples :
- aimer la nature ;
- préférer les villes ;
- vouloir un climat chaud ;
- aimer les destinations animées.

Une préférence influence le score, mais ne bloque pas toujours la recommandation.

## Hard Filter

Règle bloquante appliquée avant le scoring.

Si une destination échoue à un hard filter, elle ne doit pas être recommandée.

Exemples :
- budget impossible ;
- destination dans un continent exclu ;
- sécurité insuffisante pour une contrainte forte ;
- accessibilité incompatible.

## Matching

Processus qui compare une intention utilisateur avec les destinations disponibles.

Le matching produit une liste ordonnée de destinations.

## Scoring

Calcul des scores utilisés pour classer les destinations.

DestiMatch V2 sépare plusieurs scores :
- Affinity Score ;
- Context Score ;
- Evidence Score ;
- Confidence Score ;
- Final Rank Score.

## Affinity Score

Score mesurant la correspondance entre l’utilisateur, son intention et la destination.

Il répond à la question :

> Est-ce que cette destination ressemble à ce que l’utilisateur cherche ?

## Context Score

Score mesurant la pertinence d’une destination selon le contexte du voyage.

Il prend en compte :
- période ;
- saison ;
- météo ;
- affluence ;
- coût saisonnier ;
- événements ;
- contexte de sécurité si disponible.

## Evidence Score

Score mesurant la qualité des preuves sociales et qualitatives disponibles.

Il prend en compte :
- notes ;
- nombre d’avis ;
- fraîcheur des avis ;
- cohérence des retours ;
- signaux issus de l’analyse IA.

## Confidence Score

Score mesurant le niveau de confiance dans la recommandation.

Il dépend de :
- la complétude des données ;
- la fraîcheur des données ;
- la qualité des sources ;
- la quantité d’avis ;
- la cohérence des signaux.

## Final Rank Score

Score interne utilisé pour classer les destinations.

Il combine les autres scores selon une version donnée du moteur de scoring.

## Explication de recommandation

Texte ou structure qui explique pourquoi une destination est proposée.

Une bonne explication doit inclure :
- les points forts ;
- les compromis ;
- les alertes ;
- le niveau de confiance.

## Feedback utilisateur

Réaction explicite de l’utilisateur à une recommandation.

Exemples :
- j’aime ;
- sauvegarder ;
- pas mon style ;
- trop cher ;
- trop touristique ;
- mauvaise période ;
- cacher.

Ces feedbacks servent à améliorer les recommandations futures.

## Wishlist

Liste de destinations sauvegardées par l’utilisateur.

La wishlist représente un signal fort d’intérêt.

## Avis

Retour écrit et/ou noté par un utilisateur sur une destination.

Un avis peut être analysé par IA, mais il doit rester traçable.

## Analyse IA d’avis

Traitement d’un avis par un modèle IA pour extraire des signaux structurés.

Exemples :
- sentiment sur la propreté ;
- sentiment sur le prix ;
- sentiment sur l’ambiance ;
- mots-clés ;
- niveau de confiance.

L’analyse IA doit être versionnée et auditable.

## Version de scoring

Version précise des règles et pondérations utilisées par le moteur de recommandation.

Chaque recommandation doit pouvoir être reliée à une version de scoring.

## Data Quality Score

Score mesurant la qualité des données disponibles pour une destination.

Il peut dépendre de :
- complétude ;
- fraîcheur ;
- sources ;
- cohérence ;
- nombre d’avis ;
- contexte mensuel disponible.

## Shortlist

Liste courte de destinations recommandées.

La V1 doit privilégier une shortlist limitée plutôt qu’une longue liste difficile à comparer.

## Principe général

Chaque terme métier doit avoir un sens clair avant d’être traduit en code.
