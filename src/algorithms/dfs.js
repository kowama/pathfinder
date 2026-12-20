import {
  toIndex,
  fromIndex,
  reconstructPath,
  calculatePathCost,
} from './utils/pathUtils.js';

export function dfs(grid, start, end) {
  const { rows, cols } = grid;
  const totalCells = rows * cols;

  const visited = new Uint8Array(totalCells);
  const parent = new Int32Array(totalCells).fill(-1);

  const startIdx = toIndex(start.row, start.col, cols);
  const endIdx = toIndex(end.row, end.col, cols);

  const stack = [{ idx: startIdx, from: -1 }];
  const visitedOrder = [];

  while (stack.length > 0) {
    const { idx: currentIdx, from } = stack.pop();
    if (visited[currentIdx]) continue;

    visited[currentIdx] = 1;
    parent[currentIdx] = from;

    const { row, col } = fromIndex(currentIdx, cols);
    visitedOrder.push({ row, col });

    if (currentIdx === endIdx) break;

    const neighbors = grid.getNeighbors(row, col);
    for (let i = neighbors.length - 1; i >= 0; i--) {
      const neighborIdx = toIndex(neighbors[i].row, neighbors[i].col, cols);
      if (!visited[neighborIdx]) {
        stack.push({ idx: neighborIdx, from: currentIdx });
      }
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
