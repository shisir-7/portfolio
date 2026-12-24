# Academic vocabulary library

The offline library in `js/academic-vocabulary.js` supports IELTS Academic and PTE Academic practice. It includes shared academic words, topic vocabulary and original examples for common task language. It is not an official exam question bank. Difficulty labels are approximate practice levels.

## Sources and credits

- Charles Browne, Brent Culligan and Joseph Phillips, [New Academic Word List](https://www.newgeneralservicelist.com/new-academic-word-list), CC BY-SA 4.0. The source headwords are in `sources/nawl.csv`.
- Charles Browne, Brent Culligan and Joseph Phillips, [New General Service List](https://www.newgeneralservicelist.com/new-general-service-list), CC BY-SA 4.0. The source headwords are in `sources/ngsl.csv`.
- [Princeton WordNet](https://wordnet.princeton.edu/license-and-commercial-use), WordNet 3.0. The license and copyright notice are in `WORDNET-LICENSE.txt`. Definitions and examples have been selected and formatted for display.
- [Tatoeba](https://tatoeba.org/en/downloads), CC BY 2.0 FR. Each example links to its sentence and contributor in the browser.
- The topic and task examples in `sources/topic-terms.txt` and `sources/exam-terms.json` were written for this app.
- EnglishCue, [English vocabulary by topic and level dataset](https://englishcue.app/datasets/english-vocabulary-by-topic), 2,525 entries, CC BY 4.0. Missing entries are merged into the library with topic, CEFR level, meaning, example, and source link preserved. The full source JSON is retained locally and omitted as a duplicate from production builds.
- Sergei Jegorov’s EnglishLeo exam vocabulary PDF was consulted to identify missing terms. Only headwords independently present in NAWL or in the academic portion of NGSL were retained. The PDF and its definitions and examples are excluded from the public build. New examples in `sources/supplement-examples.txt` were written for this app.
- `sources/supplement-exclusions.txt` records words already found in the live typing test’s English word pools when the supplement was imported.

The derived vocabulary data includes both CC BY-SA 4.0 NAWL material and CC BY 4.0 EnglishCue material. Original source terms and per-entry attribution are retained.

## Rebuild the data

From the project root, run `python scripts/build-academic-vocabulary.py --download`. This downloads the WordNet and Tatoeba archives into a temporary directory. Existing archives can be supplied with `--wordnet PATH --examples PATH`. The generated browser data is checked in and works without network access.

The earlier IELTS and PTE text lists remain in their folders as source material. The current practice interface uses the academic library.

To rebuild missing entries from the NAWL and NGSL sources with dictionary meanings and examples, run `python scripts/build-academic-vocabulary.py --download --supplement-only`. This downloads WordNet and Tatoeba exports into a temporary directory. `python scripts/merge-vocabulary-supplement.py` adds the original examples without downloading archives. After updating the EnglishCue source JSON, run `python scripts/merge-englishcue-vocabulary.py` to add new entries absent from the library and the typing test's English word pools.
