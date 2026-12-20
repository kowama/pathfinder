import './styles/base.css';
import './styles/toolbar.css';
import './styles/grid.css';

import { GridModel } from './state/gridModel.js';
import { AppState } from './state/appState.js';
import { CanvasRenderer } from './ui/canvasRenderer.js';

const container = document.getElementById('canvas-container');
const canvas = document.getElementById('grid-canvas');

const grid = new GridModel();
const appState = new AppState();

const renderer = new CanvasRenderer({
  canvas,
  container,
  grid,
  appState,
});

appState.subscribe((_, changedKey) => {
  if (changedKey === 'hoveredCell') {
    renderer.requestRender();
  }
});
