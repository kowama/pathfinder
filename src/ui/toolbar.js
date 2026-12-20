import { getAlgorithmList } from '../algorithms/index.js';
import { getMazeList } from '../mazes/index.js';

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
      statVisited: document.getElementById('stat-visited'),
      statLength: document.getElementById('stat-length'),
      statTime: document.getElementById('stat-time'),
    };

    this.#populateAlgorithms();
    this.#populateMazes();
    this.#bindEvents({
      onVisualize,
      onStop,
      onClearPath,
      onClearBoard,
      onSelectMaze,
    });

    this.#syncControls();
    this.#syncStats();

    this.#appState.subscribe((_, changedKey) => {
      if (
        changedKey === 'status' ||
        changedKey === 'tool' ||
        changedKey === 'algorithm' ||
        changedKey === 'speed'
      ) {
        this.#syncControls();
      }
      if (changedKey === 'stats') {
        this.#syncStats();
      }
    });
  }

  #populateAlgorithms() {
    const algorithms = getAlgorithmList();
    const select = this.#els.algorithmSelect;
    select.innerHTML = '';

    for (const algo of algorithms) {
      const option = document.createElement('option');
      option.value = algo.id;
      option.textContent = algo.name;
      select.appendChild(option);
    }

    select.value = this.#appState.algorithm;
  }

  #populateMazes() {
    const mazes = getMazeList();
    const select = this.#els.mazeSelect;
    select.innerHTML = '<option value="">Select Maze…</option>';

    for (const maze of mazes) {
      const option = document.createElement('option');
      option.value = maze.id;
      option.textContent = maze.name;
      select.appendChild(option);
    }
  }

  #bindEvents({
    onVisualize,
    onStop,
    onClearPath,
    onClearBoard,
    onSelectMaze,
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

    if (onSelectMaze) {
      this.#els.mazeSelect.addEventListener('change', (e) => {
        const mazeId = e.target.value;
        if (!mazeId) return;
        onSelectMaze(mazeId);
        e.target.value = '';
      });
    }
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

    this.#els.visualizeBtn.textContent = running ? 'Stop' : 'Visualize';
    this.#els.visualizeBtn.classList.toggle('btn--primary', !running);
    this.#els.visualizeBtn.classList.toggle('btn--danger', running);
  }

  #syncStats() {
    const { visited, pathCost, computeTimeMs } = this.#appState.stats;

    this.#els.statVisited.textContent = String(visited);
    this.#els.statLength.textContent =
      pathCost === null ? 'No path' : String(pathCost);
    this.#els.statTime.textContent = `${computeTimeMs.toFixed(2)} ms`;
  }
}
