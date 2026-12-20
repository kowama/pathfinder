export function toIndex(row, col, cols) {
  return row * cols + col;
}

export function fromIndex(index, cols) {
  return {
    row: Math.floor(index / cols),
    col: index % cols,
  };
}

/**
 * Remonte le tableau `parent` depuis `end` jusqu'à `start`.
 * Retourne le chemin ordonné de Start vers End, ou [] si la cible est inatteignable.
 */
export function reconstructPath(parent, start, end, cols) {
  const startIdx = toIndex(start.row, start.col, cols);
  const endIdx = toIndex(end.row, end.col, cols);

  if (startIdx !== endIdx && parent[endIdx] === -1) {
    return [];
  }

  const path = [];
  let current = endIdx;

  while (current !== -1) {
    path.push(fromIndex(current, cols));
    if (current === startIdx) break;
    current = parent[current];
  }

  path.reverse();
  return path;
}

/**
 * Calcule le coût total du chemin (nombre de pas en non-pondéré,
 * somme des poids des cellules traversées en pondéré).
 */
export function calculatePathCost(grid, path, { weighted = false } = {}) {
  if (path.length === 0) return null;
  if (!weighted) return Math.max(0, path.length - 1);

  let cost = 0;
  for (let i = 1; i < path.length; i++) {
    const cell = grid.getCell(path[i].row, path[i].col);
    cost += cell ? cell.weight : 1;
  }
  return cost;
}
/**
 * Merges the forward parent chain (start -> meeting) and backward parent chain
 * (meeting -> end) into a single ordered path.
 */
export function reconstructBidirectionalPath(
  parentF,
  parentB,
  start,
  end,
  meetingIdx,
  cols
) {
  if (meetingIdx === -1) return [];

  const startIdx = toIndex(start.row, start.col, cols);
  const endIdx = toIndex(end.row, end.col, cols);

  const forwardPath = [];
  let curr = meetingIdx;
  while (curr !== -1) {
    forwardPath.push(fromIndex(curr, cols));
    if (curr === startIdx) break;
    curr = parentF[curr];
  }
  forwardPath.reverse();

  curr = parentB[meetingIdx];
  while (curr !== -1) {
    forwardPath.push(fromIndex(curr, cols));
    if (curr === endIdx) break;
    curr = parentB[curr];
  }

  return forwardPath;
}
