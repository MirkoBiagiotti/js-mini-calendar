# MiniCalendar

**MiniCalendar** — a small, modern, standalone ES6 calendar component designed as a demo / exercise.

This repository demonstrates a minimal, dependency-free calendar component that you can read, understand, and extend. It is intentionally lightweight and meant for learning and quick integration — not as a production-ready packaged library.

> ⚠️ **Note:** This project is a demo/exercise. Feel free to fork, modify, and extend it however you like.

---

## Repository contents (example)

```
MiniCalendar/
├─ index.html
├─ calendar.js        # ES6 module exporting default class `MiniCalendar`
├─ calendar.css
├─ README.md
└─ LICENSE
```

---

## Requirements

- Modern browser with ES Modules support (`import` and `<script type="module">`).
- No external dependencies (no jQuery).
- For local development, serve files over HTTP (e.g. `python -m http.server` or `npx serve`) because some browsers impose restrictions when importing modules from the `file://` protocol.

---

## Quickstart

### 1) Add the files

Copy `calendar.js` and `calendar.css` into your project directory.

### 2) Minimal `index.html`

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>MiniCalendar — Demo</title>
  <link rel="stylesheet" href="calendar.css">
</head>
<body>
  <div id="mini-calendar" class="mc-calendar"></div>

  <script type="module">
    import MiniCalendar from './calendar.js';

    const cal = new MiniCalendar('#mini-calendar', {
      year: new Date().getFullYear(),
      month: new Date().getMonth() + 1, // 1..12
      weekStartsOn: 1, // 0 = Sunday, 1 = Monday
      language: 'en',
      showDays: true,
      onDateClick: (date, el) => {
        // console.log('clicked date:', date.toISOString());
      }
    });

    // For debugging
    window.__MINI_CAL = cal;
  </script>
</body>
</html>
```

> Make sure the script that uses `import` is `type="module"`.

---

## API

### Constructor

```js
new MiniCalendar(target, options)
```

- `target`: CSS selector (e.g. `'#mini-calendar'`) or an `Element`.
- `options`:
  - `year` (number) — initial year (default: current year).
  - `month` (1..12) — initial month (default: current month).
  - `weekStartsOn` (0 | 1) — 0 = Sunday, 1 = Monday (default: `1`).
  - `language` (string) — `'en'`, `'it'`, etc. (if provided by the component).
  - `showDays` (boolean) — whether to display weekday names row (default: `true`).
  - `onDateClick` (function) — callback `(date: Date, el: HTMLElement)` invoked when a date cell is clicked.

### Public methods

- `prevMonth()` — navigate to the previous month and rerender.
- `nextMonth()` — navigate to the next month and rerender.
- `goto(year, month)` — go to a specific `year` and `month` (month: 1..12).
- `setLanguage(lang)` — change language and rerender (if supported).
- `getVisible()` — returns `{ year, month }` — the currently visible view.
- `destroy()` — remove rendering and release references (see notes below).

---

## Important: cleanup (`destroy()`) and event delegation

**Note about cleanup.**
This project uses *event delegation* (single click/keydown listeners attached to the container) for simpler and more efficient event handling. Because of that, the `destroy()` method has been improved: it now removes the delegated listeners and clears internal references so the component can be garbage-collected safely.

### Why this matters

- The component no longer attaches listeners to each individual day cell, which avoids creating dozens of listeners and simplifies rerenders.
- `destroy()` now removes the delegated listeners and clears internal state — call it when you remove the calendar from the page to avoid memory leaks and unexpected behavior.

### Usage

```js
import MiniCalendar from './calendar.js';

const cal = new MiniCalendar('#mini-calendar', { /* ...options */ });

// later, when removing the calendar:
cal.destroy();
// after destroy() the instance should not be reused — create a new instance if needed
```

---

## Accessibility & keyboard support

- Day cells are focusable and react to `Enter` / `Space`.
- Each day cell includes a basic `aria-label` (e.g. `Mon Aug 17 2025`). Consider improving labels and roles if you integrate the component in a production app.
- Further accessibility improvements you may add: better ARIA roles (`grid` / `gridcell`), visible focus styles, and support for arrow-key navigation.

---

## Customization & Extension Ideas

### Styling

`calendar.css` is intentionally minimal. You can:

- Update typography, spacing, and colors.
- Add different classes for event states, selected ranges or disabled dates.
- Provide theme variables or CSS custom properties (variables) for easy theming.

### Events / Backend integration

- Load events via `fetch()` for the current month and render small badges or counts in each cell.
- Provide an API to add/remove events client-side and re-render affected days.

### Selection & Ranges

- Add `selectedDates` state and visual feedback for single/multi/range selections.
- Implement keyboard navigation and ARIA attributes for improved accessibility.

### Packaging

- If you want a distributable package, add `package.json` and a bundler (Rollup, Vite, Webpack) to produce UMD/ESM/CJS builds and minified artifacts.
- Add automated tests (Jest / Vitest) and CI configuration.

---

## Development Tips

- Run a small static server while developing (e.g. `python -m http.server 8000`) to avoid module import restrictions on `file://`.
- Keep rendering logic and state separate for easier testing and extension.
- Ensure keyboard accessibility: focusable cells, `Enter` / `Space` to activate.
- Consider debouncing network requests if you fetch events during navigation.

---

## Contributing

This repository is designed as an educational starting point. Contributions are welcome — open issues or PRs with:

- event support
- selection/range APIs
- accessibility improvements
- bundling/build config
- tests and documentation

---

## Changelog (short)

- **v0.1.0** — initial demo release.
- **v0.1.1** — refactor: use event delegation; improved `destroy()` (removes listeners and clears references); basic keyboard support and ARIA labels.

---

## License

This project is released under the **MIT License**. See the included `LICENSE` file for details.
