import { bfs } from './bfs.js';
import { dijkstra } from './dijkstra.js';
import { aStar } from './aStar.js';
import { greedyBestFirst } from './greedy.js';
import { dfs } from './dfs.js';

const ALGORITHMS = {
  bfs: {
    id: 'bfs',
    name: 'Breadth-First Search (BFS)',
    weighted: false,
    run: bfs,
  },
  dijkstra: {
    id: 'dijkstra',
    name: "Dijkstra's Algorithm",
    weighted: true,
    run: dijkstra,
  },
  astar: {
    id: 'astar',
    name: 'A* Search',
    weighted: true,
    run: aStar,
  },
  greedy: {
    id: 'greedy',
    name: 'Greedy Best-First',
    weighted: false,
    run: greedyBestFirst,
  },
  dfs: {
    id: 'dfs',
    name: 'Depth-First Search (DFS)',
    weighted: false,
    run: dfs,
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
