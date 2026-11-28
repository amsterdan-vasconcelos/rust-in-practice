#!/usr/bin/env python3
"""Reconstroi os blocos das aulas em /tmp e verifica cada checkpoint, sem editar src/."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import tempfile


def run(command, cwd, env=None):
    result = subprocess.run(command, cwd=cwd, env=env, text=True, capture_output=True)
    if result.returncode:
        raise RuntimeError('Falha: ' + ' '.join(command) + '\n' + result.stdout + result.stderr)
    return result.stdout + result.stderr


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--offline', action='store_true', help='Usa somente dependências já disponíveis no cache do Cargo.')
    parser.add_argument('--target-dir', type=Path, help='Diretório opcional para reaproveitar a compilação entre execuções.')
    parser.add_argument('--project-root', type=Path, help='Raiz da API 01 de referência (padrão: practice/axum/tasks-api no repositório).')
    parser.add_argument('--until', help='Último ID de aula a verificar, incluindo os pré-requisitos.')
    args = parser.parse_args()
    site = Path(__file__).resolve().parents[1]
    scripts = site / 'scripts'
    project = (args.project_root or site.parent / 'practice' / 'axum' / 'tasks-api').resolve()
    lessons = json.loads(run(['node', 'read-api-01-checkpoints.mjs'], scripts))
    baseline = json.loads((scripts / 'api-01-baseline.json').read_text())
    for entry in baseline['files']:
        original = project / entry['path']
        if not original.is_file() or hashlib.sha256(original.read_bytes()).hexdigest() != entry['sha256']:
            raise RuntimeError(f"A API de origem diverge da base documentada: {entry['path']}. Revise a documentação e a atualização do baseline antes de verificar as aulas.")
    known_ids = {lesson['id'] for lesson in lessons}
    if args.until and args.until not in known_ids:
        parser.error('--until não corresponde a uma aula de course.ts')
    with tempfile.TemporaryDirectory(prefix='api01-lesson-replay-') as temp:
        work = Path(temp)
        target = (args.target_dir.resolve() if args.target_dir else work / 'target')
        cargo_flags = ['--manifest-path', str(work / 'Cargo.toml'), '--target-dir', str(target)]
        if args.offline:
            cargo_flags.append('--offline')
        for index, lesson in enumerate(lessons):
            if lesson['id'] == 'setup':
                if lesson['files'] or lesson['expectedTests']:
                    raise RuntimeError('A aula de ambiente não deve ter arquivos de projeto nem testes.')
                print('setup: aula de ambiente, sem checkpoint Rust', flush=True)
                if args.until == lesson['id']:
                    break
                continue
            for name, contents in lesson['files']:
                relative = Path(name)
                if relative.is_absolute() or '..' in relative.parts:
                    raise RuntimeError(f'Caminho de arquivo inválido: {name}')
                output = work / relative
                output.parent.mkdir(parents=True, exist_ok=True)
                output.write_text(contents)
            if index == len(lessons) - 2:
                # A etapa completa usa o lockfile congelado da API real.
                shutil.copy2(project / 'Cargo.lock', work / 'Cargo.lock')
            run(['cargo', 'fmt', '--manifest-path', str(work / 'Cargo.toml'), '--check'], work)
            output = run(['cargo', 'test', '--quiet', *cargo_flags], work)
            results = re.findall(r'test result: ok\. (\d+) passed;', output)
            actual = sum(map(int, results))
            if not results or actual != lesson['expectedTests']:
                raise RuntimeError(f"{lesson['id']}: esperados {lesson['expectedTests']}, encontrados {actual}\n{output}")
            print(f"{lesson['id']}: {actual} testes OK", flush=True)
            if index == len(lessons) - 1:
                env = dict(os.environ)
                # Cargo 1.99.1: trata avisos como falhas sem introduzir flags rustc no cache.
                env['CARGO_BUILD_WARNINGS'] = 'deny'
                run(['cargo', 'clippy', '--all-targets', *cargo_flags], work, env)
                print('Clippy final: sem avisos', flush=True)
            if args.until == lesson['id']:
                break
        if not args.until or args.until == lessons[-1]['id']:
            for entry in baseline['files']:
                name = entry['path']
                if name == 'Cargo.lock':
                    continue
                actual = hashlib.sha256((work / name).read_bytes()).hexdigest()
                if actual != entry['sha256']:
                    raise RuntimeError(f'O checkpoint final diverge da base documentada: {name}')
            print('Checkpoint final: fontes e Cargo.toml idênticos à API 01 documentada', flush=True)


if __name__ == '__main__':
    try:
        main()
    except (RuntimeError, OSError) as error:
        raise SystemExit(str(error))
