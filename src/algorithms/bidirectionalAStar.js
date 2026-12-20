import { MinHeap } from './utils/minHeap.js';
import { manhattan } from './utils/heuristics.js';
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

export function bidirectionalAStar(grid, start, end) {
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

  const gF = new Float64Array(totalCells).fill(Infinity);
  const gB = new Float64Array(totalCells).fill(Infinity);
  const closedF = new Uint8Array(totalCells);
  const closedB = new Uint8Array(totalCells);
  const recorded = new Uint8Array(totalCells);
  const parentF = new Int32Array(totalCells).fill(-1);
  const parentB = new Int32Array(totalCells).fill(-1);

  const heapF = new MinHeap((a, b) => a.f - b.f || a.h - b.h);
  const heapB = new MinHeap((a, b) => a.f - b.f || a.h - b.h);

  const potentialForward = (node) =>
    (manhattan(node, end) - manhattan(node, start)) * 0.5;

  const initialH = manhattan(start, end);
  gF[startIdx] = 0;
  gB[endIdx] = 0;
  heapF.push({ idx: startIdx, f: initialH * 0.5, h: initialH });
  heapB.push({ idx: endIdx, f: initialH * 0.5, h: initialH });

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
    if (topF.f + topB.f >= bestCost) break;

    const expandForward =
      topF.f === topB.f ? !lastWasForward : topF.f < topB.f;
    lastWasForward = expandForward;

    if (expandForward) {
      const { idx: currentIdx } = heapF.pop();
      closedF[currentIdx] = 1;
      recordVisit(currentIdx);

      const { row, col } = fromIndex(currentIdx, cols);
      for (const neighbor of grid.getNeighbors(row, col)) {
        const neighborIdx = toIndex(neighbor.row, neighbor.col, cols);
        if (closedF[neighborIdx]) continue;

        const tentativeG = gF[currentIdx] + neighbor.weight;
        if (tentativeG < gF[neighborIdx]) {
          gF[neighborIdx] = tentativeG;
          parentF[neighborIdx] = currentIdx;

          const pF = potentialForward(neighbor);
          heapF.push({
            idx: neighborIdx,
            f: tentativeG + pF,
            h: manhattan(neighbor, end),
          });

          const totalCost = tentativeG + gB[neighborIdx];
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

      for (const neighbor of grid.getNeighbors(row, col)) {
        const neighborIdx = toIndex(neighbor.row, neighbor.col, cols);
        if (closedB[neighborIdx]) continue;

        const tentativeG = gB[currentIdx] + currentCell.weight;
        if (tentativeG < gB[neighborIdx]) {
          gB[neighborIdx] = tentativeG;
          parentB[neighborIdx] = currentIdx;

          const pB = -potentialForward(neighbor);
          heapB.push({
            idx: neighborIdx,
            f: tentativeG + pB,
            h: manhattan(neighbor, start),
          });

          const totalCost = gF[neighborIdx] + tentativeG;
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
