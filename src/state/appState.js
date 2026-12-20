import { LOCALE } from '../i18n/translations.js';

export { LOCALE };

export const APP_STATUS = Object.freeze({
  IDLE: 'idle',
  RUNNING: 'running',
  FINISHED: 'finished',
});

export const DRAW_TOOL = Object.freeze({
  WALL: 'wall',
  WEIGHT: 'weight',
});

export const SPEED_PRESET = Object.freeze({
  FAST: 'fast',
  MEDIUM: 'medium',
  SLOW: 'slow',
  INSTANT: 'instant',
});

export const THEME = Object.freeze({
  DARK: 'dark',
  LIGHT: 'light',
});

const INITIAL_STATS = Object.freeze({
  visited: 0,
  pathCost: 0,
  computeTimeMs: 0,
});

export class AppState {
  constructor({ initialTheme = THEME.DARK, initialLocale = LOCALE.EN } = {}) {
    this.algorithm = 'bfs';
    this.speed = SPEED_PRESET.MEDIUM;
    this.tool = DRAW_TOOL.WALL;
    this.status = APP_STATUS.IDLE;
    this.theme = initialTheme;
    this.locale = initialLocale;
    this.stats = { ...INITIAL_STATS };
    this.hoveredCell = null; // { row, col } | null

    this.#listeners = new Set();
  }

  #listeners;

  subscribe(listener) {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  #notify(changedKey) {
    for (const listener of this.#listeners) {
      listener(this, changedKey);
    }
  }

  isRunning() {
    return this.status === APP_STATUS.RUNNING;
  }

  isFinished() {
    return this.status === APP_STATUS.FINISHED;
  }

  setAlgorithm(algorithm) {
    if (this.algorithm === algorithm) return;
    this.algorithm = algorithm;
    this.#notify('algorithm');
  }

  setSpeed(speed) {
    if (this.speed === speed) return;
    this.speed = speed;
    this.#notify('speed');
  }

  setTool(tool) {
    if (this.tool === tool) return;
    this.tool = tool;
    this.#notify('tool');
  }

  setStatus(status) {
    if (this.status === status) return;
    this.status = status;
    this.#notify('status');
  }

  setTheme(theme) {
    if (this.theme === theme) return;
    this.theme = theme;
    this.#notify('theme');
  }

  toggleTheme() {
    this.setTheme(this.theme === THEME.DARK ? THEME.LIGHT : THEME.DARK);
  }

  setLocale(locale) {
    if (this.locale === locale) return;
    this.locale = locale;
    this.#notify('locale');
  }

  toggleLocale() {
    this.setLocale(this.locale === LOCALE.FR ? LOCALE.EN : LOCALE.FR);
  }

  setStats({ visited = 0, pathCost = 0, computeTimeMs = 0 }) {
    this.stats = { visited, pathCost, computeTimeMs };
    this.#notify('stats');
  }

  resetStats() {
    this.stats = { ...INITIAL_STATS };
    this.#notify('stats');
  }

  setHoveredCell(cell) {
    const prev = this.hoveredCell;
    if (prev === null && cell === null) return;
    if (prev && cell && prev.row === cell.row && prev.col === cell.col) return;

    this.hoveredCell = cell ? { row: cell.row, col: cell.col } : null;
    this.#notify('hoveredCell');
  }
}
