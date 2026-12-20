export const DEFAULT_WEIGHT = 1;
export const HEAVY_WEIGHT = 5;

const CARDINAL_DIRS = [
  [-1, 0], // up
  [0, 1],  // right
  [1, 0],  // down
  [0, -1], // left
];

function createCell(row, col) {
  return {
    row,
    col,
    isWall: false,
    weight: DEFAULT_WEIGHT,
    isVisited: false,
    isPath: false,
  };
}

function getDefaultEndpoints(rows, cols) {
  const midRow = Math.floor(rows / 2);
  const startCol = Math.max(0, Math.floor(cols * 0.2));
  let endCol = Math.min(cols - 1, Math.floor(cols * 0.8));

  if (endCol === startCol && cols > 1) {
    endCol = startCol === 0 ? 1 : startCol - 1;
  }

  return {
    start: { row: midRow, col: startCol },
    end: { row: midRow, col: endCol },
  };
}

export class GridModel {
  constructor(rows = 21, cols = 45) {
    this.rows = rows;
    this.cols = cols;
    this.cells = this.#buildCells(rows, cols);

    const { start, end } = getDefaultEndpoints(rows, cols);
    this.start = start;
    this.end = end;
  }

  #buildCells(rows, cols) {
    return Array.from({ length: rows }, (_, row) =>
      Array.from({ length: cols }, (_, col) => createCell(row, col))
    );
  }

  inBounds(row, col) {
    return row >= 0 && row < this.rows && col >= 0 && col < this.cols;
  }

  getCell(row, col) {
    if (!this.inBounds(row, col)) return null;
    return this.cells[row][col];
  }

  isStart(row, col) {
    return this.start.row === row && this.start.col === col;
  }

  isEnd(row, col) {
    return this.end.row === row && this.end.col === col;
  }

  setStart(row, col) {
    const cell = this.getCell(row, col);
    if (!cell || this.isEnd(row, col) || cell.isWall) return false;
    if (this.isStart(row, col)) return false;

    this.start = { row, col };
    return true;
  }

  setEnd(row, col) {
    const cell = this.getCell(row, col);
    if (!cell || this.isStart(row, col) || cell.isWall) return false;
    if (this.isEnd(row, col)) return false;

    this.end = { row, col };
    return true;
  }

  setWall(row, col, isWall) {
    const cell = this.getCell(row, col);
    if (!cell || this.isStart(row, col) || this.isEnd(row, col)) return false;

    const next = Boolean(isWall);
    if (cell.isWall === next) return false;

    cell.isWall = next;
    if (next) {
      cell.weight = DEFAULT_WEIGHT;
      cell.isVisited = false;
      cell.isPath = false;
    }
    return true;
  }

  setWeight(row, col, isHeavy) {
    const cell = this.getCell(row, col);
    if (!cell || this.isStart(row, col) || this.isEnd(row, col)) return false;

    const nextWeight = isHeavy ? HEAVY_WEIGHT : DEFAULT_WEIGHT;
    if (!cell.isWall && cell.weight === nextWeight) return false;

    cell.isWall = false;
    cell.weight = nextWeight;
    return true;
  }

  clearCell(row, col) {
    const cell = this.getCell(row, col);
    if (!cell || this.isStart(row, col) || this.isEnd(row, col)) return false;
    if (!cell.isWall && cell.weight === DEFAULT_WEIGHT) return false;

    cell.isWall = false;
    cell.weight = DEFAULT_WEIGHT;
    return true;
  }

  setVisited(row, col, value = true) {
    const cell = this.getCell(row, col);
    if (!cell || cell.isWall) return false;
    cell.isVisited = Boolean(value);
    return true;
  }

  setPath(row, col, value = true) {
    const cell = this.getCell(row, col);
    if (!cell || cell.isWall) return false;
    cell.isPath = Boolean(value);
    return true;
  }

  getNeighbors(row, col, { includeWalls = false } = {}) {
    const neighbors = [];

    for (const [dRow, dCol] of CARDINAL_DIRS) {
      const cell = this.getCell(row + dRow, col + dCol);
      if (!cell) continue;
      if (!includeWalls && cell.isWall) continue;
      neighbors.push(cell);
    }

    return neighbors;
  }

  /** Clears only search visualization states, keeping walls and weights intact. */
  resetPath() {
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        this.cells[r][c].isVisited = false;
        this.cells[r][c].isPath = false;
      }
    }
  }

  /** Clears all terrain and search states while keeping Start and End positions. */
  clearBoard() {
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const cell = this.cells[r][c];
        cell.isWall = false;
        cell.weight = DEFAULT_WEIGHT;
        cell.isVisited = false;
        cell.isPath = false;
      }
    }
  }

  /** Resizes the grid while preserving terrain within the overlapping area. */
  resize(newRows, newCols) {
    if (newRows < 2 || newCols < 2) return false;
    if (newRows === this.rows && newCols === this.cols) return false;

    const nextCells = this.#buildCells(newRows, newCols);
    const copyRows = Math.min(this.rows, newRows);
    const copyCols = Math.min(this.cols, newCols);

    for (let r = 0; r < copyRows; r++) {
      for (let c = 0; c < copyCols; c++) {
        nextCells[r][c].isWall = this.cells[r][c].isWall;
        nextCells[r][c].weight = this.cells[r][c].weight;
      }
    }

    this.rows = newRows;
    this.cols = newCols;
    this.cells = nextCells;

    // Keep endpoints inside the new bounds and clear any wall beneath them
    this.start = {
      row: Math.min(this.start.row, newRows - 1),
      col: Math.min(this.start.col, newCols - 1),
    };
    this.end = {
      row: Math.min(this.end.row, newRows - 1),
      col: Math.min(this.end.col, newCols - 1),
    };

    if (this.isStart(this.end.row, this.end.col)) {
      const defaults = getDefaultEndpoints(newRows, newCols);
      this.start = defaults.start;
      this.end = defaults.end;
    }

    const startCell = this.getCell(this.start.row, this.start.col);
    const endCell = this.getCell(this.end.row, this.end.col);
    startCell.isWall = false;
    startCell.weight = DEFAULT_WEIGHT;
    endCell.isWall = false;
    endCell.weight = DEFAULT_WEIGHT;

    return true;
  }
}
