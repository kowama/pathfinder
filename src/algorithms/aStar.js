import { MinHeap } from './utils/minHeap.js';
import { manhattan } from './utils/heuristics.js';
import {
  toIndex,
  fromIndex,
  reconstructPath,
  calculatePathCost,
} from './utils/pathUtils.js';

export function aStar(grid, start, end) {
  const { rows, cols } = grid;
  const totalCells = rows * cols;

  const gScore = new Float64Array(totalCells).fill(Infinity);
  const closed = new Uint8Array(totalCells);
  const parent = new Int32Array(totalCells).fill(-1);

  const startIdx = toIndex(start.row, start.col, cols);
  const endIdx = toIndex(end.row, end.col, cols);

  // Départage sur h(n) en cas d'égalité de f(n) pour guider la recherche vers la cible
  const heap = new MinHeap((a, b) => a.f - b.f || a.h - b.h);
  const startH = manhattan(start, end);
  gScore[startIdx] = 0;
  heap.push({ idx: startIdx, f: startH, h: startH });

  const visitedOrder = [];

  while (!heap.isEmpty()) {
    const { idx: currentIdx } = heap.pop();
    if (closed[currentIdx]) continue;

    closed[currentIdx] = 1;
    const { row, col } = fromIndex(currentIdx, cols);
    visitedOrder.push({ row, col });

    if (currentIdx === endIdx) break;

    for (const neighbor of grid.getNeighbors(row, col)) {
      const neighborIdx = toIndex(neighbor.row, neighbor.col, cols);
      if (closed[neighborIdx]) continue;

      const tentativeG = gScore[currentIdx] + neighbor.weight;
      if (tentativeG < gScore[neighborIdx]) {
        gScore[neighborIdx] = tentativeG;
        parent[neighborIdx] = currentIdx;

        const h = manhattan(neighbor, end);
        heap.push({ idx: neighborIdx, f: tentativeG + h, h });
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
