window.AcademicPractice = (function () {
  'use strict';
  const PAGE = 35;
  const selected = new Set();
  let visible = PAGE;
  let results = [];
  let onStart;
  let currentPassage;
  let lastStudyWord = '';
  const dictionary = new Map((window.AcademicVocabulary || []).map((word) => [word.word, word]));
  const $ = (id) => document.getElementById(id);
  const bank = () => (window.AcademicVocabulary || []).filter((w) => !w.exams || w.exams.includes($('vocab-exam').value));
  const filtered = () => {
    const query = $('vocab-search').value.trim().toLowerCase();
    const topic = $('vocab-topic').value;
    const category = $('vocab-category').value;
    const difficulty = $('vocab-difficulty').value;
    return bank().filter((w) => (!topic || w.topic === topic) && (!category || w.category === category)
      && (!difficulty || w.difficulty === difficulty)
      && (!query || (w.word + ' ' + w.meaning).toLowerCase().includes(query)));
  };
  const element = (tag, className, text) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text) el.textContent = text;
    return el;
  };
  function updateFilters() {
    for (const [id, key, label] of [['vocab-topic', 'topic', 'All topics'], ['vocab-category', 'category', 'All categories']]) {
      const select = $(id);
      const previous = select.value;
      select.replaceChildren(new Option(label, ''));
      [...new Set(bank().map((w) => w[key]))].sort().forEach((value) => select.add(new Option(value, value)));
      if ([...select.options].some((o) => o.value === previous)) select.value = previous;
    }
  }
  function updateSummary() {
    const source = $('vocab-source').value;
    const category = $('vocab-category').value;
    const count = source === 'selected' ? selected.size
      : source === 'category' ? (category ? bank().filter((w) => w.category === category).length : 0)
      : Math.min(Number($('vocab-count').value), results.length);
    $('vocab-count-label').hidden = source !== 'random';
    $('vocab-summary').textContent = source === 'category' && !category ? 'Choose a category above.'
      : source === 'selected' && !count ? 'Select words from the list.'
      : count + ' words ready' + (source === 'category' ? ' from the full category' : '');
    $('start-vocabulary').disabled = count === 0;
    $('vocab-results').textContent = results.length + ' results · ' + selected.size + ' selected';
  }
  function appendCredit(credit, word) {
    if (word.exampleSource === 'tatoeba') {
      const link = element('a', '', 'Tatoeba · ' + word.author);
      link.href = 'https://tatoeba.org/en/sentences/show/' + encodeURIComponent(word.sentenceId);
      link.target = '_blank';
      link.rel = 'noopener';
      const license = element('a', '', 'CC BY 2.0 FR');
      license.href = 'https://creativecommons.org/licenses/by/2.0/fr/';
      license.target = '_blank';
      license.rel = 'noopener';
      credit.append(link, ' · ', license);
    } else if (word.exampleSource === 'wordnet') {
      const link = element('a', '', 'WordNet license');
      link.href = './vocabulary/WORDNET-LICENSE.txt';
      credit.append(link);
    } else if (word.exampleSource === 'englishcue') {
      const link = element('a', '', 'EnglishCue · CC BY 4.0');
      link.href = word.sourceUrl || 'https://englishcue.app/datasets/english-vocabulary-by-topic';
      link.target = '_blank';
      link.rel = 'noopener';
      credit.append(link);
    } else credit.textContent = 'Practice example';
  }
  function updateStudy(text, typed, active) {
    const panel = $('vocab-study');
    panel.hidden = !active;
    if (!active) { lastStudyWord = ''; return; }
    if (!panel.open) return;
    const index = Math.min(typed.length, text.length);
    const before = text.slice(0, index).match(/[a-z]+$/i)?.[0] || '';
    const after = text.slice(index).match(/^[a-z]+/i)?.[0] || '';
    const key = (before + after).toLowerCase();
    if (key === lastStudyWord) return;
    lastStudyWord = key;
    const content = $('vocab-study-content');
    const word = dictionary.get(key);
    content.replaceChildren();
    if (!word) return;
    content.append(element('p', 'vocab-entry__word', word.word + ' · ' + word.part),
      element('p', '', word.meaning), element('p', '', word.example));
    const credit = element('p', 'vocab-entry__source');
    appendCredit(credit, word);
    content.append(credit);
  }
  function render() {
    results = filtered();
    const list = $('vocab-list');
    list.replaceChildren();
    for (const word of results.slice(0, visible)) {
      const row = element('article', 'vocab-entry');
      const label = element('label', 'vocab-entry__label');
      const check = element('input');
      check.type = 'checkbox';
      check.checked = selected.has(word.word);
      check.addEventListener('change', () => {
        if (check.checked) selected.add(word.word);
        else selected.delete(word.word);
        $('vocab-source').value = 'selected';
        updateSummary();
      });
      label.append(check, element('span', 'vocab-entry__word', word.word),
        element('span', 'vocab-entry__meta', word.part + ' · ' + word.topic + ' · ' + word.difficulty + (word.cefrLevel ? ' · CEFR ' + word.cefrLevel : '')));
      const meaning = element('p', 'vocab-entry__meaning', word.meaning);
      const details = element('details');
      details.append(element('summary', '', 'Example sentence'), element('p', '', word.example));
      const credit = element('p', 'vocab-entry__source');
      appendCredit(credit, word);
      details.append(credit);
      row.append(label, meaning, details);
      list.append(row);
    }
    if (!results.length) list.append(element('p', 'vocab-entry__meaning', 'No words match. Try clearing a filter.'));
    $('vocab-more').hidden = visible >= results.length;
    updateSummary();
  }
  function resetView() { visible = PAGE; render(); }
  function sample(items, count) {
    const copy = items.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, count);
  }
  function init(start, passage) {
    onStart = start;
    currentPassage = passage;
    $('vocab-study').addEventListener('toggle', () => {
      lastStudyWord = '';
      if (currentPassage) updateStudy(...currentPassage());
    });
    const dialog = $('vocab-browser');
    $('open-vocabulary').addEventListener('click', () => {
      updateFilters();
      resetView();
      dialog.showModal();
      $('vocab-search').focus();
    });
    $('close-vocabulary').addEventListener('click', () => dialog.close());
    $('vocab-exam').addEventListener('change', () => {
      const allowed = new Set(bank().map((w) => w.word));
      for (const word of selected) if (!allowed.has(word)) selected.delete(word);
      updateFilters();
      resetView();
    });
    for (const id of ['vocab-topic', 'vocab-category', 'vocab-difficulty']) $(id).addEventListener('change', resetView);
    $('vocab-search').addEventListener('input', resetView);
    $('vocab-more').addEventListener('click', () => { visible += PAGE; render(); });
    $('vocab-select-filtered').addEventListener('click', () => {
      results.forEach((w) => selected.add(w.word));
      $('vocab-source').value = 'selected';
      render();
    });
    $('vocab-clear-filtered').addEventListener('click', () => {
      results.forEach((w) => selected.delete(w.word));
      render();
    });
    $('vocab-clear-all').addEventListener('click', () => { selected.clear(); render(); });
    $('vocab-source').addEventListener('change', updateSummary);
    $('vocab-count').addEventListener('change', updateSummary);
    $('start-vocabulary').addEventListener('click', () => {
      const source = $('vocab-source').value;
      const words = source === 'selected' ? [...selected]
        : source === 'category' ? bank().filter((w) => w.category === $('vocab-category').value).map((w) => w.word)
        : sample(results, Number($('vocab-count').value)).map((w) => w.word);
      if (!words.length) return;
      dialog.close();
      onStart($('vocab-exam').value, words);
    });
  }
  return { init, updateStudy };
})();
