import {
  toIndex,
  fromIndex,
  reconstructBidirectionalPath,
  calculatePathCost,
} from './utils/pathUtils.js';

export function bidirectionalBfs(grid, start, end) {
  const { rows, cols } = grid;
  const totalCells = rows * cols;
  const startIdx = toIndex(start.row, start.col, cols);
  const endIdx = toIndex(end.row, end.col, cols);

  if (startIdx === endIdx) {
    return {
      visitedOrder: [start],
      shortestPath: [start],
      found: true,
      pathCost: 0,
    };
  }

  const visitedF = new Uint8Array(totalCells);
  const visitedB = new Uint8Array(totalCells);
  const recorded = new Uint8Array(totalCells);
  const parentF = new Int32Array(totalCells).fill(-1);
  const parentB = new Int32Array(totalCells).fill(-1);

  let frontierF = [startIdx];
  let frontierB = [endIdx];
  visitedF[startIdx] = 1;
  visitedB[endIdx] = 1;

  const visitedOrder = [];
  const recordVisit = (idx) => {
    if (recorded[idx]) return;
    recorded[idx] = 1;
    visitedOrder.push(fromIndex(idx, cols));
  };

  let meetingIdx = -1;
  let expandForward = true;

  while (frontierF.length > 0 && frontierB.length > 0 && meetingIdx === -1) {
    const frontier = expandForward ? frontierF : frontierB;
    const ownVisited = expandForward ? visitedF : visitedB;
    const otherVisited = expandForward ? visitedB : visitedF;
    const ownParent = expandForward ? parentF : parentB;
    const nextFrontier = [];

    for (const currentIdx of frontier) {
      recordVisit(currentIdx);
      const { row, col } = fromIndex(currentIdx, cols);

      for (const neighbor of grid.getNeighbors(row, col)) {
        const neighborIdx = toIndex(neighbor.row, neighbor.col, cols);
        if (ownVisited[neighborIdx]) continue;

        ownVisited[neighborIdx] = 1;
        ownParent[neighborIdx] = currentIdx;

        if (otherVisited[neighborIdx]) {
          recordVisit(neighborIdx);
          meetingIdx = neighborIdx;
          break;
        }

        nextFrontier.push(neighborIdx);
      }

      if (meetingIdx !== -1) break;
    }

    if (expandForward) {
      frontierF = nextFrontier;
    } else {
      frontierB = nextFrontier;
    }

    expandForward = !expandForward;
  }

  const shortestPath = reconstructBidirectionalPath(
    parentF,
    parentB,
    start,
    end,
    meetingIdx,
    cols
  );
  const pathCost = calculatePathCost(grid, shortestPath, { weighted: false });

  return {
    visitedOrder,
    shortestPath,
    found: shortestPath.length > 0,
    pathCost,
  };
}
