#!/usr/bin/env python3
"""Local development only. Never deploy the local settings or keys."""
import json
import os
from pathlib import Path
import sys


def plan(root, settings, mode, arguments, inherited):
    if settings.is_symlink() or not (settings / 'runtime.json').is_file():
        raise RuntimeError('Configuration locale absente ou chemin inattendu.')
    runtime = settings / 'runtime.json'
    if runtime.stat().st_mode & 0o077:
        raise RuntimeError('runtime.json doit rester accessible au propriétaire seulement (0600).')
    data = json.loads(runtime.read_text(encoding='utf-8'))
    if data.get('version') != 1 or data.get('purpose') != 'local-only' or data.get('repo') != str(root):
        raise RuntimeError('Configuration liée à un autre dossier ou usage non local.')
    values = data['environment']
    jdbc = 'jdbc:postgresql://127.0.0.1:5433/capenvia_local'
    if values.get('DB_JDBC_URL') != jdbc or values.get('QUARKUS_DATASOURCE_JDBC_URL') != jdbc:
        raise RuntimeError('La cible PostgreSQL locale attendue a été modifiée.')
    if values.get('JWT_PRIVATE_KEY_LOCATION') != (settings / 'jwt/privateKey.pem').as_uri() or values.get('JWT_PUBLIC_KEY_LOCATION') != (settings / 'jwt/publicKey.pem').as_uri():
        raise RuntimeError('Les clés ne correspondent pas aux clés locales séparées.')
    prefixes = ('GIT_', 'DB_', 'JWT_', 'QUARKUS_', 'SMALLRYE_', 'MP_JWT_', 'NEXT_PUBLIC_', 'DESTIMATCH_', 'GEMINI_', 'POSTGRES_', 'DOCKER_')
    omitted = {'PORT', 'JAVA_TOOL_OPTIONS', '_JAVA_OPTIONS', 'JDK_JAVA_OPTIONS', 'MAVEN_OPTS', 'PGPASSWORD'}
    env = {key: value for key, value in inherited.items() if key not in omitted and not key.startswith(prefixes)}
    env.update(values)
    if mode in ('backend', 'frontend'):
        if not arguments:
            raise RuntimeError('Indiquer une commande après backend ou frontend.')
        cwd = root / ('backend' if mode == 'backend' else 'frontend/web')
        if mode == 'frontend':
            env['PORT'] = '3001'
        return cwd, arguments, env
    if mode == 'db':
        if not arguments or arguments[0] not in {'up', 'ps', 'logs', 'stop', 'config', 'exec'}:
            raise RuntimeError('Sous-commandes DB permises : up, ps, logs, stop, config, exec. Aucune suppression automatique.')
        forbidden = {'-p', '--project-name', '-f', '--file', '--project-directory', '--env-file', '--context', '--host'}
        if any(arg.split('=', 1)[0] in forbidden for arg in arguments):
            raise RuntimeError('Ne pas remplacer le projet, le fichier ou le moteur Docker local.')
        if arguments[0] == 'config' and '--quiet' not in arguments:
            raise RuntimeError('Utiliser config --quiet pour ne pas afficher le mot de passe résolu.')
        command = ['docker', '--host', 'unix:///var/run/docker.sock', 'compose', '--project-name', 'capenvia-local', '--file', str(root / 'infra/compose/docker-compose.yml'), *arguments]
        return root, command, env
    raise RuntimeError('Modes disponibles : backend, frontend, db.')


if __name__ == '__main__':
    try:
        if len(sys.argv) < 2:
            raise RuntimeError('Usage : python3 scripts/capenvia-local.py backend|frontend|db COMMANDE...')
        root = Path(__file__).resolve().parents[1]
        settings = Path.home() / '.config/capenvia-local'
        cwd, command, env = plan(root, settings, sys.argv[1], sys.argv[2:], os.environ)
        os.chdir(cwd)
        os.execvpe(command[0], command, env)
    except (RuntimeError, OSError, KeyError, ValueError) as error:
        raise SystemExit('ARRÊT : ' + str(error))
