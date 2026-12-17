'use strict';

function normalize(char) {
  if ('—–−'.includes(char)) return '-';
  if ('«»“”„'.includes(char)) return '"';
  if ('’‘'.includes(char)) return "'";
  if (char === '\u00a0') return ' ';
  return char;
}

function isMatch(input, expected) {
  if (normalize(input) === normalize(expected)) return true;
  return (expected === 'ё' && input === 'е') || (expected === 'Ё' && input === 'Е');
}
