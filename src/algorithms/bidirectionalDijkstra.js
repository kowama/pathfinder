import { MinHeap } from './utils/minHeap.js';
import {
  toIndex,
  fromIndex,
  reconstructBidirectionalPath,
  calculatePathCost,
} from './utils/pathUtils.js';

function peekValid(heap, closed) {
  while (!heap.isEmpty() && closed[heap.peek().idx]) {
    heap.pop();
  }
  return heap.peek();
}

export function bidirectionalDijkstra(grid, start, end) {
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

  const distF = new Float64Array(totalCells).fill(Infinity);
  const distB = new Float64Array(totalCells).fill(Infinity);
  const closedF = new Uint8Array(totalCells);
  const closedB = new Uint8Array(totalCells);
  const recorded = new Uint8Array(totalCells);
  const parentF = new Int32Array(totalCells).fill(-1);
  const parentB = new Int32Array(totalCells).fill(-1);

  const heapF = new MinHeap((a, b) => a.dist - b.dist);
  const heapB = new MinHeap((a, b) => a.dist - b.dist);

  distF[startIdx] = 0;
  distB[endIdx] = 0;
  heapF.push({ idx: startIdx, dist: 0 });
  heapB.push({ idx: endIdx, dist: 0 });

  const visitedOrder = [];
  const recordVisit = (idx) => {
    if (recorded[idx]) return;
    recorded[idx] = 1;
    visitedOrder.push(fromIndex(idx, cols));
  };

  let bestCost = Infinity;
  let meetingIdx = -1;
  let lastWasForward = false;

  while (true) {
    const topF = peekValid(heapF, closedF);
    const topB = peekValid(heapB, closedB);
    if (!topF || !topB) break;
    if (topF.dist + topB.dist >= bestCost) break;

    const expandForward =
      topF.dist === topB.dist ? !lastWasForward : topF.dist < topB.dist;
    lastWasForward = expandForward;

    if (expandForward) {
      const { idx: currentIdx } = heapF.pop();
      closedF[currentIdx] = 1;
      recordVisit(currentIdx);

      const { row, col } = fromIndex(currentIdx, cols);
      for (const neighbor of grid.getNeighbors(row, col)) {
        const neighborIdx = toIndex(neighbor.row, neighbor.col, cols);
        if (closedF[neighborIdx]) continue;

        const nextDist = distF[currentIdx] + neighbor.weight;
        if (nextDist < distF[neighborIdx]) {
          distF[neighborIdx] = nextDist;
          parentF[neighborIdx] = currentIdx;
          heapF.push({ idx: neighborIdx, dist: nextDist });

          const totalCost = nextDist + distB[neighborIdx];
          if (totalCost < bestCost) {
            bestCost = totalCost;
            meetingIdx = neighborIdx;
          }
        }
      }
    } else {
      const { idx: currentIdx } = heapB.pop();
      closedB[currentIdx] = 1;
      recordVisit(currentIdx);

      const { row, col } = fromIndex(currentIdx, cols);
      const currentCell = grid.getCell(row, col);

      // Forward edge neighbor -> current costs currentCell.weight
      for (const neighbor of grid.getNeighbors(row, col)) {
        const neighborIdx = toIndex(neighbor.row, neighbor.col, cols);
        if (closedB[neighborIdx]) continue;

        const nextDist = distB[currentIdx] + currentCell.weight;
        if (nextDist < distB[neighborIdx]) {
          distB[neighborIdx] = nextDist;
          parentB[neighborIdx] = currentIdx;
          heapB.push({ idx: neighborIdx, dist: nextDist });

          const totalCost = distF[neighborIdx] + nextDist;
          if (totalCost < bestCost) {
            bestCost = totalCost;
            meetingIdx = neighborIdx;
          }
        }
      }
    }
  }

  const shortestPath = reconstructBidirectionalPath(
    parentF,
    parentB,
    start,
    end,
    meetingIdx,
    cols
  );
  const pathCost = calculatePathCost(grid, shortestPath, { weighted: true });

  return {
    visitedOrder,
    shortestPath,
    found: shortestPath.length > 0,
    pathCost,
  };
}
