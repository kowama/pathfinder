import { DEFAULT_WEIGHT } from '../state/gridModel.js';
import { DRAW_TOOL } from '../state/appState.js';

/**
 * Retourne toutes les cellules sur le segment entre (r0, c0) et (r1, c1)
 * via l'algorithme de tracé de ligne de Bresenham.
 */
function getLineCells(r0, c0, r1, c1) {
  const points = [];
  let row = r0;
  let col = c0;

  const dCol = Math.abs(c1 - c0);
  const dRow = Math.abs(r1 - r0);
  const stepCol = c0 < c1 ? 1 : -1;
  const stepRow = r0 < r1 ? 1 : -1;
  let err = dCol - dRow;

  while (true) {
    points.push({ row, col });
    if (row === r1 && col === c1) break;

    const e2 = err * 2;
    if (e2 > -dRow) {
      err -= dRow;
      col += stepCol;
    }
    if (e2 < dCol) {
      err += dCol;
      row += stepRow;
    }
  }

  return points;
}

export class CanvasInput {
  #canvas;
  #grid;
  #appState;
  #renderer;
  #onEndpointMoved;
  #onTerrainEdited;

  #mode = null; // 'drag-start' | 'drag-end' | 'paint-wall' | 'paint-weight' | 'erase'
  #activePointerId = null;
  #lastCell = null;

  constructor({
    canvas,
    grid,
    appState,
    renderer,
    onEndpointMoved = null,
    onTerrainEdited = null,
  }) {
    this.#canvas = canvas;
    this.#grid = grid;
    this.#appState = appState;
    this.#renderer = renderer;
    this.#onEndpointMoved = onEndpointMoved;
    this.#onTerrainEdited = onTerrainEdited;

    this.#bindEvents();
    this.#updateCursor(null);
  }

  #bindEvents() {
    this.#canvas.addEventListener('pointerdown', this.#handlePointerDown);
    this.#canvas.addEventListener('pointermove', this.#handlePointerMove);
    this.#canvas.addEventListener('pointerup', this.#handlePointerUp);
    this.#canvas.addEventListener('pointercancel', this.#handlePointerUp);
    this.#canvas.addEventListener('pointerleave', this.#handlePointerLeave);
    this.#canvas.addEventListener('contextmenu', this.#handleContextMenu);
  }

  #handleContextMenu = (event) => {
    event.preventDefault();
  };

  #handlePointerDown = (event) => {
    if (this.#appState.isRunning()) return;
    if (event.button !== 0 && event.button !== 2) return;

    const cell = this.#renderer.getCellFromClientPoint(
      event.clientX,
      event.clientY
    );
    if (!cell) return;

    this.#activePointerId = event.pointerId;
    this.#canvas.setPointerCapture(event.pointerId);
    this.#appState.setHoveredCell(cell);

    // Clic gauche sur Start ou End -> mode déplacement
    if (event.button === 0 && this.#grid.isStart(cell.row, cell.col)) {
      this.#mode = 'drag-start';
      this.#lastCell = cell;
      this.#updateCursor(cell);
      return;
    }

    if (event.button === 0 && this.#grid.isEnd(cell.row, cell.col)) {
      this.#mode = 'drag-end';
      this.#lastCell = cell;
      this.#updateCursor(cell);
      return;
    }

    // Détermine l'action pour tout le tracé (peindre ou effacer)
    const gridCell = this.#grid.getCell(cell.row, cell.col);
    if (event.button === 2) {
      this.#mode = 'erase';
    } else if (this.#appState.tool === DRAW_TOOL.WALL) {
      this.#mode = gridCell.isWall ? 'erase' : 'paint-wall';
    } else {
      this.#mode =
        gridCell.weight > DEFAULT_WEIGHT ? 'erase' : 'paint-weight';
    }

    const changed = this.#applyTerrainAt(cell.row, cell.col);
    if (changed) {
      this.#renderer.requestRender();
      this.#onTerrainEdited?.();
    }

    this.#lastCell = cell;
    this.#updateCursor(cell);
  };

  #handlePointerMove = (event) => {
    if (this.#appState.isRunning()) {
      this.#appState.setHoveredCell(null);
      this.#updateCursor(null);
      return;
    }

    const cell = this.#renderer.getCellFromClientPoint(
      event.clientX,
      event.clientY
    );
    this.#appState.setHoveredCell(cell);
    this.#updateCursor(cell);

    if (this.#mode === null || event.pointerId !== this.#activePointerId) {
      return;
    }

    // Si le pointeur sort temporairement du canvas, on coupe le segment
    // pour éviter de tracer une grande ligne au retour
    if (!cell) {
      this.#lastCell = null;
      return;
    }

    if (this.#mode === 'drag-start') {
      if (this.#grid.setStart(cell.row, cell.col)) {
        this.#renderer.requestRender();
        this.#onEndpointMoved?.();
      }
      this.#lastCell = cell;
      return;
    }

    if (this.#mode === 'drag-end') {
      if (this.#grid.setEnd(cell.row, cell.col)) {
        this.#renderer.requestRender();
        this.#onEndpointMoved?.();
      }
      this.#lastCell = cell;
      return;
    }

    // Interpolation Bresenham entre la dernière cellule et la cellule courante
    const strokeCells = this.#lastCell
      ? getLineCells(this.#lastCell.row, this.#lastCell.col, cell.row, cell.col)
      : [cell];

    let changed = false;
    for (const point of strokeCells) {
      if (this.#applyTerrainAt(point.row, point.col)) {
        changed = true;
      }
    }

    if (changed) {
      this.#renderer.requestRender();
      this.#onTerrainEdited?.();
    }

    this.#lastCell = cell;
  };

  #handlePointerUp = (event) => {
    if (event.pointerId !== this.#activePointerId) return;

    if (this.#canvas.hasPointerCapture(event.pointerId)) {
      this.#canvas.releasePointerCapture(event.pointerId);
    }

    this.#mode = null;
    this.#activePointerId = null;
    this.#lastCell = null;

    const cell = this.#renderer.getCellFromClientPoint(
      event.clientX,
      event.clientY
    );
    this.#updateCursor(cell);
  };

  #handlePointerLeave = () => {
    if (this.#mode !== null) return;
    this.#appState.setHoveredCell(null);
    this.#updateCursor(null);
  };

  #applyTerrainAt(row, col) {
    if (this.#mode === 'paint-wall') {
      return this.#grid.setWall(row, col, true);
    }
    if (this.#mode === 'paint-weight') {
      return this.#grid.setWeight(row, col, true);
    }
    if (this.#mode === 'erase') {
      return this.#grid.clearCell(row, col);
    }
    return false;
  }

  #updateCursor(cell) {
    if (this.#appState.isRunning()) {
      this.#canvas.style.cursor = 'not-allowed';
      return;
    }

    if (this.#mode === 'drag-start' || this.#mode === 'drag-end') {
      this.#canvas.style.cursor = 'grabbing';
      return;
    }

    if (
      cell &&
      (this.#grid.isStart(cell.row, cell.col) ||
        this.#grid.isEnd(cell.row, cell.col))
    ) {
      this.#canvas.style.cursor = 'grab';
      return;
    }

    this.#canvas.style.cursor = 'crosshair';
  }

  destroy() {
    this.#canvas.removeEventListener('pointerdown', this.#handlePointerDown);
    this.#canvas.removeEventListener('pointermove', this.#handlePointerMove);
    this.#canvas.removeEventListener('pointerup', this.#handlePointerUp);
    this.#canvas.removeEventListener('pointercancel', this.#handlePointerUp);
    this.#canvas.removeEventListener('pointerleave', this.#handlePointerLeave);
    this.#canvas.removeEventListener('contextmenu', this.#handleContextMenu);
  }
}
