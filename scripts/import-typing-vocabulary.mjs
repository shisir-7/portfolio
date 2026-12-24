import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../apps/typing/vocabulary');
const readWords = (name) => {
  const csv = fs.readFileSync(path.join(root, 'sources', `${name}.csv`), 'utf8');
  return [...new Set(csv.replace(/^\uFEFF/, '').toLowerCase().split(/[\s,]+/)
    .filter((word) => /^[a-z]+$/.test(word)))];
};
const lists = { academic: readWords('nawl'), everyday: readWords('ngsl'), workplace: readWords('bsl') };
for (const [exam, categories] of Object.entries({ ielts: ['academic', 'everyday'], pte: ['academic', 'everyday', 'workplace'] })) {
  const folder = path.join(root, exam);
  fs.mkdirSync(folder, { recursive: true });
  const bank = Object.fromEntries(categories.map((category) => [category, lists[category]]));
  for (const [category, words] of Object.entries(bank)) {
    fs.writeFileSync(path.join(folder, `${category}.txt`), words.join('\n') + '\n');
  }
  fs.writeFileSync(path.join(folder, 'words.js'),
    `window.TypingVocabulary = window.TypingVocabulary || {};\nwindow.TypingVocabulary.${exam} = ${JSON.stringify(bank)};\n`);
  process.stdout.write(`${exam}: ${new Set(Object.values(bank).flat()).size} unique words\n`);
}
