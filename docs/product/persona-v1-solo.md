# Persona V1 - Voyageur solo

## Décision

La V1 de DestiMatch cible d’abord le voyageur solo.

Ce choix ne signifie pas que DestiMatch ignorera les couples, les groupes d’amis, les familles ou les voyageurs business. Il signifie que la première version doit optimiser un cas d’usage clair avant d’étendre le modèle.

## Pourquoi commencer par le voyageur solo

Le voyageur solo est le meilleur persona initial parce que :

- il évite les arbitrages entre plusieurs personnes ;
- il réduit la complexité des contraintes familiales ;
- il permet de tester le moteur sur une intention individuelle ;
- il rend les explications de recommandation plus simples ;
- il sert de base extensible vers les autres personas.

## Problème principal

Le voyageur solo veut trouver une destination qui correspond à :

- son budget ;
- son style ;
- ses envies ;
- son niveau de sécurité attendu ;
- sa tolérance à l’inconfort ;
- sa période de voyage ;
- sa capacité à voyager loin ou non ;
- son envie du moment.

Le problème n’est pas seulement de choisir une destination.

Le vrai problème est de choisir une destination pertinente sans devoir comparer soi-même des dizaines de critères dispersés.

## Besoins

Le voyageur solo a besoin de :

- recommandations personnalisées ;
- explications claires ;
- signaux de sécurité ;
- estimation de budget ;
- indication de saisonnalité ;
- niveau de confiance ;
- shortlist limitée ;
- capacité à sauvegarder ou rejeter des destinations.

## Contraintes fréquentes

- budget limité ;
- incertitude sur la période ;
- peur de choisir une destination peu adaptée ;
- manque de visibilité sur la sécurité ;
- difficulté à comparer plusieurs destinations ;
- surcharge d’informations ;
- hésitation entre plusieurs styles de voyage.

## Intentions de voyage possibles

Exemples d’intentions V1 :

- se reposer ;
- découvrir une ville ;
- vivre une aventure ;
- profiter de la nature ;
- faire la fête ;
- découvrir une culture ;
- voyager à petit budget ;
- partir au soleil ;
- sortir de sa zone de confort ;
- faire un court séjour.

## Ce que le produit doit comprendre

Pour bien recommander une destination, DestiMatch doit comprendre :

- ce que l’utilisateur veut vivre ;
- ce qu’il veut éviter ;
- son budget ;
- sa flexibilité ;
- sa période ;
- ses préférences fortes ;
- ses contraintes bloquantes ;
- son niveau de tolérance au risque, à la foule et au coût.

## Ce que le produit doit produire

Pour chaque recommandation, DestiMatch doit produire :

- un score global lisible ;
- les raisons principales du match ;
- les compromis ;
- les alertes éventuelles ;
- le niveau de confiance ;
- une action possible : sauvegarder, ignorer, préciser, comparer.

## Risques à éviter

- poser trop de questions dès l’onboarding ;
- recommander trop de destinations ;
- masquer les compromis ;
- afficher un score sans explication ;
- confondre préférence et contrainte ;
- traiter le voyageur solo comme un profil unique et homogène.

## Principe UX

Le voyageur solo ne doit pas avoir l’impression de remplir un formulaire administratif.

Il doit avoir l’impression que DestiMatch l’aide à clarifier son envie.

## Extension future

Une fois le persona solo stabilisé, le modèle pourra être étendu vers :

1. Couple
2. Amis
3. Famille
4. Business

Chaque extension devra ajouter ses contraintes propres sans casser le moteur initial.
