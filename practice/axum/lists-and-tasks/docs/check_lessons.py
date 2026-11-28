#!/usr/bin/env python3
"""Reconstrói as aulas da API 02 em diretório temporário e verifica os checkpoints."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import shutil
import subprocess
import tempfile


def run(command, cwd):
    result = subprocess.run(command, cwd=cwd, text=True, capture_output=True)
    if result.returncode:
        raise RuntimeError('Falha: ' + ' '.join(command) + '\n' + result.stdout + result.stderr)
    return result.stdout + result.stderr


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--offline', action='store_true', help='Usa apenas dependências no cache do Cargo.')
    parser.add_argument('--target-dir', type=Path, help='Reaproveita os artefatos de compilação entre checkpoints.')
    parser.add_argument('--project-root', type=Path, help='Raiz da API 02; padrão: pasta que contém docs/.')
    parser.add_argument('--until', help='Última aula a reconstruir, incluindo seus pré-requisitos.')
    args = parser.parse_args()
    docs = Path(__file__).resolve().parent
    project = (args.project_root or docs.parent).resolve()
    course = json.loads((docs / 'course.json').read_text())
    baseline = json.loads((docs / 'baseline.json').read_text())
    for entry in baseline['files']:
        path = project / entry['path']
        if not path.is_file() or hashlib.sha256(path.read_bytes()).hexdigest() != entry['sha256']:
            raise RuntimeError(f"A base documentada diverge do código atual: {entry['path']}. Atualize aulas e baseline juntos.")
    lessons = course['lessons']
    if args.until and args.until not in {lesson['id'] for lesson in lessons}:
        parser.error('--until não corresponde a uma aula de course.json')
    if course['lesson_count'] != len(lessons):
        raise RuntimeError('lesson_count diverge do número de aulas.')
    block_pattern = re.compile(r'<!-- file: ([^\n]+) -->\s*```(?:rust|sql|toml)\n(.*?)\n```', re.S)
    with tempfile.TemporaryDirectory(prefix='api02-lesson-replay-') as temporary:
        work = Path(temporary)
        target = args.target_dir.resolve() if args.target_dir else work / 'target'
        flags = ['--manifest-path', str(work / 'Cargo.toml'), '--target-dir', str(target)]
        if args.offline:
            flags.append('--offline')
        for index, lesson in enumerate(lessons):
            if lesson['order'] != index or lesson['prerequisites'] != ([lessons[index - 1]['id']] if index else []):
                raise RuntimeError(f"Ordem ou pré-requisito inválido: {lesson['id']}")
            blocks = block_pattern.findall((docs / lesson['document']).read_text())
            names = [name for name, _ in blocks]
            if len(names) != len(set(names)) or set(names) != set(lesson['files']):
                raise RuntimeError(f"Blocos incompletos ou repetidos: {lesson['id']}")
            if lesson['id'] == 'setup':
                if names or lesson['expected_tests']:
                    raise RuntimeError('A aula de ambiente não deve ter arquivos de projeto nem testes.')
                print('setup: aula de ambiente, sem checkpoint Rust', flush=True)
                if args.until == lesson['id']:
                    break
                continue
            for name, contents in blocks:
                relative = Path(name)
                if relative.is_absolute() or '..' in relative.parts:
                    raise RuntimeError(f'Caminho inválido: {name}')
                path = work / relative
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_text(contents + '\n')
            # A partir da versão completa, valide também com o lockfile congelado.
            if lesson['id'] == '10-task-http':
                shutil.copy2(project / 'Cargo.lock', work / 'Cargo.lock')
            run(['cargo', 'fmt', '--manifest-path', str(work / 'Cargo.toml'), '--check'], work)
            output = run(['cargo', 'test', '--quiet', *flags], work)
            counts = re.findall(r'test result: ok\. (\d+) passed;', output)
            actual = sum(map(int, counts))
            if not counts or actual != lesson['expected_tests']:
                raise RuntimeError(f"{lesson['id']}: esperados {lesson['expected_tests']}, encontrados {actual}\n{output}")
            print(f"{lesson['id']}: {actual} testes OK", flush=True)
            if args.until == lesson['id']:
                break
        if not args.until or args.until == lessons[-1]['id']:
            run(['cargo', 'clippy', '--all-targets', *flags, '--', '-D', 'warnings'], work)
            names_output = run(['cargo', 'test', *flags, '--', '--list'], work)
            test_names = sorted(line[:-6] for line in names_output.splitlines() if line.endswith(': test'))
            if test_names != baseline['tests']:
                raise RuntimeError('O inventário final de testes diverge do baseline.')
            for entry in baseline['files']:
                path = work / entry['path']
                if not path.exists() or hashlib.sha256(path.read_bytes()).hexdigest() != entry['sha256']:
                    raise RuntimeError(f"Checkpoint final divergente: {entry['path']}")
            print('Final: Clippy sem avisos; fontes, manifestos e nomes de testes idênticos ao baseline.', flush=True)


if __name__ == '__main__':
    try:
        main()
    except (RuntimeError, OSError) as error:
        raise SystemExit(str(error))
