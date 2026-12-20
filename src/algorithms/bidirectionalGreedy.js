import { MinHeap } from './utils/minHeap.js';
import { manhattan } from './utils/heuristics.js';
import {
  toIndex,
  fromIndex,
  reconstructBidirectionalPath,
  calculatePathCost,
} from './utils/pathUtils.js';

export function bidirectionalGreedy(grid, start, end) {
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

  const heapF = new MinHeap((a, b) => a.h - b.h);
  const heapB = new MinHeap((a, b) => a.h - b.h);

  visitedF[startIdx] = 1;
  visitedB[endIdx] = 1;
  heapF.push({ idx: startIdx, h: manhattan(start, end) });
  heapB.push({ idx: endIdx, h: manhattan(end, start) });

  const visitedOrder = [];
  const recordVisit = (idx) => {
    if (recorded[idx]) return;
    recorded[idx] = 1;
    visitedOrder.push(fromIndex(idx, cols));
  };

  let meetingIdx = -1;
  let expandForward = true;

  while (!heapF.isEmpty() && !heapB.isEmpty() && meetingIdx === -1) {
    const heap = expandForward ? heapF : heapB;
    const target = expandForward ? end : start;
    const ownVisited = expandForward ? visitedF : visitedB;
    const otherVisited = expandForward ? visitedB : visitedF;
    const ownParent = expandForward ? parentF : parentB;

    const { idx: currentIdx } = heap.pop();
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

      heap.push({ idx: neighborIdx, h: manhattan(neighbor, target) });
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
