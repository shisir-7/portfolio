"""Add original examples for missing, independently listed academic headwords."""
import json
from pathlib import Path

root = Path(__file__).resolve().parent.parent / 'apps/typing'
sources = root / 'vocabulary/sources'
target = root / 'js/academic-vocabulary.js'
entries = {w['word']: w for w in json.loads(target.read_text(encoding='utf-8').split(' = ', 1)[1][:-2])}
headwords = {}
for line in (sources / 'supplement-words.txt').read_text(encoding='utf-8').splitlines():
    word, part, level, source = line.split('|')
    headwords[word] = (part, level, source)
before = len(entries)
for word in (sources / 'supplement-exclusions.txt').read_text(encoding='utf-8').split():
    entries.pop(word, None)
topic = ''
for line in (sources / 'supplement-examples.txt').read_text(encoding='utf-8').splitlines():
    if line.startswith('[') and line.endswith(']'):
        topic = line[1:-1]
    elif line:
        word, meaning, example = line.split('|')
        if word not in headwords or word in entries:
            continue
        part, level, source = headwords[word]
        category = topic if topic in ('Research and analysis', 'Language and communication') else 'Subject vocabulary' if topic != 'General academic' else 'Academic language'
        entries[word] = dict(word=word, meaning=meaning, example=example, part=part,
                             difficulty=level, topic=topic, category=category,
                             exampleSource='editorial', sourceList=source)
data = sorted(entries.values(), key=lambda item: item['word'])
target.write_text('window.AcademicVocabulary = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8')
print(f'Library updated from {before} to {len(data)} entries')
