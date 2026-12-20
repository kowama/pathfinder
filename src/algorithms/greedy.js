import { MinHeap } from './utils/minHeap.js';
import { manhattan } from './utils/heuristics.js';
import {
  toIndex,
  fromIndex,
  reconstructPath,
  calculatePathCost,
} from './utils/pathUtils.js';

export function greedyBestFirst(grid, start, end) {
  const { rows, cols } = grid;
  const totalCells = rows * cols;

  const visited = new Uint8Array(totalCells);
  const parent = new Int32Array(totalCells).fill(-1);

  const startIdx = toIndex(start.row, start.col, cols);
  const endIdx = toIndex(end.row, end.col, cols);

  const heap = new MinHeap((a, b) => a.h - b.h);
  visited[startIdx] = 1;
  heap.push({ idx: startIdx, h: manhattan(start, end) });

  const visitedOrder = [];

  while (!heap.isEmpty()) {
    const { idx: currentIdx } = heap.pop();
    const { row, col } = fromIndex(currentIdx, cols);
    visitedOrder.push({ row, col });

    if (currentIdx === endIdx) break;

    for (const neighbor of grid.getNeighbors(row, col)) {
      const neighborIdx = toIndex(neighbor.row, neighbor.col, cols);
      if (visited[neighborIdx]) continue;

      visited[neighborIdx] = 1;
      parent[neighborIdx] = currentIdx;
      heap.push({ idx: neighborIdx, h: manhattan(neighbor, end) });
    }
  }

  const shortestPath = reconstructPath(parent, start, end, cols);
  const pathCost = calculatePathCost(grid, shortestPath, { weighted: false });

  return {
    visitedOrder,
    shortestPath,
    found: shortestPath.length > 0,
    pathCost,
  };
}
