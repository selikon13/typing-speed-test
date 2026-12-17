'use strict';

const TEST_SECONDS = 60;
const CHARS_PER_WORD = 5;

const $ = (id) => document.getElementById(id);
const el = {
  passage: $('passage'), plain: $('passage-plain'), text: $('passage-text'),
  input: $('input'), overlay: $('overlay'), start: $('start'), restart: $('restart'),
  wpm: $('wpm'), accuracy: $('accuracy'), time: $('time'), best: $('best'),
  test: $('test'), results: $('results'), resultsTitle: $('results-title'),
  resultsMessage: $('results-message'), resultWpm: $('result-wpm'),
  resultAccuracy: $('result-accuracy'), resultCorrect: $('result-correct'),
  resultErrors: $('result-errors'), again: $('again'), againLabel: $('again-label'),
  langToggle: $('lang-toggle'), textLang: $('text-lang'), themeToggle: $('theme-toggle'),
};

let state = 'idle';
let passage = '';
let chars = [];
let typed = '';
let errors = 0;
let startedAt = 0;
let timerId = null;
let result = null;

function setState(next) {
  state = next;
  document.body.dataset.state = next;
  el.overlay.hidden = next !== 'idle';
  el.test.hidden = next === 'finished';
  el.results.hidden = next !== 'finished';
}

function pickPassage() {
  const list = PASSAGES[settings.textLang][settings.difficulty];
  const key = `seen:${settings.textLang}:${settings.difficulty}`;
  const seen = readSeen(key).filter((index) => index < list.length);
  let fresh = [...list.keys()].filter((index) => !seen.includes(index));
  if (!fresh.length) {
    const last = seen.at(-1);
    seen.length = 0;
    fresh = [...list.keys()].filter((index) => index !== last);
  }
  const next = fresh[Math.floor(Math.random() * fresh.length)];
  store.set(key, [...seen, next].join(','));
  return list[next];
}

function newTest(nextState) {
  clearInterval(timerId);
  passage = pickPassage();
  typed = '';
  errors = 0;
  result = null;
  el.input.value = '';
  el.plain.textContent = passage;
  el.plain.lang = settings.textLang;
  el.text.lang = settings.textLang;
  chars = [...passage].map((char) => {
    const span = document.createElement('span');
    span.textContent = char;
    return span;
  });
  el.text.replaceChildren(...chars);
  setState(nextState);
  renderCursor();
  renderStats();
  renderBest();
  if (nextState === 'ready') focusInput();
}

function startTimer() {
  startedAt = performance.now();
  setState('running');
  timerId = setInterval(tick, 100);
}

function elapsedSeconds() {
  if (state !== 'running') return 0;
  const seconds = (performance.now() - startedAt) / 1000;
  return settings.mode === 'timed' ? Math.min(seconds, TEST_SECONDS) : seconds;
}

function tick() {
  if (settings.mode === 'timed' && elapsedSeconds() >= TEST_SECONDS) finish();
  else renderStats();
}

function measure() {
  let correct = 0;
  for (let i = 0; i < typed.length; i++) if (isMatch(typed[i], passage[i])) correct++;
  const total = correct + errors;
  const minutes = Math.max(elapsedSeconds(), 1) / 60;
  return {
    correct,
    errors,
    wpm: Math.round(correct / CHARS_PER_WORD / minutes),
    accuracy: total ? Math.floor((correct / total) * 100) : 100,
  };
}

function finish() {
  const key = currentBestKey();
  const previous = readBest(key);
  const stats = measure();
  clearInterval(timerId);

  let kind = 'complete';
  if (stats.correct === 0) kind = 'empty';
  else if (!previous) kind = 'baseline';
  else if (stats.wpm > previous) kind = 'record';
  if (kind === 'baseline' || kind === 'record') store.set(key, stats.wpm);

  if (kind === 'empty') stats.accuracy = 0;
  result = { ...stats, kind, key };
  setState('finished');
  renderResults();
  renderBest();
  window.scrollTo(0, 0);
  el.resultsTitle.focus({ preventScroll: true });
}

function focusInput() {
  el.input.focus({ preventScroll: true });
}

function onInput() {
  if (state !== 'ready' && state !== 'running') {
    el.input.value = typed;
    return;
  }
  if (state === 'running' && settings.mode === 'timed' && elapsedSeconds() >= TEST_SECONDS) {
    finish();
    return;
  }

  const value = el.input.value.slice(0, passage.length);
  if (value !== el.input.value) el.input.value = value;
  if (state === 'ready' && value) startTimer();

  let from = 0;
  while (from < value.length && from < typed.length && value[from] === typed[from]) from++;
  for (let i = from; i < value.length; i++) if (!isMatch(value[i], passage[i])) errors++;

  const to = Math.max(value.length, typed.length);
  typed = value;
  for (let i = from; i < to; i++) {
    chars[i].className = i >= typed.length ? '' : isMatch(typed[i], passage[i]) ? 'correct' : 'wrong';
  }

  renderCursor();
  if (typed.length === passage.length) finish();
  else renderStats();
}

function keepCaretAtEnd() {
  const end = el.input.value.length;
  if (el.input.selectionStart !== end || el.input.selectionEnd !== end) {
    el.input.setSelectionRange(end, end);
  }
}

function formatTime() {
  const elapsed = elapsedSeconds();
  if (settings.mode === 'timed') {
    return `0:${String(Math.ceil(TEST_SECONDS - elapsed)).padStart(2, '0')}`;
  }
  const seconds = Math.floor(elapsed);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

function accuracyClass(accuracy) {
  return accuracy === 100 ? 'good' : 'bad';
}

function renderStats() {
  const stats = measure();
  el.wpm.textContent = stats.wpm;
  el.accuracy.textContent = `${stats.accuracy}%`;
  el.accuracy.className = state === 'running' ? accuracyClass(stats.accuracy) : '';
  el.time.textContent = formatTime();
}

function renderCursor() {
  el.text.querySelector('.cursor')?.classList.remove('cursor');
  const current = chars[typed.length];
  if (!current) return;
  current.classList.add('cursor');
  el.input.style.top = `${current.offsetTop}px`;

  if (state !== 'running') return;
  const box = current.getBoundingClientRect();
  const view = window.visualViewport;
  const top = view ? view.offsetTop : 0;
  const bottom = top + (view ? view.height : window.innerHeight);
  if (box.top < top + 8 || box.bottom + box.height > bottom) {
    window.scrollBy(0, box.top - top - (bottom - top) / 3);
  }
}

function renderBest() {
  const best = readBest(result ? result.key : currentBestKey());
  el.best.textContent = best ? `${best} ${t('unit')}` : '—';
}

function renderResults() {
  if (!result) return;
  const { kind } = result;
  el.results.dataset.kind = kind;
  el.resultsTitle.textContent = t(kind === 'empty' ? 'completeTitle' : `${kind}Title`);
  el.resultsMessage.textContent = t(`${kind}Message`);
  el.resultWpm.textContent = result.wpm;
  el.resultAccuracy.textContent = `${result.accuracy}%`;
  el.resultAccuracy.className = accuracyClass(result.accuracy);
  el.resultCorrect.textContent = result.correct;
  el.resultErrors.textContent = result.errors;
  el.againLabel.textContent = t(kind === 'baseline' || kind === 'record' ? 'beatScore' : 'goAgain');
}

function renderLanguage() {
  document.documentElement.lang = settings.lang;
  document.title = t('title');
  document.querySelectorAll('[data-i18n]').forEach((node) => {
    node.textContent = t(node.dataset.i18n);
  });
  el.input.setAttribute('aria-label', t('inputLabel'));
  const other = settings.lang === 'en' ? 'ru' : 'en';
  el.langToggle.textContent = other.toUpperCase();
  el.langToggle.lang = other;
  el.langToggle.title = t('switchLang');
  el.langToggle.setAttribute('aria-label', t('switchLang'));
  renderPickers();
  renderTheme();
  renderResults();
  renderBest();
}

function renderPickers() {
  pickers.forEach((picker) => {
    const name = picker.dataset.picker;
    const label = t(settings[name]);
    picker.querySelector(`input[value="${settings[name]}"]`).checked = true;
    picker.querySelector('.picker__current').textContent = label;
    picker.querySelector('.picker__toggle').setAttribute('aria-label', `${t(name)} ${label}`);
  });
}

function renderTheme() {
  const { theme } = document.documentElement.dataset;
  const label = t(theme === 'dark' ? 'toLight' : 'toDark');
  el.themeToggle.title = label;
  el.themeToggle.setAttribute('aria-label', label);
  document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#121212' : '#f7f7f8';
}

pickers.forEach((picker) => {
  const name = picker.dataset.picker;
  picker.addEventListener('change', (event) => {
    settings[name] = event.target.value;
    store.set(name, event.target.value);
    renderPickers();
    newTest('idle');
  });
});

el.start.addEventListener('click', (event) => {
  event.stopPropagation();
  setState('ready');
  startTimer();
  focusInput();
  renderStats();
});

el.passage.addEventListener('click', () => {
  if (state === 'idle') setState('ready');
  focusInput();
});

el.restart.addEventListener('click', () => newTest('ready'));
el.again.addEventListener('click', () => newTest('ready'));

el.input.addEventListener('input', onInput);
el.input.addEventListener('beforeinput', (event) => {
  if (/^insertFrom(Paste|Drop)/.test(event.inputType)) event.preventDefault();
});
document.addEventListener('selectionchange', () => {
  if (document.activeElement === el.input) keepCaretAtEnd();
});

document.addEventListener('keydown', (event) => {
  if (state !== 'ready' && state !== 'running') return;
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  if (document.activeElement !== document.body) return;
  if (event.key.length === 1 || event.key === 'Backspace') focusInput();
});

el.langToggle.addEventListener('click', () => {
  settings.lang = settings.lang === 'en' ? 'ru' : 'en';
  store.set('lang', settings.lang);
  renderLanguage();
  if (state === 'ready' || state === 'running') focusInput();
});

el.textLang.addEventListener('change', (event) => {
  settings.textLang = event.target.value;
  store.set('textLang', settings.textLang);
  newTest('idle');
});

el.themeToggle.addEventListener('click', () => {
  const root = document.documentElement;
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  store.set('theme', root.dataset.theme);
  renderTheme();
  if (state === 'ready' || state === 'running') focusInput();
});

matchMedia('(prefers-color-scheme: light)').addEventListener('change', (event) => {
  if (store.get('theme')) return;
  document.documentElement.dataset.theme = event.matches ? 'light' : 'dark';
  renderTheme();
});

window.addEventListener('resize', renderCursor);

el.textLang.querySelector(`input[value="${settings.textLang}"]`).checked = true;
renderLanguage();
newTest('idle');
