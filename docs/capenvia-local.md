# Développement local CapEnvia

Le parcours standard utilise les commandes habituelles, sans lanceur :

- PostgreSQL : `localhost:5432`, base et utilisateur `capenvia`.
- API Quarkus : `http://localhost:8080`.
- Interface Next.js : `http://localhost:3000`.
- Mailpit local : SMTP `localhost:1025` ; interface de capture `http://localhost:8025`. Les e-mails sont capturés et ne sont pas transmis aux destinataires.

## Démarrer les services

Depuis la racine du dépôt, démarrer la base et Mailpit :

```bash
docker compose -f infra/compose/docker-compose.yml up -d postgres mailpit
```

Dans un premier terminal, lancer le backend :

```bash
cd backend
./mvnw quarkus:dev
```

Dans un second terminal, lancer le frontend :

```bash
cd frontend/web
npm run dev
```

L’application Quarkus applique les migrations Flyway au démarrage. Par défaut, son profil `dev` envoie les e-mails au serveur SMTP local de Mailpit (le mode mail simulé est désactivé), sans identifiants SMTP ni TLS. Ouvrir `http://localhost:8025` pour les consulter. Mailpit est une boîte de test : il ne transmet pas les messages aux vraies adresses e-mail.

Pour essayer EmailJS, renseigner les variables `PASSWORD_RESET_EMAIL_PROVIDER`, `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, `EMAILJS_PUBLIC_KEY` et `EMAILJS_PRIVATE_KEY` dans `backend/.env`. Quarkus charge ce fichier au lancement depuis le répertoire `backend/` ; il n’est pas nécessaire de refaire des `export` à chaque terminal. Un modèle sans secrets est fourni dans `backend/.env.example`. Le modèle EmailJS doit utiliser `{{to_email}}` comme destinataire et `{{reset_url}}` dans son contenu. Garder la clé privée hors du dépôt et désactiver l’historique des variables du modèle afin de ne pas conserver le lien contenant le jeton de réinitialisation. Les identifiants ne sont pas nécessaires pour le mode Mailpit par défaut.

Le fichier `frontend/web/.env.local` est ignoré par Git ; il doit contenir `NEXT_PUBLIC_API_BASE_URL=http://localhost:8080`. Après modification, redémarrer le serveur Next.js.
