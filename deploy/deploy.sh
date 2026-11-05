#!/usr/bin/env bash
set -Eeuo pipefail

ROOT=/home/ec2-user/capenvia
APP="$ROOT/quarkus-app"
STAGED="$ROOT/codedeploy-stage/quarkus-app"

# Vérifications avant d'arrêter le service.
test -f "$STAGED/quarkus-run.jar"
test -f "$APP/quarkus-run.jar"
test -f "$ROOT/start.sh"
test -f "$ROOT/backend.env"

mkdir -p "$ROOT/backups"
NEXT=$(mktemp -d "$ROOT/.next-deploy-XXXXXXXX")
BACKUP=$(mktemp -d "$ROOT/backups/deploy-XXXXXXXX")

cp -a "$STAGED/." "$NEXT/"
chown -R ec2-user:ec2-user "$NEXT"

echo "Arrêt du backend..."
systemctl stop capenvia

if ! mv "$APP" "$BACKUP/quarkus-app"; then
  echo "Sauvegarde impossible. Redémarrage de l'application actuelle."
  systemctl start capenvia || true
  exit 1
fi

if ! mv "$NEXT" "$APP"; then
  echo "Installation impossible. Restauration de l'application actuelle."
  mv "$BACKUP/quarkus-app" "$APP"
  systemctl start capenvia || true
  exit 1
fi

echo "Démarrage de la nouvelle version..."
if ! systemctl start capenvia; then
  echo "Échec du démarrage. Ancienne application conservée dans $BACKUP"
  exit 1
fi

for i in $(seq 1 60); do
  if systemctl is-active --quiet capenvia &&
     curl -fsS --max-time 3 http://127.0.0.1:8080/health >/dev/null; then
    echo "Backend opérationnel. Ancienne application conservée dans $BACKUP"
    exit 0
  fi
  sleep 2
done

echo "Le backend n'a pas répondu à temps. Ancienne application conservée dans $BACKUP"
echo "Vérifier les journaux et la base avant toute restauration."
exit 1
