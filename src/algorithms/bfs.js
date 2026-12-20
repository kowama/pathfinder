import {
  toIndex,
  fromIndex,
  reconstructPath,
  calculatePathCost,
} from './utils/pathUtils.js';

export function bfs(grid, start, end) {
  const { rows, cols } = grid;
  const totalCells = rows * cols;

  const visited = new Uint8Array(totalCells);
  const parent = new Int32Array(totalCells).fill(-1);

  const startIdx = toIndex(start.row, start.col, cols);
  const endIdx = toIndex(end.row, end.col, cols);

  const queue = [startIdx];
  let head = 0;
  visited[startIdx] = 1;

  const visitedOrder = [];

  while (head < queue.length) {
    const currentIdx = queue[head++];
    const { row, col } = fromIndex(currentIdx, cols);
    visitedOrder.push({ row, col });

    if (currentIdx === endIdx) break;

    for (const neighbor of grid.getNeighbors(row, col)) {
      const neighborIdx = toIndex(neighbor.row, neighbor.col, cols);
      if (visited[neighborIdx]) continue;

      visited[neighborIdx] = 1;
      parent[neighborIdx] = currentIdx;
      queue.push(neighborIdx);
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
