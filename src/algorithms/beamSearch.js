import { manhattan } from './utils/heuristics.js';
import {
  toIndex,
  fromIndex,
  reconstructPath,
  calculatePathCost,
} from './utils/pathUtils.js';

const BEAM_WIDTH = 12;

export function beamSearch(grid, start, end) {
  const { rows, cols } = grid;
  const totalCells = rows * cols;

  const visited = new Uint8Array(totalCells);
  const parent = new Int32Array(totalCells).fill(-1);

  const startIdx = toIndex(start.row, start.col, cols);
  const endIdx = toIndex(end.row, end.col, cols);

  let frontier = [startIdx];
  visited[startIdx] = 1;

  const visitedOrder = [];
  let found = false;

  while (frontier.length > 0 && !found) {
    const nextCandidates = [];

    for (const currentIdx of frontier) {
      const { row, col } = fromIndex(currentIdx, cols);
      visitedOrder.push({ row, col });

      if (currentIdx === endIdx) {
        found = true;
        break;
      }

      for (const neighbor of grid.getNeighbors(row, col)) {
        const neighborIdx = toIndex(neighbor.row, neighbor.col, cols);
        if (visited[neighborIdx]) continue;

        visited[neighborIdx] = 1;
        parent[neighborIdx] = currentIdx;
        nextCandidates.push({
          idx: neighborIdx,
          h: manhattan(neighbor, end),
        });
      }
    }

    if (found) break;

    nextCandidates.sort((a, b) => a.h - b.h);
    frontier = nextCandidates.slice(0, BEAM_WIDTH).map((item) => item.idx);
  }

  const shortestPath = found ? reconstructPath(parent, start, end, cols) : [];
  const pathCost = calculatePathCost(grid, shortestPath, { weighted: false });

  return {
    visitedOrder,
    shortestPath,
    found: shortestPath.length > 0,
    pathCost,
  };
}
