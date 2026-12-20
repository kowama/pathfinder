function randomFrom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function getEvenNumbers(min, max) {
  const result = [];
  const start = min % 2 === 0 ? min : min + 1;
  for (let n = start; n <= max; n += 2) {
    result.push(n);
  }
  return result;
}

function getOddNumbers(min, max) {
  const result = [];
  const start = min % 2 === 1 ? min : min + 1;
  for (let n = start; n <= max; n += 2) {
    result.push(n);
  }
  return result;
}

function getProtectedKeys(endpoint, rows, cols) {
  const protectedKeys = new Set([`${endpoint.row},${endpoint.col}`]);

  // Si le nœud est sur une case (paire, paire) ou sur la bordure externe,
  // on ouvre le pas vers le couloir (impair, impair) le plus proche.
  const targetRow =
    endpoint.row % 2 === 1
      ? endpoint.row
      : endpoint.row === 0
        ? 1
        : Math.max(1, endpoint.row - 1);
  const targetCol =
    endpoint.col % 2 === 1
      ? endpoint.col
      : endpoint.col === 0
        ? 1
        : Math.max(1, endpoint.col - 1);

  if (targetRow < rows - 1 && targetCol < cols - 1) {
    protectedKeys.add(`${targetRow},${endpoint.col}`);
    protectedKeys.add(`${targetRow},${targetCol}`);
  }

  return protectedKeys;
}

export function recursiveDivision(grid) {
  const { rows, cols, start, end } = grid;
  const wallOrder = [];
  const added = new Set();

  const protectedKeys = new Set([
    ...getProtectedKeys(start, rows, cols),
    ...getProtectedKeys(end, rows, cols),
  ]);

  const addWall = (row, col) => {
    const key = `${row},${col}`;
    if (added.has(key) || protectedKeys.has(key)) return;
    added.add(key);
    wallOrder.push({ row, col });
  };

  // 1. Bordure extérieure
  for (let c = 0; c < cols; c++) addWall(0, c);
  for (let r = 1; r < rows; r++) addWall(r, cols - 1);
  for (let c = cols - 2; c >= 0; c--) addWall(rows - 1, c);
  for (let r = rows - 2; r >= 1; r--) addWall(r, 0);

  // 2. Division récursive de l'intérieur
  function divide(rowStart, rowEnd, colStart, colEnd) {
    const height = rowEnd - rowStart + 1;
    const width = colEnd - colStart + 1;
    if (height < 3 || width < 3) return;

    const horizontal =
      height > width
        ? true
        : width > height
          ? false
          : Math.random() < 0.5;

    if (horizontal) {
      const possibleRows = getEvenNumbers(rowStart + 1, rowEnd - 1);
      const possiblePassages = getOddNumbers(colStart, colEnd);
      if (possibleRows.length === 0 || possiblePassages.length === 0) return;

      const wallRow = randomFrom(possibleRows);
      const passageCol = randomFrom(possiblePassages);

      for (let c = colStart; c <= colEnd; c++) {
        if (c !== passageCol) addWall(wallRow, c);
      }

      divide(rowStart, wallRow - 1, colStart, colEnd);
      divide(wallRow + 1, rowEnd, colStart, colEnd);
    } else {
      const possibleCols = getEvenNumbers(colStart + 1, colEnd - 1);
      const possiblePassages = getOddNumbers(rowStart, rowEnd);
      if (possibleCols.length === 0 || possiblePassages.length === 0) return;

      const wallCol = randomFrom(possibleCols);
      const passageRow = randomFrom(possiblePassages);

      for (let r = rowStart; r <= rowEnd; r++) {
        if (r !== passageRow) addWall(r, wallCol);
      }

      divide(rowStart, rowEnd, colStart, wallCol - 1);
      divide(rowStart, rowEnd, wallCol + 1, colEnd);
    }
  }

  divide(1, rows - 2, 1, cols - 2);
  return wallOrder;
}
