import { bfs } from './bfs.js';
import { bidirectionalBfs } from './bidirectionalBfs.js';
import { dijkstra } from './dijkstra.js';
import { bidirectionalDijkstra } from './bidirectionalDijkstra.js';
import { aStar } from './aStar.js';
import { bidirectionalAStar } from './bidirectionalAStar.js';
import { weightedAStar } from './weightedAStar.js';
import { bellmanFord } from './bellmanFord.js';
import { greedyBestFirst } from './greedy.js';
import { bidirectionalGreedy } from './bidirectionalGreedy.js';
import { beamSearch } from './beamSearch.js';
import { dfs } from './dfs.js';

const ALGORITHMS = {
  // Weighted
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
  'bidirectional-dijkstra': {
    id: 'bidirectional-dijkstra',
    name: 'Bidirectional Dijkstra',
    weighted: true,
    run: bidirectionalDijkstra,
  },
  'bidirectional-astar': {
    id: 'bidirectional-astar',
    name: 'Bidirectional A*',
    weighted: true,
    run: bidirectionalAStar,
  },
  'weighted-astar': {
    id: 'weighted-astar',
    name: 'Weighted A*',
    weighted: true,
    run: weightedAStar,
  },
  'bellman-ford': {
    id: 'bellman-ford',
    name: 'Bellman-Ford (SPFA)',
    weighted: true,
    run: bellmanFord,
  },

  // Unweighted
  bfs: {
    id: 'bfs',
    name: 'Breadth-First Search (BFS)',
    weighted: false,
    run: bfs,
  },
  'bidirectional-bfs': {
    id: 'bidirectional-bfs',
    name: 'Bidirectional BFS',
    weighted: false,
    run: bidirectionalBfs,
  },
  greedy: {
    id: 'greedy',
    name: 'Greedy Best-First',
    weighted: false,
    run: greedyBestFirst,
  },
  'bidirectional-greedy': {
    id: 'bidirectional-greedy',
    name: 'Bidirectional Greedy',
    weighted: false,
    run: bidirectionalGreedy,
  },
  'beam-search': {
    id: 'beam-search',
    name: 'Beam Search',
    weighted: false,
    run: beamSearch,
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
