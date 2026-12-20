# Pathfinder

An interactive pathfinding algorithm visualizer built with **Vanilla JavaScript**, **HTML5 Canvas**, and **Vite**.

## Features (Planned & In Progress)

- **Algorithms:** Breadth-First Search (BFS), Depth-First Search (DFS), Dijkstra's Algorithm, A\* Search, and Greedy Best-First Search
- **Interactive Canvas Grid:** HiDPI-ready HTML5 Canvas with click-and-drag wall drawing, weighted terrain, and draggable Start/End nodes
- **Maze Generation:** Procedural wall patterns (Recursive Division, Random Noise)
- **Live Controls:** Adjustable animation speed, instant recalculation on node drag, and execution stats

## Architecture

The codebase separates graph algorithms and grid state from Canvas rendering and pointer input:

```text
src/
├── algorithms/   # Pure pathfinding algorithms + priority queue / heuristics
├── engine/       # requestAnimationFrame playback & animation controller
├── mazes/        # Procedural maze and pattern generators
├── state/        # 2D grid model and central application state
├── styles/       # Base layout and toolbar styling
└── ui/           # HiDPI Canvas renderer, pointer input, and toolbar controls
```

## Local Development

```bash
# Install dependencies
npm install

# Start the development server
npm run dev

# Build for production
npm run build

# Preview the production build
npm run preview
```