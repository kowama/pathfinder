# Pathfinder

An interactive pathfinding algorithm visualizer built with **Vanilla JavaScript**, **HTML5 Canvas**, and **Vite**.

**Live Demo:** [kowama.github.io/pathfinder](https://kowama.github.io/pathfinder/)

## Features

- **12 Pathfinding Algorithms**
  - **Weighted:** Dijkstra, A\*, Bidirectional Dijkstra, Bidirectional A\*, Weighted A\*, Bellman-Ford (SPFA)
  - **Unweighted:** BFS, Bidirectional BFS, Greedy Best-First, Bidirectional Greedy, Beam Search, DFS
- **Interactive HiDPI Canvas:** Smooth click-and-drag wall/weight drawing (Bresenham interpolation), right-click erasing, draggable Start/End nodes, and live recalculation
- **Maze Generators:** Animated Recursive Division and Random Noise
- **Controls & UI:** Adjustable speeds (Slow, Medium, Fast, Instant), real-time stats, Light/Dark theme toggle, and bilingual **EN / FR** support

## Project Structure

```text
src/
├── algorithms/   # Pure pathfinding algorithms, Min-Heap, and heuristics
├── engine/       # requestAnimationFrame animation controller
├── i18n/         # English & French translations
├── mazes/        # Procedural maze generators
├── state/        # 2D grid model and reactive app state
├── styles/       # Theme variables, toolbar, and layout CSS
└── ui/           # HiDPI Canvas renderer, pointer input, and toolbar
```

## Run Locally

```bash
npm install
npm run dev
```

Build and preview for production:

```bash
npm run build
npm run preview
```

## Deployment

Automatically built and deployed to **GitHub Pages** on every push to `main` via GitHub Actions.
