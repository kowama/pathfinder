import { bfs } from './bfs.js';

const ALGORITHMS = {
  bfs: {
    id: 'bfs',
    name: 'Breadth-First Search (BFS)',
    weighted: false,
    run: bfs,
  },
};

export function getAlgorithmList() {
  return Object.values(ALGORITHMS);
}

export function getAlgorithm(id) {
  return ALGORITHMS[id] ?? null;
}

export function runAlgorithm(id, grid) {
  const algorithm = getAlgorithm(id);
  if (!algorithm) {
    throw new Error(`Unknown algorithm: ${id}`);
  }

  const t0 = performance.now();
  const result = algorithm.run(grid, grid.start, grid.end);
  const computeTimeMs = performance.now() - t0;

  return {
    ...result,
    stats: {
      visited: result.visitedOrder.length,
      pathCost: result.pathCost,
      computeTimeMs,
    },
  };
}
