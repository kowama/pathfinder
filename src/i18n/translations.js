export const LOCALE = Object.freeze({
  EN: 'en',
  FR: 'fr',
});

const TRANSLATIONS = {
  en: {
    controls: {
      algorithm: 'Algorithm',
      maze: 'Maze',
      mazePlaceholder: 'Select Maze…',
      draw: 'Draw',
      drawGroupAria: 'Drawing tool',
      wall: 'Wall',
      weight: 'Weight',
      speed: 'Speed',
      speedFast: 'Fast',
      speedMedium: 'Medium',
      speedSlow: 'Slow',
      speedInstant: 'Instant',
    },
    actions: {
      visualize: 'Visualize',
      stop: 'Stop',
      clearPath: 'Clear Path',
      clearBoard: 'Clear Board',
      switchToLight: 'Switch to light theme',
      switchToDark: 'Switch to dark theme',
      switchLocale: 'Passer en français',
    },
    legend: {
      sectionAria: 'Legend and run statistics',
      canvasAria: 'Interactive pathfinding grid',
      start: 'Start',
      end: 'End',
      wall: 'Wall',
      weight: 'Weight',
      visited: 'Visited',
      path: 'Shortest Path',
    },
    stats: {
      visited: 'Visited:',
      pathCost: 'Path Cost:',
      compute: 'Compute:',
      noPath: 'No path',
    },
    algorithmGroups: {
      weighted: 'Weighted',
      unweighted: 'Unweighted',
    },
    algorithms: {
      bfs: 'Breadth-First Search (BFS)',
      'bidirectional-bfs': 'Bidirectional BFS',
      dijkstra: "Dijkstra's Algorithm",
      'bidirectional-dijkstra': 'Bidirectional Dijkstra',
      astar: 'A* Search',
      'bidirectional-astar': 'Bidirectional A*',
      'weighted-astar': 'Weighted A*',
      'bellman-ford': 'Bellman-Ford (SPFA)',
      greedy: 'Greedy Best-First',
      'bidirectional-greedy': 'Bidirectional Greedy',
      'beam-search': 'Beam Search',
      dfs: 'Depth-First Search (DFS)',
    },
    mazes: {
      'recursive-division': 'Recursive Division',
      'random-noise': 'Random Noise',
    },
  },
  fr: {
    controls: {
      algorithm: 'Algorithme',
      maze: 'Labyrinthe',
      mazePlaceholder: 'Choisir un labyrinthe…',
      draw: 'Dessiner',
      drawGroupAria: 'Outil de dessin',
      wall: 'Mur',
      weight: 'Poids',
      speed: 'Vitesse',
      speedFast: 'Rapide',
      speedMedium: 'Moyenne',
      speedSlow: 'Lente',
      speedInstant: 'Instantanée',
    },
    actions: {
      visualize: 'Visualiser',
      stop: 'Arrêter',
      clearPath: 'Effacer le chemin',
      clearBoard: 'Tout effacer',
      switchToLight: 'Passer au thème clair',
      switchToDark: 'Passer au thème sombre',
      switchLocale: 'Switch to English',
    },
    legend: {
      sectionAria: 'Légende et statistiques',
      canvasAria: 'Grille interactive de recherche de chemin',
      start: 'Départ',
      end: 'Arrivée',
      wall: 'Mur',
      weight: 'Poids',
      visited: 'Visité',
      path: 'Plus court chemin',
    },
    stats: {
      visited: 'Visitées :',
      pathCost: 'Coût :',
      compute: 'Calcul :',
      noPath: 'Aucun chemin',
    },
    algorithmGroups: {
      weighted: 'Pondérés',
      unweighted: 'Non pondérés',
    },
    algorithms: {
      bfs: 'Parcours en largeur (BFS)',
      'bidirectional-bfs': 'BFS bidirectionnel',
      dijkstra: 'Algorithme de Dijkstra',
      'bidirectional-dijkstra': 'Dijkstra bidirectionnel',
      astar: 'Recherche A*',
      'bidirectional-astar': 'A* bidirectionnel',
      'weighted-astar': 'A* pondéré (Weighted A*)',
      'bellman-ford': 'Bellman-Ford (SPFA)',
      greedy: 'Glouton (Best-First)',
      'bidirectional-greedy': 'Glouton bidirectionnel',
      'beam-search': 'Recherche en faisceau (Beam)',
      dfs: 'Parcours en profondeur (DFS)',
    },
    mazes: {
      'recursive-division': 'Division récursive',
      'random-noise': 'Bruit aléatoire',
    },

  },
};

export function translate(locale, path, fallback = path) {
  const dict = TRANSLATIONS[locale] ?? TRANSLATIONS[LOCALE.EN];
  const value = path
    .split('.')
    .reduce((acc, part) => (acc != null ? acc[part] : undefined), dict);

  return typeof value === 'string' ? value : fallback;
}
