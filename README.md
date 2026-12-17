# Typing Speed Test

Project link: https://typing-speed-test-alpha-tan.vercel.app/

## Description

A responsive typing speed test in English and Russian, built with plain HTML, CSS and JavaScript. Type a random passage, watch your speed and accuracy change in real time, and try to beat your personal best. It is a solution to the Typing Speed Test challenge on [Frontend Mentor](https://www.frontendmentor.io).

## Features

1. **Two modes**: a 60-second countdown, or the whole passage with no time limit
2. **Three difficulty levels** with 30 passages each, in both languages. A passage doesn't repeat until you have seen all the others
3. **Live stats**: speed, accuracy and time update while you type
4. **Visual feedback**: correct characters are green, mistakes are red and underlined, and the current character is highlighted
5. **Separate personal bests** for every combination of text language, difficulty and mode
6. **Three result screens**: first result, new record with confetti, and regular result
7. **English and Russian interface**. The passage language is chosen separately, so you can practise English with a Russian interface
8. **Dark and light themes**. The system theme is used until you pick one
9. **Remembers your choices**: languages, theme, difficulty, mode and records are saved in `localStorage`
10. **Fully responsive**, from 320px to large screens
11. **Keyboard friendly**: every control works from the keyboard, with visible focus styles

## Installation and configuration

```bash
git clone https://github.com/selikon13/typing-speed-test.git
cd typing-speed-test
```

Then open `index.html` in your browser. There is nothing to install or build.

## Screenshots

### Desktop

**Dark theme**

![Desktop, dark theme](screenshots/desktop-dark.jpg)

**Light theme, Russian**

![Desktop, light theme in Russian](screenshots/desktop-light.jpg)

**New record**

![New record screen](screenshots/results.jpg)

### Mobile

<img src="screenshots/mobile.jpg" alt="Mobile" width="375">

## Technologies

- **HTML5** with semantic markup and ARIA attributes
- **CSS3**: custom properties for themes, Flexbox, masks, animations, media queries
- **JavaScript (ES6+)** with no frameworks or dependencies
- **Browser APIs**: `localStorage`, `matchMedia`, `visualViewport`
- **Fonts**: Sora, with Montserrat for Cyrillic letters

## Structure

```
index.html
css/
  theme.css         fonts, icons and the colours of both themes
  style.css         main styles
  responsive.css    small screens and reduced motion
js/
  data/             passages and interface translations
  storage.js        saved settings and personal bests
  matching.js       comparing typed characters with the passage
  dropdown.js       difficulty and mode dropdowns on small screens
  main.js           test logic and rendering
assets/             fonts and images
docs/               the Frontend Mentor designs, style guide and original data
screenshots/        images for this README
```

## How it works

- **Speed** is the number of correct characters divided by 5 (one standard "word") and by the minutes passed.
- **Accuracy** counts every mistake. Backspace fixes the character, but the mistake still lowers the result.
- **The timer** starts at once when you press the start button. If you click the text instead, it starts with the first character.
- **Hard-to-type characters** have simple replacements: a hyphen works for a long dash, straight quotes work for «», and "е" works for "ё".
- **Passages are stored in a script**, not loaded with `fetch`, so the page also works when opened straight from disk.
