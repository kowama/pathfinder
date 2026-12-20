import { getAlgorithmList } from '../algorithms/index.js';
import { getMazeList } from '../mazes/index.js';
import { THEME } from '../state/appState.js';
import { translate } from '../i18n/translations.js';

const ICON_PLAY = `
  <svg viewBox="0 0 16 16" aria-hidden="true">
    <path d="M4.2 2.4a.8.8 0 0 1 1.22-.68l8.4 5.6a.8.8 0 0 1 0 1.36l-8.4 5.6A.8.8 0 0 1 4.2 13.6V2.4Z" />
  </svg>
`;

const ICON_STOP = `
  <svg viewBox="0 0 16 16" aria-hidden="true">
    <rect x="3" y="3" width="10" height="10" rx="2" />
  </svg>
`;

const ICON_SUN = `
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
  </svg>
`;

const ICON_MOON = `
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
  </svg>
`;

export class Toolbar {
  #appState;
  #els;
  #hasMazeHandler;

  constructor({
    appState,
    onVisualize,
    onStop,
    onClearPath,
    onClearBoard,
    onSelectMaze = null,
    onToggleTheme = null,
    onToggleLocale = null,
  }) {
    this.#appState = appState;
    this.#hasMazeHandler = Boolean(onSelectMaze);
    this.#els = {
      algorithmSelect: document.getElementById('algorithm-select'),
      mazeSelect: document.getElementById('maze-select'),
      speedSelect: document.getElementById('speed-select'),
      toolButtons: Array.from(document.querySelectorAll('.tool-toggle__btn')),
      visualizeBtn: document.getElementById('btn-visualize'),
      clearPathBtn: document.getElementById('btn-clear-path'),
      clearBoardBtn: document.getElementById('btn-clear-board'),
      langBtn: document.getElementById('btn-lang'),
      themeBtn: document.getElementById('btn-theme'),
      statVisited: document.getElementById('stat-visited'),
      statLength: document.getElementById('stat-length'),
      statTime: document.getElementById('stat-time'),
    };

    this.#bindEvents({
      onVisualize,
      onStop,
      onClearPath,
      onClearBoard,
      onSelectMaze,
      onToggleTheme,
      onToggleLocale,
    });

    this.#syncLocale();

    this.#appState.subscribe((_, changedKey) => {
      if (
        changedKey === 'status' ||
        changedKey === 'tool' ||
        changedKey === 'algorithm' ||
        changedKey === 'speed'
      ) {
        this.#syncControls();
      }
      if (changedKey === 'theme') {
        this.#syncTheme();
      }
      if (changedKey === 'stats') {
        this.#syncStats();
      }
      if (changedKey === 'locale') {
        this.#syncLocale();
      }
    });
  }

  #t(key, fallback) {
    return translate(this.#appState.locale, key, fallback);
  }

  #populateAlgorithms() {
    const algorithms = getAlgorithmList();
    const select = this.#els.algorithmSelect;
    select.innerHTML = '';

    const groups = [
      {
        label: this.#t('algorithmGroups.weighted', 'Weighted'),
        items: algorithms.filter((algo) => algo.weighted),
      },
      {
        label: this.#t('algorithmGroups.unweighted', 'Unweighted'),
        items: algorithms.filter((algo) => !algo.weighted),
      },
    ];

    for (const group of groups) {
      const optgroup = document.createElement('optgroup');
      optgroup.label = group.label;

      for (const algo of group.items) {
        const option = document.createElement('option');
        option.value = algo.id;
        option.textContent = this.#t(`algorithms.${algo.id}`, algo.name);
        optgroup.appendChild(option);
      }

      select.appendChild(optgroup);
    }

    select.value = this.#appState.algorithm;
  }


  #populateMazes() {
    const mazes = getMazeList();
    const select = this.#els.mazeSelect;
    const placeholder = this.#t('controls.mazePlaceholder');
    select.innerHTML = `<option value="">${placeholder}</option>`;

    for (const maze of mazes) {
      const option = document.createElement('option');
      option.value = maze.id;
      option.textContent = this.#t(`mazes.${maze.id}`, maze.name);
      select.appendChild(option);
    }
  }

  #applyStaticTranslations() {
    for (const el of document.querySelectorAll('[data-i18n]')) {
      el.textContent = this.#t(el.dataset.i18n);
    }
    for (const el of document.querySelectorAll('[data-i18n-aria]')) {
      el.setAttribute('aria-label', this.#t(el.dataset.i18nAria));
    }
  }

  #bindEvents({
    onVisualize,
    onStop,
    onClearPath,
    onClearBoard,
    onSelectMaze,
    onToggleTheme,
    onToggleLocale,
  }) {
    this.#els.algorithmSelect.addEventListener('change', (e) => {
      this.#appState.setAlgorithm(e.target.value);
    });

    this.#els.speedSelect.addEventListener('change', (e) => {
      this.#appState.setSpeed(e.target.value);
    });

    for (const btn of this.#els.toolButtons) {
      btn.addEventListener('click', () => {
        if (this.#appState.isRunning()) return;
        this.#appState.setTool(btn.dataset.tool);
      });
    }

    this.#els.visualizeBtn.addEventListener('click', () => {
      if (this.#appState.isRunning()) {
        onStop?.();
      } else {
        onVisualize?.();
      }
    });

    this.#els.clearPathBtn.addEventListener('click', () => {
      onClearPath?.();
    });

    this.#els.clearBoardBtn.addEventListener('click', () => {
      onClearBoard?.();
    });

    this.#els.langBtn.addEventListener('click', () => {
      onToggleLocale?.();
    });

    this.#els.themeBtn.addEventListener('click', () => {
      onToggleTheme?.();
    });

    if (onSelectMaze) {
      this.#els.mazeSelect.addEventListener('change', (e) => {
        const mazeId = e.target.value;
        if (!mazeId) return;
        onSelectMaze(mazeId);
        e.target.value = '';
      });
    }
  }

  #syncLocale() {
    this.#applyStaticTranslations();
    this.#populateAlgorithms();
    this.#populateMazes();

    const switchLabel = this.#t('actions.switchLocale');
    this.#els.langBtn.textContent = this.#appState.locale.toUpperCase();
    this.#els.langBtn.setAttribute('aria-label', switchLabel);
    this.#els.langBtn.title = switchLabel;

    this.#syncControls();
    this.#syncTheme();
    this.#syncStats();
  }

  #syncControls() {
    const running = this.#appState.isRunning();

    this.#els.algorithmSelect.value = this.#appState.algorithm;
    this.#els.algorithmSelect.disabled = running;
    this.#els.mazeSelect.disabled = running || !this.#hasMazeHandler;
    this.#els.speedSelect.value = this.#appState.speed;

    for (const btn of this.#els.toolButtons) {
      btn.classList.toggle('is-active', btn.dataset.tool === this.#appState.tool);
      btn.disabled = running;
    }

    const label = running
      ? this.#t('actions.stop')
      : this.#t('actions.visualize');
    const icon = running ? ICON_STOP : ICON_PLAY;

    this.#els.visualizeBtn.innerHTML = `${icon}<span>${label}</span>`;
    this.#els.visualizeBtn.setAttribute('aria-label', label);
    this.#els.visualizeBtn.title = label;
    this.#els.visualizeBtn.classList.toggle('btn--primary', !running);
    this.#els.visualizeBtn.classList.toggle('btn--danger', running);
  }

  #syncTheme() {
    const isDark = this.#appState.theme === THEME.DARK;
    const label = isDark
      ? this.#t('actions.switchToLight')
      : this.#t('actions.switchToDark');

    this.#els.themeBtn.innerHTML = isDark ? ICON_SUN : ICON_MOON;
    this.#els.themeBtn.setAttribute('aria-label', label);
    this.#els.themeBtn.title = label;
  }

  #syncStats() {
    const { visited, pathCost, computeTimeMs } = this.#appState.stats;

    this.#els.statVisited.textContent = String(visited);
    this.#els.statLength.textContent =
      pathCost === null ? this.#t('stats.noPath') : String(pathCost);
    this.#els.statTime.textContent = `${computeTimeMs.toFixed(2)} ms`;
  }
}
