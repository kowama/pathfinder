import './styles/base.css';
import './styles/toolbar.css';
import './styles/grid.css';

const container = document.getElementById('canvas-container');

const observer = new ResizeObserver(([entry]) => {
  const { width, height } = entry.contentRect;
  console.log(`Canvas workspace: ${Math.floor(width)}x${Math.floor(height)}`);
});

observer.observe(container);
