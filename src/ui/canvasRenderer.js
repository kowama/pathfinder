import { DEFAULT_WEIGHT } from '../state/gridModel.js';

const DEFAULT_CELL_SIZE = 26;
const MIN_GRID_DIM = 5;
const CANVAS_BORDER_PX = 2; // 1px de bordure de chaque côté sur #grid-canvas

function readThemePalette() {
  const styles = getComputedStyle(document.documentElement);
  const token = (name, fallback) =>
    styles.getPropertyValue(name).trim() || fallback;

  return {
    bgGrid: token('--bg-grid', '#0b1220'),
    gridLine: token('--grid-line', 'rgba(148, 163, 184, 0.14)'),
    wall: token('--node-wall', '#475569'),
    weight: token('--node-weight', '#a855f7'),
    weightTint: token('--node-weight-tint', 'rgba(168, 85, 247, 0.22)'),
    visited: token('--node-visited', '#0284c7'),
    path: token('--node-path', '#facc15'),
    start: token('--node-start', '#22c55e'),
    end: token('--node-end', '#ef4444'),
    iconInk: token('--node-icon-ink', '#0f172a'),
    weightOnPath: token('--node-weight-on-path', '#0f172a'),
    hoverFill: token('--hover-fill', 'rgba(248, 250, 252, 0.12)'),
    hoverStroke: token('--hover-stroke', 'rgba(248, 250, 252, 0.45)'),
  };
}


export class CanvasRenderer {
  #canvas;
  #container;
  #ctx;
  #grid;
  #appState;
  #onResize;
  #palette;
  #resizeObserver;
  #isDirty = false;
  #rafId = null;

  constructor({
    canvas,
    container,
    grid,
    appState,
    cellSize = DEFAULT_CELL_SIZE,
    onResize = null,
  }) {
    this.#canvas = canvas;
    this.#container = container;
    this.#ctx = canvas.getContext('2d');
    this.#grid = grid;
    this.#appState = appState;
    this.#onResize = onResize;
    this.cellSize = cellSize;

    // Hook prêt pour l'étape 6 : animations par cellule ("r,c" -> échelle 0..1)
    this.cellScales = new Map();
    this.#palette = readThemePalette();

    this.#resizeObserver = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      this.#fitToSize(width, height);
    });

    this.#resizeObserver.observe(this.#container);
  }

  /** Redimensionne le buffer HiDPI et adapte rows/cols à l'espace disponible. */
  #fitToSize(containerWidth, containerHeight) {
    const usableWidth = Math.max(0, Math.floor(containerWidth) - CANVAS_BORDER_PX);
    const usableHeight = Math.max(0, Math.floor(containerHeight) - CANVAS_BORDER_PX);

    const cols = Math.max(MIN_GRID_DIM, Math.floor(usableWidth / this.cellSize));
    const rows = Math.max(MIN_GRID_DIM, Math.floor(usableHeight / this.cellSize));

    const cssWidth = cols * this.cellSize;
    const cssHeight = rows * this.cellSize;
    const dpr = window.devicePixelRatio || 1;

    this.#canvas.style.width = `${cssWidth}px`;
    this.#canvas.style.height = `${cssHeight}px`;
    this.#canvas.width = Math.round(cssWidth * dpr);
    this.#canvas.height = Math.round(cssHeight * dpr);

    // Aligne le système de coordonnées sur les pixels CSS tout en gardant un rendu net
    this.#ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const didGridResize = this.#grid.resize(rows, cols);
    if (didGridResize && this.#onResize) {
      this.#onResize(rows, cols);
    }

    this.requestRender();
  }

  /** Traduit les coordonnées écran d'un pointeur en cellule { row, col }. */
  getCellFromClientPoint(clientX, clientY) {
    const rect = this.#canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    const col = Math.floor(x / this.cellSize);
    const row = Math.floor(y / this.cellSize);

    if (!this.#grid.inBounds(row, col)) return null;
    return { row, col };
  }

  /** Planifie un rendu au prochain frame (coalesce les appels multiples). */
  requestRender() {
    this.#isDirty = true;
    if (this.#rafId !== null) return;

    this.#rafId = requestAnimationFrame(() => {
      this.#rafId = null;
      if (!this.#isDirty) return;
      this.render();
    });
  }

  /** Exécute les passes de dessin sur le canvas. */
  render() {
    this.#isDirty = false;

    const ctx = this.#ctx;
    const size = this.cellSize;
    const { rows, cols, cells, start, end } = this.#grid;
    const width = cols * size;
    const height = rows * size;

    // Passe 1 : fond de la grille
    ctx.fillStyle = this.#palette.bgGrid;
    ctx.fillRect(0, 0, width, height);

    // Passe 2 : état des cellules (murs, visitées, chemin, poids)
    for (let r = 0; r < rows; r++) {
      const y = r * size;
      for (let c = 0; c < cols; c++) {
        const cell = cells[r][c];
        const x = c * size;

        if (cell.isWall) {
          this.#drawScaledCell(x, y, size, this.#palette.wall, r, c);
          continue;
        }

        if (cell.isPath) {
          this.#drawScaledCell(x, y, size, this.#palette.path, r, c);
        } else if (cell.isVisited) {
          this.#drawScaledCell(x, y, size, this.#palette.visited, r, c);
        } else if (cell.weight > DEFAULT_WEIGHT) {
          ctx.fillStyle = this.#palette.weightTint;
          ctx.fillRect(x, y, size, size);
        }

        if (cell.weight > DEFAULT_WEIGHT) {
          this.#drawWeightMarker(x, y, size, cell.isPath);
        }
      }
    }

    // Passe 3 : quadrillage fin (décalage 0.5px pour un trait net de 1px)
    this.#drawGridLines(rows, cols, size, width, height);

    // Passe 4 : marqueurs Start et End
    this.#drawStartMarker(start.col * size, start.row * size, size);
    this.#drawEndMarker(end.col * size, end.row * size, size);

    // Passe 5 : surbrillance de la cellule survolée
    if (this.#appState.hoveredCell) {
      const { row, col } = this.#appState.hoveredCell;
      if (this.#grid.inBounds(row, col)) {
        this.#drawHoverHighlight(col * size, row * size, size);
      }
    }
  }

  #drawScaledCell(x, y, size, color, row, col) {
    const scale = this.cellScales.get(`${row},${col}`) ?? 1;
    const ctx = this.#ctx;
    ctx.fillStyle = color;

    if (scale >= 1) {
      ctx.fillRect(x, y, size, size);
      return;
    }

    const drawSize = size * scale;
    const offset = (size - drawSize) / 2;
    ctx.fillRect(x + offset, y + offset, drawSize, drawSize);
  }

  #drawWeightMarker(x, y, size, onPath) {
    const ctx = this.#ctx;
    const cx = x + size / 2;
    const cy = y + size / 2;
    const r = size * 0.24;

    ctx.beginPath();
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx + r, cy);
    ctx.lineTo(cx, cy + r);
    ctx.lineTo(cx - r, cy);
    ctx.closePath();

    ctx.fillStyle = onPath ? this.#palette.weightOnPath : this.#palette.weight;

    ctx.fill();
  }

  #drawGridLines(rows, cols, size, width, height) {
    const ctx = this.#ctx;
    ctx.beginPath();
    ctx.strokeStyle = this.#palette.gridLine;
    ctx.lineWidth = 1;

    for (let c = 1; c < cols; c++) {
      const x = c * size + 0.5;
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
    }

    for (let r = 1; r < rows; r++) {
      const y = r * size + 0.5;
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }

    ctx.stroke();
  }

  #drawStartMarker(x, y, size) {
    const ctx = this.#ctx;
    const cx = x + size / 2;
    const cy = y + size / 2;
    const radius = size * 0.36;

    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fillStyle = this.#palette.start;
    ctx.fill();

    // Flèche directionnelle interne
    const tri = radius * 0.55;
    ctx.beginPath();
    ctx.moveTo(cx - tri * 0.45, cy - tri * 0.65);
    ctx.lineTo(cx + tri * 0.85, cy);
    ctx.lineTo(cx - tri * 0.45, cy + tri * 0.65);
    ctx.closePath();
    ctx.fillStyle = this.#palette.iconInk;
    ctx.fill();
  }

  #drawEndMarker(x, y, size) {
    const ctx = this.#ctx;
    const cx = x + size / 2;
    const cy = y + size / 2;
    const outerRadius = size * 0.36;

    // Cercle cible externe
    ctx.beginPath();
    ctx.arc(cx, cy, outerRadius, 0, Math.PI * 2);
    ctx.fillStyle = this.#palette.end;
    ctx.fill();

    // Anneau interne
    ctx.beginPath();
    ctx.arc(cx, cy, outerRadius * 0.52, 0, Math.PI * 2);
    ctx.fillStyle = this.#palette.iconInk;
    ctx.fill();

    // Point central
    ctx.beginPath();
    ctx.arc(cx, cy, outerRadius * 0.24, 0, Math.PI * 2);
    ctx.fillStyle = this.#palette.end;
    ctx.fill();
  }

  #drawHoverHighlight(x, y, size) {
    const ctx = this.#ctx;
    ctx.fillStyle = this.#palette.hoverFill;
    ctx.fillRect(x, y, size, size);

    ctx.strokeStyle = this.#palette.hoverStroke;
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, size - 1, size - 1);
  }

  refreshTheme() {
    this.#palette = readThemePalette();
    this.requestRender();
  }


  destroy() {
    this.#resizeObserver.disconnect();
    if (this.#rafId !== null) {
      cancelAnimationFrame(this.#rafId);
      this.#rafId = null;
    }
  }
}
