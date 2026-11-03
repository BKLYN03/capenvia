# Frontend CapEnvia

Interface web de CapEnvia : décrire son projet de voyage, comprendre les recommandations, explorer les destinations, conserver ses idées et comparer ses favoris.

L’interface présente les scores et leurs explications ; le calcul métier appartient au backend.

## Stack

- Next.js 16 et React 19, avec App Router.
- TypeScript.
- Tailwind CSS et composants UI basés sur Radix.
- MapLibre GL JS pour le rendu des cartes.
- Tests de régression Node dans `scripts/`.

Le gestionnaire de paquets utilisé est **npm**, avec `package-lock.json`. Installer les dépendances avec `npm ci` pour respecter le lock.

## Organisation

```text
frontend/web/
├── app/                 # Pages, layouts et routes serveur Next.js
├── components/          # Composants partagés et cartes
├── lib/                 # API, formats, logique de présentation et géographie
├── public/              # Marque, illustrations et ressources statiques
├── scripts/             # Tests de régression
├── next.config.ts
└── package-lock.json
```

Les principaux parcours couvrent le catalogue, les fiches de destination, les préférences de voyage, les résultats de recommandation, les guides, l’espace utilisateur et l’administration. Leur présence dans le code ou dans le build ne signifie pas que chaque parcours a été testé de bout en bout.

## Environnement local documenté

Les commandes ci-dessous sont à lancer **depuis la racine du dépôt CapEnvia**. Le lanceur se place dans `frontend/web/` et charge la configuration locale privée.

Prérequis : Node.js/npm, Python 3 et une configuration locale déjà préparée. Node.js 24 est utilisé pour le parcours de tests Node du projet.

Le lanceur ne crée ni `~/.config/capenvia-local/runtime.json`, ni les autres éléments privés du développement local. Un nouveau clone exige leur préparation préalable ; ne pas copier les secrets d’un autre environnement. Voir le [guide local](../../docs/capenvia-local.md).

| Élément | Adresse locale |
| --- | --- |
| Interface | `http://127.0.0.1:3001` |
| API | `http://127.0.0.1:8081` |

Dans ce parcours, utiliser `127.0.0.1` et non l’ancien couple `localhost:3000` / `localhost:8080`.

## Installer et développer

Installation :

```bash
python3 scripts/capenvia-local.py frontend npm ci
```

Serveur de développement :

```bash
python3 scripts/capenvia-local.py frontend npm run dev -- --hostname 127.0.0.1 --port 3001
```

L’API doit être active sur l’adresse configurée pour les parcours qui chargent des données. Ne pas démarrer simultanément le serveur de développement et le serveur de production sur le même port.

## Vérifier le frontend

Depuis la racine du dépôt :

```bash
python3 scripts/capenvia-local.py frontend sh -c 'node --test scripts/*.test.mjs'
python3 scripts/capenvia-local.py frontend npm run lint
python3 scripts/capenvia-local.py frontend npx --no-install tsc --noEmit
python3 scripts/capenvia-local.py frontend npm run build
python3 scripts/capenvia-local.py frontend npm audit --omit=dev
```

Le `sh -c` fait développer le glob des tests dans le répertoire frontend choisi par le lanceur.

Les tests couvrent notamment les budgets et conversions de référence, les libellés, les photos et crédits autorisés, les cartes, la reprise d’état, la marque et les liens de transport. Ce sont des tests de logique et des garde-fous de régression, pas une recette navigateur complète.

Pour l’instantané initial : 146 tests Node réussis, TypeScript et build réussis, ESLint sans erreur avec un avertissement. Les avertissements Node relatifs aux modules ou à l’effacement de types n’ont pas bloqué cette exécution ; ils ne justifient pas à eux seuls de changer globalement le type des modules du projet.

L’audit hors développement était à zéro lors du contrôle initial, mais l’audit complet conservait des alertes modérées de développement. Un avertissement de script d’installation pour `unrs-resolver` était également présent. Ne pas lancer `npm audit fix --force` ni approuver automatiquement des scripts pour masquer ces avertissements.

## Construire et lancer la version optimisée

Arrêter le serveur frontend avant sa reconstruction :

```bash
python3 scripts/capenvia-local.py frontend npm run build
```

Puis lancer le résultat :

```bash
python3 scripts/capenvia-local.py frontend npm run start -- --hostname 127.0.0.1 --port 3001
```

`npm run start` ne construit pas l’application : il utilise le build existant.

## Configuration publique

| Variable | Rôle dans le parcours actuel |
| --- | --- |
| `NEXT_PUBLIC_API_BASE_URL` | Adresse de l’API, ici `http://127.0.0.1:8081` |
| `NEXT_PUBLIC_MAP_STYLE_URL` | URL du style MapLibre, à configurer explicitement |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | Réglage du service Google encore utilisé pour le géocodage, distinct du rendu MapLibre |

Le fichier `frontend/web/.env.local` est ignoré par Git. Dans le parcours avec le lanceur, les variables qu’il injecte depuis la configuration privée prennent le dessus sur celles du fichier `.env.local`. Ne pas modifier uniquement ce fichier en supposant que cela remplace les valeurs injectées.

Les variables `NEXT_PUBLIC_*` sont publiques : ne jamais y placer un mot de passe de base, une clé privée JWT ou une clé serveur Gemini.

Leurs valeurs destinées au navigateur sont intégrées lors du build. Après un changement d’API ou de réglage public pour un environnement cible, reconstruire l’application avec les bonnes valeurs ; le build local ne devient pas un build distant en le copiant tel quel.

### Cartographie et géolocalisation

Dans la configuration locale préparée, l’URL de style et la clé Google sont vides. Les services cartographiques externes ne sont donc pas validés par le seul succès du build.

Le fond de carte MapLibre doit être configuré volontairement, avec ses attributions, ses restrictions d’origine et ses conditions d’utilisation. Ne pas ajouter un fournisseur de démonstration ou un repli externe automatique.

La géolocalisation est facultative et déclenchée à la demande. Les distances affichées sont approximatives, à vol d’oiseau ; elles ne constituent ni un itinéraire ni une estimation de durée ou de prix.

## Limites de présentation

- Conserver la distinction entre raisons favorables et réserves, notamment quand les avis sont insuffisants.
- Ne pas présenter le score comme une garantie.
- Garder visibles les limites des budgets et des conversions indicatives, hors transport aller-retour.
- Préserver la validation des images, des crédits et des liens externes.

Le nom public est CapEnvia ; certains identifiants techniques et de compatibilité restent ceux de DestiMatch. Ne pas renommer les clés de stockage ou les identifiants de session sans examiner la compatibilité.

## Déploiement

Aucun hébergeur n’est imposé par ce README. La mise en ligne de la nouvelle version reste à préparer : URL d’API accessible, configuration publique au build, CORS, secrets serveur et recette en fonctionnement.

Pour la présentation du produit et la situation générale, voir le [README principal](../../README.md). Pour lancer et configurer l’API, voir le [README backend](../../backend/README.md).
