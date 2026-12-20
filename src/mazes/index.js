import { recursiveDivision } from './recursiveDivision.js';
import { randomNoise } from './randomNoise.js';

const MAZES = {
  'recursive-division': {
    id: 'recursive-division',
    name: 'Recursive Division',
    generate: recursiveDivision,
  },
  'random-noise': {
    id: 'random-noise',
    name: 'Random Noise',
    generate: randomNoise,
  },
};

export function getMazeList() {
  return Object.values(MAZES);
}

export function generateMaze(id, grid) {
  const maze = MAZES[id];
  if (!maze) {
    throw new Error(`Unknown maze generator: ${id}`);
  }
  return maze.generate(grid);
}
