import './styles/base.css';
import './styles/toolbar.css';
import './styles/grid.css';

import { GridModel } from './state/gridModel.js';
import { AppState } from './state/appState.js';
import { CanvasRenderer } from './ui/canvasRenderer.js';
import { CanvasInput } from './ui/canvasInput.js';

const container = document.getElementById('canvas-container');
const canvas = document.getElementById('grid-canvas');
const toolButtons = document.querySelectorAll('.tool-toggle__btn');
const clearBoardBtn = document.getElementById('btn-clear-board');

const grid = new GridModel();
const appState = new AppState();

const renderer = new CanvasRenderer({
  canvas,
  container,
  grid,
  appState,
});

new CanvasInput({
  canvas,
  grid,
  appState,
  renderer,
});

// Sélecteur Wall / Weight
for (const btn of toolButtons) {
  btn.addEventListener('click', () => {
    if (appState.isRunning()) return;
    appState.setTool(btn.dataset.tool);
  });
}

// Effacer tout le plateau
clearBoardBtn.addEventListener('click', () => {
  if (appState.isRunning()) return;
  grid.clearBoard();
  renderer.requestRender();
});

appState.subscribe((state, changedKey) => {
  if (changedKey === 'hoveredCell') {
    renderer.requestRender();
  }

  if (changedKey === 'tool') {
    for (const btn of toolButtons) {
      btn.classList.toggle('is-active', btn.dataset.tool === state.tool);
    }
  }
});
