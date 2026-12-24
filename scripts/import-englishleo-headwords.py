"""Find missing academic headwords using the local EnglishLeo PDF as a reference.

Requires pypdf. Only headwords independently present in NAWL, or in NGSL
and the book's academic units, are retained. No definitions or examples
are copied from the PDF.
"""
import argparse
import csv
import json
import re
from pathlib import Path
from pypdf import PdfReader

root = Path(__file__).resolve().parent.parent / 'apps/typing'
sources = root / 'vocabulary/sources'
parser = argparse.ArgumentParser()
parser.add_argument('--pdf', type=Path, default=root / 'vocabulary/ielts/englishleo-exam-vocabulary-b2-c1-en.pdf')
args = parser.parse_args()
def heads(name):
    with (sources / (name + '.csv')).open(encoding='utf-8-sig', errors='replace', newline='') as file:
        return {row[0].strip().lower() for row in csv.reader(file) if row}

academic, general = heads('nawl'), heads('ngsl')
excluded = set((sources / 'supplement-exclusions.txt').read_text(encoding='utf-8').split())
current = json.loads((root / 'js/academic-vocabulary.js').read_text(encoding='utf-8').split(' = ', 1)[1][:-2])
existing = {entry['word'] for entry in current}
output = sources / 'supplement-words.txt'
previous = {}
if output.exists():
    for line in output.read_text(encoding='utf-8').splitlines():
        if line:
            word, part, level, source = line.split('|')
            previous[word] = (part, level, source)
pattern = re.compile(r'^([a-z]+)\s*\|\s*(noun|verb|adjective|adverb|preposition|conjunction)$', re.I)
unit = 0
for page in PdfReader(args.pdf).pages:
    text = page.extract_text() or ''
    heading = re.search(r'^Unit (\d+)\s*$', text, re.M)
    if heading:
        unit = int(heading.group(1))
    if not 1 <= unit <= 44:
        continue
    for line in text.splitlines():
        match = pattern.fullmatch(line.strip())
        if not match:
            continue
        word, part = match.group(1).lower(), match.group(2).lower()
        if word in existing or word in previous or word in excluded:
            continue
        source = 'nawl' if word in academic else 'ngsl' if unit >= 25 and word in general else None
        if source:
            previous[word] = (part, 'advanced' if unit >= 25 else 'intermediate', source)
output.write_text(''.join('|'.join((word, *values)) + '\n' for word, values in sorted(previous.items())), encoding='utf-8')
print(f'{len(previous)} independently listed headwords saved')
