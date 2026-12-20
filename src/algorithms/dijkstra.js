import { MinHeap } from './utils/minHeap.js';
import {
  toIndex,
  fromIndex,
  reconstructPath,
  calculatePathCost,
} from './utils/pathUtils.js';

export function dijkstra(grid, start, end) {
  const { rows, cols } = grid;
  const totalCells = rows * cols;

  const dist = new Float64Array(totalCells).fill(Infinity);
  const visited = new Uint8Array(totalCells);
  const parent = new Int32Array(totalCells).fill(-1);

  const startIdx = toIndex(start.row, start.col, cols);
  const endIdx = toIndex(end.row, end.col, cols);

  const heap = new MinHeap((a, b) => a.dist - b.dist);
  dist[startIdx] = 0;
  heap.push({ idx: startIdx, dist: 0 });

  const visitedOrder = [];

  while (!heap.isEmpty()) {
    const { idx: currentIdx } = heap.pop();
    if (visited[currentIdx]) continue;

    visited[currentIdx] = 1;
    const { row, col } = fromIndex(currentIdx, cols);
    visitedOrder.push({ row, col });

    if (currentIdx === endIdx) break;

    for (const neighbor of grid.getNeighbors(row, col)) {
      const neighborIdx = toIndex(neighbor.row, neighbor.col, cols);
      if (visited[neighborIdx]) continue;

      const nextDist = dist[currentIdx] + neighbor.weight;
      if (nextDist < dist[neighborIdx]) {
        dist[neighborIdx] = nextDist;
        parent[neighborIdx] = currentIdx;
        heap.push({ idx: neighborIdx, dist: nextDist });
      }
    }
  }

  const shortestPath = reconstructPath(parent, start, end, cols);
  const pathCost = calculatePathCost(grid, shortestPath, { weighted: true });

  return {
    visitedOrder,
    shortestPath,
    found: shortestPath.length > 0,
    pathCost,
  };
}
