'use strict';

const pickers = [...document.querySelectorAll('.picker')];

function togglePicker(picker, open) {
  picker.classList.toggle('is-open', open);
  picker.querySelector('.picker__toggle').setAttribute('aria-expanded', String(open));
}

pickers.forEach((picker) => {
  const toggle = picker.querySelector('.picker__toggle');
  const options = picker.querySelector('.picker__options');

  toggle.addEventListener('click', () => togglePicker(picker, !picker.classList.contains('is-open')));
  options.addEventListener('click', (event) => {
    if (event.detail > 0) togglePicker(picker, false);
  });
  picker.addEventListener('keydown', (event) => {
    if (!picker.classList.contains('is-open')) return;
    if (event.key === 'Escape' || (event.key === 'Enter' && event.target !== toggle)) {
      togglePicker(picker, false);
      toggle.focus();
    }
  });
  picker.addEventListener('focusout', (event) => {
    if (event.relatedTarget && !picker.contains(event.relatedTarget)) togglePicker(picker, false);
  });
});

document.addEventListener('pointerdown', (event) => {
  pickers.forEach((picker) => {
    if (!picker.contains(event.target)) togglePicker(picker, false);
  });
});
