'use strict';

const STORAGE_PREFIX = 'typing-test:';

const store = {
  get(key) {
    try { return localStorage.getItem(STORAGE_PREFIX + key); } catch { return null; }
  },
  set(key, value) {
    try { localStorage.setItem(STORAGE_PREFIX + key, value); } catch {}
  },
};

const oneOf = (value, allowed, fallback) => (allowed.includes(value) ? value : fallback);

const settings = {
  lang: oneOf(store.get('lang'), ['en', 'ru'], navigator.language.startsWith('ru') ? 'ru' : 'en'),
  textLang: null,
  difficulty: oneOf(store.get('difficulty'), ['easy', 'medium', 'hard'], 'easy'),
  mode: oneOf(store.get('mode'), ['timed', 'passage'], 'timed'),
};

settings.textLang = oneOf(store.get('textLang'), ['en', 'ru'], settings.lang);
store.set('textLang', settings.textLang);

const t = (key) => I18N[settings.lang][key];

const currentBestKey = () => `best:${settings.textLang}:${settings.difficulty}:${settings.mode}`;
const readBest = (key) => Number(store.get(key)) || 0;

const readSeen = (key) => (store.get(key) || '').split(',').filter(Boolean).map(Number).filter(Number.isInteger);
