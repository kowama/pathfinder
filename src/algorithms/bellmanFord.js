import {
  toIndex,
  fromIndex,
  reconstructPath,
  calculatePathCost,
} from './utils/pathUtils.js';

export function bellmanFord(grid, start, end) {
  const { rows, cols } = grid;
  const totalCells = rows * cols;

  const dist = new Float64Array(totalCells).fill(Infinity);
  const parent = new Int32Array(totalCells).fill(-1);
  const inQueue = new Uint8Array(totalCells);
  const recorded = new Uint8Array(totalCells);

  const startIdx = toIndex(start.row, start.col, cols);
  dist[startIdx] = 0;

  const queue = [startIdx];
  let head = 0;
  inQueue[startIdx] = 1;

  const visitedOrder = [];

  while (head < queue.length) {
    const currentIdx = queue[head++];
    inQueue[currentIdx] = 0;

    const { row, col } = fromIndex(currentIdx, cols);
    if (!recorded[currentIdx]) {
      recorded[currentIdx] = 1;
      visitedOrder.push({ row, col });
    }

    for (const neighbor of grid.getNeighbors(row, col)) {
      const neighborIdx = toIndex(neighbor.row, neighbor.col, cols);
      const nextDist = dist[currentIdx] + neighbor.weight;

      if (nextDist < dist[neighborIdx]) {
        dist[neighborIdx] = nextDist;
        parent[neighborIdx] = currentIdx;

        if (!inQueue[neighborIdx]) {
          inQueue[neighborIdx] = 1;
          queue.push(neighborIdx);
        }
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
