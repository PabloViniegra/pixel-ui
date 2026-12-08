const CELL = 24;
const FRAMES = 14;
const DURATION = 560;

function frames(originX: number, originY: number) {
  const cols = Math.ceil(window.innerWidth / CELL);
  const rows = Math.ceil(window.innerHeight / CELL);
  const ox = originX / CELL;
  const oy = originY / CELL;
  const reach = Math.hypot(Math.max(ox, cols - ox), Math.max(oy, rows - oy));
  const buckets = Array.from({ length: FRAMES }, () => '');

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const distance = Math.hypot(x + 0.5 - ox, y + 0.5 - oy) / reach;
      const t = Math.min(0.999, distance * 0.7 + Math.random() * 0.3);
      buckets[Math.floor(t * FRAMES)] += `M${x} ${y}h1v1h-1z`;
    }
  }

  let path = '';
  const masks = ['linear-gradient(transparent, transparent)'];
  for (const bucket of buckets) {
    path += bucket;
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${cols} ${rows}' shape-rendering='crispEdges'><path d='${path}'/></svg>`;
    masks.push(`url("data:image/svg+xml,${encodeURIComponent(svg)}")`);
  }
  return { masks, size: `${cols * CELL}px ${rows * CELL}px` };
}

export function pixelTransition(origin: HTMLElement, apply: () => void) {
  if (
    !document.startViewTransition ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    apply();
    return;
  }

  const rect = origin.getBoundingClientRect();
  const { masks, size } = frames(rect.left + rect.width / 2, rect.top + rect.height / 2);
  const transition = document.startViewTransition(apply);

  transition.ready
    .then(() => {
      document.documentElement.animate(
        masks.map((maskImage) => ({ maskImage, maskSize: size, maskRepeat: 'no-repeat' })),
        { duration: DURATION, pseudoElement: '::view-transition-new(root)', fill: 'both' },
      );
    })
    .catch(() => {});
}
