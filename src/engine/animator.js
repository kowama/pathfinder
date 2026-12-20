import { SPEED_PRESET } from '../state/appState.js';

// Cadence en cellules par seconde (indépendante du taux de rafraîchissement écran)
const SPEED_CONFIG = {
  [SPEED_PRESET.SLOW]: { visitedPerSec: 45, pathPerSec: 18, wallsPerSec: 120 },
  [SPEED_PRESET.MEDIUM]: { visitedPerSec: 200, pathPerSec: 45, wallsPerSec: 360 },
  [SPEED_PRESET.FAST]: { visitedPerSec: 650, pathPerSec: 110, wallsPerSec: 900 },
};

const POP_DURATION_MS = 160;
const MAX_DELTA_MS = 50;

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

export class Animator {
  #grid;
  #appState;
  #renderer;

  #rafId = null;
  #activePopups = new Map(); // "r,c" -> startTimeMs

  constructor({ grid, appState, renderer }) {
    this.#grid = grid;
    this.#appState = appState;
    this.#renderer = renderer;
  }

  cancel() {
    if (this.#rafId !== null) {
      cancelAnimationFrame(this.#rafId);
      this.#rafId = null;
    }
    this.#activePopups.clear();
    this.#renderer.cellScales.clear();
  }

  applyInstant({ visitedOrder, shortestPath }) {
    this.cancel();

    for (const { row, col } of visitedOrder) {
      this.#grid.setVisited(row, col, true);
    }
    for (const { row, col } of shortestPath) {
      this.#grid.setPath(row, col, true);
    }

    this.#renderer.requestRender();
  }

  applyWallsInstant(wallOrder) {
    this.cancel();

    for (const { row, col } of wallOrder) {
      this.#grid.setWall(row, col, true);
    }

    this.#renderer.requestRender();
  }

  playSearch({ visitedOrder, shortestPath, onComplete = null }) {
    this.cancel();

    if (this.#appState.speed === SPEED_PRESET.INSTANT) {
      this.applyInstant({ visitedOrder, shortestPath });
      onComplete?.();
      return;
    }

    let phase = 'visited'; // 'visited' | 'path' | 'settling'
    let cursor = 0;
    let budget = 0;
    let lastTime = performance.now();

    const step = (now) => {
      if (this.#appState.speed === SPEED_PRESET.INSTANT) {
        this.applyInstant({ visitedOrder, shortestPath });
        onComplete?.();
        return;
      }

      const deltaMs = Math.min(now - lastTime, MAX_DELTA_MS);
      lastTime = now;

      const rates =
        SPEED_CONFIG[this.#appState.speed] ?? SPEED_CONFIG[SPEED_PRESET.MEDIUM];

      if (phase === 'visited') {
        budget += (rates.visitedPerSec * deltaMs) / 1000;
        const count = Math.floor(budget);
        budget -= count;

        for (let i = 0; i < count && cursor < visitedOrder.length; i++) {
          const { row, col } = visitedOrder[cursor++];
          this.#grid.setVisited(row, col, true);
          this.#startPopup(row, col, now);
        }

        if (cursor >= visitedOrder.length) {
          phase = shortestPath.length > 0 ? 'path' : 'settling';
          cursor = 0;
          budget = 0;
        }
      } else if (phase === 'path') {
        budget += (rates.pathPerSec * deltaMs) / 1000;
        const count = Math.floor(budget);
        budget -= count;

        for (let i = 0; i < count && cursor < shortestPath.length; i++) {
          const { row, col } = shortestPath[cursor++];
          this.#grid.setPath(row, col, true);
          this.#startPopup(row, col, now);
        }

        if (cursor >= shortestPath.length) {
          phase = 'settling';
        }
      }

      this.#updatePopups(now);
      this.#renderer.render();

      if (phase === 'settling' && this.#activePopups.size === 0) {
        this.#rafId = null;
        onComplete?.();
        return;
      }

      this.#rafId = requestAnimationFrame(step);
    };

    this.#rafId = requestAnimationFrame(step);
  }

  playWalls({ wallOrder, onComplete = null }) {
    this.cancel();

    if (this.#appState.speed === SPEED_PRESET.INSTANT) {
      this.applyWallsInstant(wallOrder);
      onComplete?.();
      return;
    }

    let cursor = 0;
    let budget = 0;
    let lastTime = performance.now();

    const step = (now) => {
      if (this.#appState.speed === SPEED_PRESET.INSTANT) {
        this.applyWallsInstant(wallOrder);
        onComplete?.();
        return;
      }

      const deltaMs = Math.min(now - lastTime, MAX_DELTA_MS);
      lastTime = now;

      const rates =
        SPEED_CONFIG[this.#appState.speed] ?? SPEED_CONFIG[SPEED_PRESET.MEDIUM];

      budget += (rates.wallsPerSec * deltaMs) / 1000;
      const count = Math.floor(budget);
      budget -= count;

      for (let i = 0; i < count && cursor < wallOrder.length; i++) {
        const { row, col } = wallOrder[cursor++];
        if (this.#grid.setWall(row, col, true)) {
          this.#startPopup(row, col, now);
        }
      }

      this.#updatePopups(now);
      this.#renderer.render();

      if (cursor >= wallOrder.length && this.#activePopups.size === 0) {
        this.#rafId = null;
        onComplete?.();
        return;
      }

      this.#rafId = requestAnimationFrame(step);
    };

    this.#rafId = requestAnimationFrame(step);
  }

  #startPopup(row, col, now) {
    const key = `${row},${col}`;
    this.#activePopups.set(key, now);
    this.#renderer.cellScales.set(key, 0.25);
  }

  #updatePopups(now) {
    for (const [key, startTime] of this.#activePopups) {
      const progress = (now - startTime) / POP_DURATION_MS;
      if (progress >= 1) {
        this.#activePopups.delete(key);
        this.#renderer.cellScales.delete(key);
      } else {
        const scale = 0.25 + 0.75 * easeOutCubic(progress);
        this.#renderer.cellScales.set(key, scale);
      }
    }
  }
}
