// ES6 Calendar component. Default export.
const defaultLang = {
  it: {
    months: ["Gennaio","Febbraio","Marzo","Aprile","Maggio","Giugno","Luglio","Agosto","Settembre","Ottobre","Novembre","Dicembre"],
    days: ["Dom","Lun","Mar","Mer","Gio","Ven","Sab"]
  },
  en: {
    months: ["January","February","March","April","May","June","July","August","September","October","November","December"],
    days: ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"]
  }
};

function ensureElement(target) {
  if (typeof target === 'string') {
    const el = document.querySelector(target);
    if (!el) throw new Error('Element not found for selector: ' + target);
    return el;
  }
  if (target instanceof Element) return target;
  throw new Error('Invalid target for Calendar: provide selector or Element.');
}

function clampMonthYear(year, month) {
  // month is 1..12
  if (month < 1) {
    month += 12;
    year -= 1;
  } else if (month > 12) {
    month -= 12;
    year += 1;
  }
  return { year, month };
}

export default class Calendar {
  /**
   * new Calendar(selectorOrElement, options)
   * options:
   *  - year (number) - default: current year
   *  - month (1-12) - default: current month
   *  - weekStartsOn (0=Sun,1=Mon) default 1
   *  - language (string) default 'en'
   *  - showDays (bool) default true
   *  - onDateClick (fn) optional
   */
  constructor(target, options = {}) {
    this.container = ensureElement(target);
    const now = new Date();
    this.opts = Object.assign({
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      weekStartsOn: 1,
      language: 'en',
      showDays: true,
      onDateClick: null
    }, options);

    if (!defaultLang[this.opts.language]) this.opts.language = 'en';
    this.lang = defaultLang[this.opts.language];

    this.currentYear = Number(this.opts.year);
    this.currentMonth = Number(this.opts.month); // 1..12

    // internal state used by render & delegation
    this._gridDates = []; // array of Date for last rendered grid

    // bind delegated handlers once
    this._onContainerClick = this._onContainerClick.bind(this);
    this._onContainerKeydown = this._onContainerKeydown.bind(this);

    // attach delegation listeners to the container element (single point)
    this.container.addEventListener('click', this._onContainerClick);
    this.container.addEventListener('keydown', this._onContainerKeydown);

    // initial render
    this._render();
  }

  _clear() { this.container.innerHTML = ''; }

  _createEl(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined && text !== null) el.textContent = text;
    return el;
  }

  _renderHeader() {
    const header = this._createEl('div', 'mb-cal-header');

    const title = this._createEl('div', 'mb-cal-title',
      `${this.lang.months[this.currentMonth - 1]} ${this.currentYear}`
    );
    header.appendChild(title);

    const nav = this._createEl('div', 'mb-cal-nav');
    const prevBtn = this._createEl('button', 'mb-cal-prev', '◀');
    prevBtn.title = 'Previous month';
    prevBtn.setAttribute('aria-label', 'Previous month');

    const nextBtn = this._createEl('button', 'mb-cal-next', '▶');
    nextBtn.title = 'Next month';
    nextBtn.setAttribute('aria-label', 'Next month');

    nav.appendChild(prevBtn);
    nav.appendChild(nextBtn);
    header.appendChild(nav);

    return header;
  }

  _renderWeekdays() {
    const daysRow = this._createEl('div', 'mb-cal-weekdays');
    const labels = [];
    for (let i = 0; i < 7; i++) {
      const idx = (i + this.opts.weekStartsOn) % 7;
      labels.push(this.lang.days[idx]);
    }
    labels.forEach(lbl => {
      daysRow.appendChild(this._createEl('div', null, lbl));
    });
    return daysRow;
  }

  _getMonthGrid(year, month) {
    // returns array of Date objects for a 6x7 grid (42 items)
    const firstOfMonth = new Date(year, month - 1, 1);
    const firstWeekday = firstOfMonth.getDay(); // 0=Sun..6=Sat
    let shift = (firstWeekday - this.opts.weekStartsOn + 7) % 7;
    const startDate = new Date(year, month - 1, 1 - shift);

    const grid = [];
    for (let i = 0; i < 42; i++) {
      const d = new Date(startDate);
      d.setDate(startDate.getDate() + i);
      grid.push(d);
    }
    return grid;
  }

  _renderGrid() {
    const grid = this._createEl('div', 'mb-cal-grid');
    grid.setAttribute('role', 'grid');

    const cellsDates = this._getMonthGrid(this.currentYear, this.currentMonth);
    this._gridDates = cellsDates; // save for delegation mapping

    const today = new Date();
    const currentMonthIndex = this.currentMonth - 1;

    cellsDates.forEach((date, idx) => {
      const isOutside = date.getMonth() !== currentMonthIndex;
      const isToday = date.getFullYear() === today.getFullYear()
        && date.getMonth() === today.getMonth()
        && date.getDate() === today.getDate();

      const cell = this._createEl('div', 'mb-day' + (isOutside ? ' outside' : '') + (isToday ? ' today' : ''));
      cell.setAttribute('role', 'button');
      cell.tabIndex = 0;
      cell.dataset.gridIndex = String(idx); // map to _gridDates
      cell.setAttribute('aria-label', date.toDateString());

      const num = this._createEl('div', 'date-num', String(date.getDate()));
      const meta = this._createEl('div', 'meta', '');
      cell.appendChild(num);
      cell.appendChild(meta);

      // note: no per-cell listeners — delegation handles clicks/keys
      grid.appendChild(cell);
    });

    return grid;
  }

  _render() {
    // simply rerender entire view (ok for a demo/exercise)
    this._clear();
    const wrap = this._createEl('div', 'mb-calendar-wrap');

    const header = this._renderHeader();
    wrap.appendChild(header);

    if (this.opts.showDays) {
      const weekdays = this._renderWeekdays();
      wrap.appendChild(weekdays);
    }

    const grid = this._renderGrid();
    wrap.appendChild(grid);

    this.container.appendChild(wrap);
  }

  // Delegated event handlers attached to container
  _onContainerClick(ev) {
    const prev = ev.target.closest('.mb-cal-prev');
    if (prev) {
      ev.preventDefault();
      this.prevMonth();
      return;
    }
    const next = ev.target.closest('.mb-cal-next');
    if (next) {
      ev.preventDefault();
      this.nextMonth();
      return;
    }
    const day = ev.target.closest('.mb-day');
    if (day && this.container.contains(day)) {
      const idx = Number(day.dataset.gridIndex);
      const date = this._gridDates[idx];
      if (typeof this.opts.onDateClick === 'function') {
        this.opts.onDateClick(new Date(date.getTime()), day);
      }
    }
  }

  _onContainerKeydown(ev) {
    // handle Enter / Space to activate a day button when focused
    if (ev.key === 'Enter' || ev.key === ' ') {
      const focused = document.activeElement;
      if (!focused) return;
      if (this.container.contains(focused) && focused.classList.contains('mb-day')) {
        ev.preventDefault();
        // simulate click on the focused day
        focused.click();
      }
    }
  }

  // navigation helpers
  prevMonth() {
    let { year, month } = clampMonthYear(this.currentYear, this.currentMonth - 1);
    this.currentYear = year;
    this.currentMonth = month;
    this._render();
  }

  nextMonth() {
    let { year, month } = clampMonthYear(this.currentYear, this.currentMonth + 1);
    this.currentYear = year;
    this.currentMonth = month;
    this._render();
  }

  goto(year, month) {
    let { year: y, month: m } = clampMonthYear(Number(year), Number(month));
    this.currentYear = y;
    this.currentMonth = m;
    this._render();
  }

  setLanguage(lang) {
    if (!defaultLang[lang]) throw new Error('Language not available: ' + lang);
    this.lang = defaultLang[lang];
    this._render();
  }

  getVisible() {
    return { year: this.currentYear, month: this.currentMonth };
  }

  destroy() {
    // remove delegated listeners
    try {
      if (this.container) {
        this.container.removeEventListener('click', this._onContainerClick);
        this.container.removeEventListener('keydown', this._onContainerKeydown);
      }
    } catch (e) {
      // ignore if already removed or container is gone
    }

    // clear DOM
    this._clear();

    // clear references
    this.container = null;
    this._gridDates = null;
    this._onContainerClick = null;
    this._onContainerKeydown = null;
    this.opts = null;
    this.lang = null;
  }
}

// expose languages if needed
export { defaultLang as languages };
