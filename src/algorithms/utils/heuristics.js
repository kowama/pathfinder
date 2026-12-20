export function manhattan(a, b) {
  return Math.abs(a.row - b.row) + Math.abs(a.col - b.col);
}

export function euclidean(a, b) {
  return Math.hypot(a.row - b.row, a.col - b.col);
}
