import './styles/base.css';
import './styles/toolbar.css';
import './styles/grid.css';

import { GridModel } from './state/gridModel.js';
import { AppState, APP_STATUS, THEME, LOCALE } from './state/appState.js';
import { runAlgorithm } from './algorithms/index.js';
import { generateMaze } from './mazes/index.js';
import { Animator } from './engine/animator.js';
import { CanvasRenderer } from './ui/canvasRenderer.js';
import { CanvasInput } from './ui/canvasInput.js';
import { Toolbar } from './ui/toolbar.js';

const THEME_STORAGE_KEY = 'pathfinder-theme';
const LOCALE_STORAGE_KEY = 'pathfinder-locale';

function loadInitialTheme() {
  const saved = localStorage.getItem(THEME_STORAGE_KEY);
  if (saved === THEME.LIGHT || saved === THEME.DARK) return saved;

  return window.matchMedia('(prefers-color-scheme: light)').matches
    ? THEME.LIGHT
    : THEME.DARK;
}

function loadInitialLocale() {
  const saved = localStorage.getItem(LOCALE_STORAGE_KEY);
  if (saved === LOCALE.FR || saved === LOCALE.EN) return saved;

  return navigator.language.toLowerCase().startsWith('fr')
    ? LOCALE.FR
    : LOCALE.EN;
}

function applyThemeToDocument(theme) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem(THEME_STORAGE_KEY, theme);
}

function applyLocaleToDocument(locale) {
  document.documentElement.lang = locale;
  localStorage.setItem(LOCALE_STORAGE_KEY, locale);
}

const initialTheme = loadInitialTheme();
const initialLocale = loadInitialLocale();
applyThemeToDocument(initialTheme);
applyLocaleToDocument(initialLocale);

const container = document.getElementById('canvas-container');
const canvas = document.getElementById('grid-canvas');

const grid = new GridModel();
const appState = new AppState({ initialTheme, initialLocale });

let renderer;
let animator;

function clearPath() {
  animator.cancel();
  grid.resetPath();
  appState.resetStats();
  appState.setStatus(APP_STATUS.IDLE);
  renderer.requestRender();
}

function clearBoard() {
  animator.cancel();
  grid.clearBoard();
  appState.resetStats();
  appState.setStatus(APP_STATUS.IDLE);
  renderer.requestRender();
}

function stopVisualization() {
  animator.cancel();
  appState.setStatus(APP_STATUS.IDLE);
  renderer.requestRender();
}

function runVisualization({ instant = false } = {}) {
  animator.cancel();
  grid.resetPath();

  const result = runAlgorithm(appState.algorithm, grid);
  appState.setStats(result.stats);

  if (instant) {
    animator.applyInstant(result);
    appState.setStatus(APP_STATUS.FINISHED);
    return;
  }

  appState.setStatus(APP_STATUS.RUNNING);
  animator.playSearch({
    visitedOrder: result.visitedOrder,
    shortestPath: result.shortestPath,
    onComplete: () => {
      appState.setStatus(APP_STATUS.FINISHED);
    },
  });
}

function runMazeGeneration(mazeId) {
  animator.cancel();
  grid.clearBoard();
  appState.resetStats();
  renderer.render();

  const wallOrder = generateMaze(mazeId, grid);

  appState.setStatus(APP_STATUS.RUNNING);
  animator.playWalls({
    wallOrder,
    onComplete: () => {
      appState.setStatus(APP_STATUS.IDLE);
    },
  });
}

function handleBoardEdited() {
  if (appState.isFinished()) {
    runVisualization({ instant: true });
  }
}

renderer = new CanvasRenderer({
  canvas,
  container,
  grid,
  appState,
  onResize: () => {
    if (animator) {
      clearPath();
    }
  },
});

animator = new Animator({
  grid,
  appState,
  renderer,
});

new CanvasInput({
  canvas,
  grid,
  appState,
  renderer,
  onEndpointMoved: handleBoardEdited,
  onTerrainEdited: handleBoardEdited,
});

new Toolbar({
  appState,
  onVisualize: () => runVisualization({ instant: false }),
  onStop: stopVisualization,
  onClearPath: clearPath,
  onClearBoard: clearBoard,
  onSelectMaze: runMazeGeneration,
  onToggleTheme: () => appState.toggleTheme(),
  onToggleLocale: () => appState.toggleLocale(),
});

appState.subscribe((state, changedKey) => {
  if (changedKey === 'hoveredCell') {
    renderer.requestRender();
  }

  if (changedKey === 'algorithm') {
    clearPath();
  }

  if (changedKey === 'theme') {
    applyThemeToDocument(state.theme);
    renderer.refreshTheme();
  }

  if (changedKey === 'locale') {
    applyLocaleToDocument(state.locale);
  }
});
