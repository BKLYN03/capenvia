# Développement local CapEnvia

Configuration de développement uniquement ; ne pas déployer ces clés ou réglages.

- PostgreSQL 16 : 127.0.0.1:5433, base et utilisateur capenvia_local.
- Projet Compose : capenvia-local ; volume attendu capenvia-local_postgres_data.
- API : 127.0.0.1:8081 ; interface : http://127.0.0.1:3001.
- Utiliser 127.0.0.1 pour cette interface et garder l'ancienne application sur localhost afin de séparer leurs cookies de domaine.
- Mot de passe aléatoire, clés JWT neuves et sauvegardes : ~/.config/capenvia-local/ (hors Git, privés). Ne jamais envoyer ce dossier ni runtime.json.
- Les trois paramètres DB et les deux emplacements JWT sont requis par variables, sans repli vers DestiMatch ou clés embarquées.
- L'issuer et les noms techniques destimatch.* restent inchangés pour la compatibilité du code.
- Les appels IA et contexte météo sont désactivés dans ce profil local ; les clés publiques de cartes sont laissées vides. Les reconnecter séparément après vérification de leurs restrictions.

## Commandes à utiliser après le contrôle des ports, du moteur Docker local et du volume

Depuis la racine du nouveau dépôt :

```bash
python3 scripts/capenvia-local.py db config --quiet
python3 scripts/capenvia-local.py db up -d --wait
python3 scripts/capenvia-local.py backend ./mvnw test
python3 scripts/capenvia-local.py backend ./mvnw quarkus:dev
python3 scripts/capenvia-local.py frontend npm run dev -- --hostname 127.0.0.1 --port 3001
```

Ces commandes ne sont pas exécutées par la préparation. Installer les dépendances frontend depuis le lock avant son lancement.
Le lanceur retire les anciennes variables applicatives et options JVM héritées, puis charge la configuration locale protégée. Il ne modifie pas le terminal parent. Le mode DB cible uniquement le socket Docker local, sans changement de contexte global.
Ne pas utiliser `docker compose config` sans `--quiet` : il afficherait le mot de passe interpolé.
Ne pas lancer de suppression de volumes. Pas de commande `down -v` fournie.
La validation locale et les réglages de production restent des étapes distinctes.
