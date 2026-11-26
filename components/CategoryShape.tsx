// Each cognitive domain is a shape as well as a colour, so it reads without colour vision.
const SHAPES = {
  memory: { className: "fill-memory", el: <circle cx="12" cy="12" r="11" /> },
  attention: { className: "fill-attention", el: <rect x="1.5" y="1.5" width="21" height="21" /> },
  inhibition: { className: "fill-inhibition", el: <path d="M12 1 23 22H1Z" /> },
  flexibility: { className: "fill-flexibility", el: <path d="M12 0 24 12 12 24 0 12Z" /> },
  // Processing speed is measured across games, so it has no game colour of its own
  speed: { className: "fill-ink", el: <path d="M6 2h12l6 10-6 10H6L0 12Z" /> },
} as const;

export type Category = keyof typeof SHAPES;

export function isCategory(value: string): value is Category {
  return value in SHAPES;
}

export default function CategoryShape({ category, className = "w-4 h-4" }: { category: string; className?: string }) {
  const shape = isCategory(category) ? SHAPES[category] : SHAPES.memory;
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={`${shape.className} shrink-0 ${className}`}>
      {shape.el}
    </svg>
  );
}
