"""Add missing CC BY 4.0 EnglishCue topic vocabulary to the typing library."""
import ast
import json
import re
import unicodedata
from collections import defaultdict
from pathlib import Path

root = Path(__file__).resolve().parent.parent / 'apps/typing'
sources = root / 'vocabulary/sources'
source_path = sources / 'englishcue-vocabulary.json'
typing_data_path = root / 'js/typing-data.js'
target = root / 'js/academic-vocabulary.js'

source = json.loads(source_path.read_text(encoding='utf-8'))
source_entries = source['data']
current = json.loads(target.read_text(encoding='utf-8').split(' = ', 1)[1][:-2])
typing_data = typing_data_path.read_text(encoding='utf-8')


def normalize(word):
    return unicodedata.normalize('NFKC', word).casefold().replace('’', "'").strip()


def js_string_tokens(text):
    for token in re.findall(r"'(?:\\.|[^'\\])*'|\"(?:\\.|[^\"\\])*\"", text):
        yield ast.literal_eval(token)


known = {normalize(item['word']) for item in current}
for constant in ('EN_COMMON', 'EN_RANDOM', 'EN_ADVANCED'):
    match = re.search(r'const ' + constant + r' = \((.*?)\)\.split', typing_data, re.S)
    if match:
        for chunk in js_string_tokens(match.group(1)):
            known.update(normalize(word) for word in chunk.split())

valid_word = re.compile(r"[A-Za-z]+(?:[ ,'-][A-Za-z]+)*\Z")
level_order = {'A1': 1, 'A2': 2, 'B1': 3, 'B2': 4}
candidates = defaultdict(list)
skipped = 0
for item in source_entries:
    word = item['word'].strip()
    key = normalize(word)
    if not valid_word.fullmatch(word) or key in known:
        skipped += 1
        continue
    candidates[key].append(item)

additions = []
for options in candidates.values():
    # Prefer the highest level and the fuller definition when a topic word repeats.
    item = max(options, key=lambda entry: (
        level_order.get(entry['level'], 0),
        min(len(entry.get('meaning', '')), 180),
        min(len(entry.get('example', '')), 220),
    ))
    additions.append({
        'word': item['word'],
        'meaning': item['meaning'],
        'example': item['example'],
        'part': item['part_of_speech'],
        'topic': item['topic'],
        'category': 'Topic vocabulary',
        'difficulty': {'A1': 'foundation', 'A2': 'foundation', 'B1': 'intermediate', 'B2': 'advanced'}[item['level']],
        'cefrLevel': item['level'],
        'exampleSource': 'englishcue',
        'sourceUrl': item['url'],
        'exams': ['ielts', 'pte'],
    })

merged = {normalize(item['word']): item for item in current}
for item in additions:
    merged[normalize(item['word'])] = item
data = sorted(merged.values(), key=lambda item: (normalize(item['word']), item.get('topic', '')))
target.write_text('window.AcademicVocabulary = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8')
print(f'Added {len(additions)} missing EnglishCue entries; skipped {skipped} already-listed or unsupported rows; {len(data)} total')
