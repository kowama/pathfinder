const WALL_DENSITY = 0.28;

export function randomNoise(grid) {
  const { rows, cols } = grid;
  const wallOrder = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid.isStart(r, c) || grid.isEnd(r, c)) continue;
      if (Math.random() < WALL_DENSITY) {
        wallOrder.push({ row: r, col: c });
      }
    }
  }

  // Mélange de Fisher-Yates pour une apparition progressive organique
  for (let i = wallOrder.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [wallOrder[i], wallOrder[j]] = [wallOrder[j], wallOrder[i]];
  }

  return wallOrder;
}
