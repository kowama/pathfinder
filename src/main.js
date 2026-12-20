import './styles/base.css';
import './styles/toolbar.css';
import './styles/grid.css';

import { GridModel } from './state/gridModel.js';
import { AppState, APP_STATUS } from './state/appState.js';

const grid = new GridModel(15, 30);
const appState = new AppState();

appState.subscribe((state, key) => {
  console.log(`[AppState] ${key} changed ->`, state[key]);
});

// Verify grid mutations
grid.setWall(0, 0, true);
grid.setWeight(0, 1, true);
grid.setVisited(0, 1, true);
grid.setPath(0, 1, true);

console.log('Start:', grid.start, 'End:', grid.end);
console.log('Before resetPath -> wall:', grid.getCell(0, 0).isWall, 'visited:', grid.getCell(0, 1).isVisited);

grid.resetPath();
console.log('After resetPath -> wall:', grid.getCell(0, 0).isWall, 'visited:', grid.getCell(0, 1).isVisited);

grid.clearBoard();
console.log('After clearBoard -> wall:', grid.getCell(0, 0).isWall, 'weight:', grid.getCell(0, 1).weight);

// Verify AppState subscription
appState.setAlgorithm('astar');
appState.setStatus(APP_STATUS.RUNNING);
appState.setStatus(APP_STATUS.IDLE);
