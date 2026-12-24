"""Build the offline vocabulary library from WordNet and Tatoeba exports.

Run with --download to fetch the source archives into a temporary directory,
or provide --wordnet and --examples paths to existing archives.
"""
import argparse
import bz2
import csv
import json
import math
import re
import tempfile
import urllib.request
import zipfile
from pathlib import Path


def download(url, path):
    request = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 vocabulary-library-import/1.0'})
    with urllib.request.urlopen(request) as response, path.open('wb') as output:
        output.write(response.read())

root = Path(__file__).resolve().parent.parent / 'apps/typing/vocabulary'
sources = root / 'sources'
parser = argparse.ArgumentParser()
parser.add_argument('--wordnet', type=Path)
parser.add_argument('--examples', type=Path)
parser.add_argument('--download', action='store_true')
parser.add_argument('--supplement-only', action='store_true', help='Add missing supplement entries without changing existing entries')
args = parser.parse_args()
temporary = tempfile.TemporaryDirectory()
wordnet_path = args.wordnet or sources / 'wordnet.zip'
examples_path = args.examples
if args.download:
    if not wordnet_path.exists():
        wordnet_path = Path(temporary.name) / 'wordnet.zip'
        download('https://raw.githubusercontent.com/nltk/nltk_data/gh-pages/packages/corpora/wordnet.zip', wordnet_path)
    if not examples_path:
        examples_path = Path(temporary.name) / 'examples.tsv.bz2'
        download('https://downloads.tatoeba.org/exports/per_language/eng/eng_sentences_detailed.tsv.bz2', examples_path)
if not wordnet_path.exists():
    parser.error('Provide --wordnet or use --download')
topics = json.loads((sources / 'topics.json').read_text(encoding='utf-8'))
topic_for = {}
for topic, words in topics.items():
    for word in words.split():
        if re.fullmatch('[a-z]+', word):
            topic_for.setdefault(word, topic)
with (sources / 'nawl.csv').open(encoding='utf-8-sig', errors='replace', newline='') as file:
    academic = {row[0].strip().lower() for row in csv.reader(file) if row}
with (sources / 'ngsl.csv').open(encoding='cp1252', errors='replace', newline='') as file:
    general = {row[0].strip().lower() for row in csv.reader(file)
               if row and not row[0].startswith('##') and re.fullmatch('[a-z]+', row[0].strip().lower())}
supplement = {}
supplement_path = sources / 'supplement-words.txt'
if supplement_path.exists():
    for line in supplement_path.read_text(encoding='utf-8').splitlines():
        word, part, level, source = line.split('|')
        supplement[word] = dict(part=part, level=level, source=source)
target = root.parent / 'js/academic-vocabulary.js'
previous = {}
if args.supplement_only:
    previous = {item['word']: item for item in json.loads(target.read_text(encoding='utf-8').split(' = ', 1)[1][:-2])}
    for item in previous.values():
        if item.get('sourceList') == 'ngsl' and item.get('category') == 'General vocabulary':
            item['difficulty'] = 'foundation' if len(item['word']) <= 5 else 'advanced' if len(item['word']) >= 10 else 'intermediate'
    words = (academic | general | set(supplement)) - previous.keys()
else:
    words = {word for word in academic | general | set(topic_for) | set(supplement) if re.fullmatch('[a-z]+', word)}
pos_names = {'n': 'noun', 'v': 'verb', 'a': 'adjective', 's': 'adjective', 'r': 'adverb'}
excluded = re.compile(r'\b(kill|killed|murder|rape|sex|sexual|suicide|slur)\b', re.I)
stop = set('a an the of to in on or and is be for with by from at as that this it someone something person thing'.split())
finite = re.compile(r'\b(is|are|was|were|has|have|had|can|could|will|would|should|may|might|must|do|does|did|'
                    r'become|becomes|became|shows?|showed|finds?|found|makes?|made|helps?|helped|'
                    r'uses?|used|provides?|provided|suggests?|suggested|remains?|remained|'
                    r'\w+ed)\b', re.I)
def sentence_like(text):
    return bool(finite.search(text))
def tokens(text):
    return {re.sub(r'(ing|ed|s)$', '', w) for w in re.findall('[a-z]+', text.lower())
            if len(w) > 3 and w not in stop}

candidates = {}
with zipfile.ZipFile(wordnet_path) as archive:
    sense_ranks = {}
    for line in archive.read('wordnet/index.sense').decode('utf-8').splitlines():
        key, offset, number, count = line.split()
        lemma, _, sense = key.partition('%')
        if lemma in words:
            pos = {'1': 'n', '2': 'v', '3': 'a', '4': 'r', '5': 's'}[sense[0]]
            sense_ranks[(lemma, pos, offset)] = math.log1p(int(count)) * 2 - int(number) * .7
    for filename in ('data.noun', 'data.verb', 'data.adj', 'data.adv'):
        for line in archive.read('wordnet/' + filename).decode('utf-8').splitlines():
            if not line or not line[0].isdigit() or ' | ' not in line:
                continue
            fields, gloss = line.split(' | ', 1)
            fields = fields.split()
            count = int(fields[3], 16)
            lemmas = [re.sub(r'\(.*?\)$', '', fields[4 + 2 * i]).lower() for i in range(count)]
            parts = re.split(r';\s*"', gloss, maxsplit=1)
            meaning = parts[0].strip()
            if excluded.search(meaning) or len(meaning) > 220:
                continue
            examples = re.findall(r'"([^"\n]+)"', '"' + parts[1]) if len(parts) > 1 else []
            for word in set(lemmas) & words:
                matching = [s.strip() for s in examples if 6 <= len(s.split()) <= 24
                            and re.search(r'\b' + re.escape(word) + r'\b', s, re.I)
                            and not excluded.search(s) and sentence_like(s)]
                topic = topic_for.get(word, 'General academic' if word in academic else 'General English')
                category = (topic if topic in ('Research and analysis', 'Language and communication')
                            else 'Subject vocabulary' if topic not in ('General academic', 'General English')
                            else 'General vocabulary' if word in general and word not in academic else 'Academic language')
                difficulty = 'foundation' if word in topic_for and len(word) <= 7 else 'advanced' if len(word) >= 11 else 'intermediate'
                if word in supplement:
                    difficulty = supplement[word]['level']
                elif word in general and word not in academic:
                    difficulty = 'foundation' if len(word) <= 5 else 'advanced' if len(word) >= 10 else 'intermediate'
                entry = dict(word=word, meaning=meaning, part=pos_names[fields[2]],
                             topic=topic, category=category, difficulty=difficulty,
                             sourceList='nawl' if word in academic else 'ngsl' if word in general else 'topic')
                rank = sense_ranks.get((word, fields[2], fields[0]), -10)
                if word in supplement and pos_names[fields[2]] == supplement[word]['part']:
                    rank += 3
                candidates.setdefault(word, []).append((entry, matching[0] if matching else None, rank))
    (root / 'WORDNET-LICENSE.txt').write_text(archive.read('wordnet/LICENSE').decode('utf-8'), encoding='utf-8')

entries = {}
for word, senses in candidates.items():
    senses.sort(key=lambda item: item[2], reverse=True)
    for entry, example, rank in senses:
        if example and rank >= senses[0][2] - 1.8:
            example = example[0].upper() + example[1:]
            entries[word] = dict(entry, example=example if example.endswith(('.', '?', '!')) else example + '.', exampleSource='wordnet')
            break

# Match additional examples only when the sentence shares words with the sense gloss.
best = {}
if examples_path:
    remaining = {word: [(entry, tokens(entry['meaning'])) for entry, _, _ in senses[:4]]
                 for word, senses in candidates.items() if word not in entries}
    with bz2.open(examples_path, 'rt', encoding='utf-8', errors='replace') as file:
        for line in file:
            columns = line.rstrip('\n').split('\t')
            if len(columns) < 4 or columns[1] != 'eng':
                continue
            sentence = columns[2].strip()
            if not 7 <= len(sentence.split()) <= 20 or not sentence.endswith(('.', '?')):
                continue
            if excluded.search(sentence) or not sentence_like(sentence) or not re.fullmatch(r"[A-Za-z ,.'?\-]+", sentence):
                continue
            sentence_words = re.findall('[A-Za-z]+', sentence)
            if any(w[0].isupper() and w != 'I' for w in sentence_words[1:]):
                continue
            found = set(w.lower() for w in sentence_words) & remaining.keys()
            context = tokens(sentence)
            for word in found:
                for rank, (entry, gloss) in enumerate(remaining[word]):
                    overlap = len((context & gloss) - tokens(word))
                    if not overlap:
                        continue
                    score = overlap * 4 - rank - abs(len(sentence_words) - 11) * .1
                    if score > best.get(word, (-999,))[0]:
                        best[word] = (score, dict(entry, example=sentence, exampleSource='tatoeba',
                                                  sentenceId=columns[0], author=columns[3] or 'Tatoeba contributors'))
    for word, (_, entry) in best.items():
        entries[word] = entry

topic = ''
for line in (sources / 'supplement-examples.txt').read_text(encoding='utf-8').splitlines():
    if line.startswith('[') and line.endswith(']'):
        topic = line[1:-1]
    elif line:
        word, meaning, example = line.split('|')
        if word not in supplement or word in previous:
            continue
        details = supplement[word]
        category = topic if topic in ('Research and analysis', 'Language and communication') else 'Subject vocabulary' if topic != 'General academic' else 'Academic language'
        entries[word] = dict(word=word, meaning=meaning, example=example, part=details['part'],
                             difficulty=details['level'], topic=topic, category=category,
                             exampleSource='editorial', sourceList=details['source'])

if args.supplement_only:
    additions = len(entries)
    previous.update(entries)
    data = sorted(previous.values(), key=lambda item: item['word'])
    target.write_text('window.AcademicVocabulary = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8')
    print(f'Added {additions} entries; {len(data)} total')
    raise SystemExit(0)

for word, meaning, example, topic, part, difficulty, exam in json.loads((sources / 'exam-terms.json').read_text(encoding='utf-8')):
    entries[word] = dict(word=word, meaning=meaning, example=example, topic=topic, part=part,
                         difficulty=difficulty, category='Task language', exampleSource='editorial',
                         exams=['ielts', 'pte'] if exam == 'both' else [exam])
topic = ''
for line in (sources / 'topic-terms.txt').read_text(encoding='utf-8').splitlines():
    if line.startswith('[') and line.endswith(']'):
        topic = line[1:-1]
    elif line:
        word, part, difficulty, meaning, example = line.split('|')
        category = topic if topic in ('Research and analysis', 'Language and communication') else 'Subject vocabulary'
        entries[word] = dict(word=word, part=part, difficulty=difficulty, meaning=meaning, example=example,
                             topic=topic, category=category, exampleSource='editorial')
data = sorted(entries.values(), key=lambda item: item['word'])
target.write_text('window.AcademicVocabulary = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8')
print(f'Built {len(data)} academic entries')
