export type DrawingTemplatePoint = {
  x: number;
  y: number;
};

export type DrawingLevel = {
  id: string;
  title: string;
  prompt: string;
  points: DrawingTemplatePoint[];
  closed?: boolean;
  /** Per segment: how far it curves outwards, as a share of its length. Straight when absent. */
  bulges?: number[];
  /** Strokes added to the finished drawing (sun rays, a tree trunk); nothing to look at. */
  details?: DrawingTemplatePoint[][];
};

/** A game is four simple shapes, then four random pictures of the rest. */
export const simpleLevelCount = 4;
export const pictureLevelCount = 4;

export const drawingLevels: DrawingLevel[] = [
  {
    id: "straight-line",
    title: "Прямая линия",
    prompt: "Соедини две точки ровной линией.",
    points: [
      { x: 0.22, y: 0.52 },
      { x: 0.78, y: 0.52 },
    ],
  },
  {
    id: "corner",
    title: "Уголок",
    prompt: "Нарисуй угол: вниз, потом вправо.",
    points: [
      { x: 0.28, y: 0.25 },
      { x: 0.28, y: 0.72 },
      { x: 0.72, y: 0.72 },
    ],
  },
  {
    id: "triangle",
    title: "Треугольник",
    prompt: "Соедини вершины треугольника.",
    closed: true,
    points: [
      { x: 0.5, y: 0.18 },
      { x: 0.23, y: 0.74 },
      { x: 0.77, y: 0.74 },
    ],
  },
  {
    id: "square",
    title: "Квадрат",
    prompt: "Обведи квадрат по углам.",
    closed: true,
    points: [
      { x: 0.28, y: 0.24 },
      { x: 0.72, y: 0.24 },
      { x: 0.72, y: 0.72 },
      { x: 0.28, y: 0.72 },
    ],
  },
  {
    id: "house",
    title: "Домик",
    prompt: "Нарисуй домик: крыша, стены и основание.",
    closed: true,
    points: [
      { x: 0.2, y: 0.54 },
      { x: 0.5, y: 0.2 },
      { x: 0.8, y: 0.54 },
      { x: 0.8, y: 0.78 },
      { x: 0.2, y: 0.78 },
    ],
  },
  {
    id: "fish",
    title: "Рыбка",
    prompt: "Собери рыбку: нос, спинка, хвост и живот.",
    closed: true,
    points: [
      { x: 0.78, y: 0.48 },
      { x: 0.55, y: 0.28 },
      { x: 0.28, y: 0.4 },
      { x: 0.12, y: 0.3 },
      { x: 0.22, y: 0.48 },
      { x: 0.12, y: 0.66 },
      { x: 0.28, y: 0.58 },
      { x: 0.55, y: 0.68 },
    ],
  },
  {
    id: "cat",
    title: "Кошка",
    prompt: "Нарисуй кошку: ушки, мордочку и хвост.",
    closed: true,
    points: [
      { x: 0.3, y: 0.36 },
      { x: 0.22, y: 0.18 },
      { x: 0.42, y: 0.3 },
      { x: 0.58, y: 0.3 },
      { x: 0.78, y: 0.18 },
      { x: 0.7, y: 0.36 },
      { x: 0.76, y: 0.58 },
      { x: 0.62, y: 0.76 },
      { x: 0.38, y: 0.76 },
      { x: 0.24, y: 0.58 },
      { x: 0.14, y: 0.46 },
    ],
  },
  {
    id: "dog",
    title: "Собака",
    prompt: "Нарисуй собаку: мордочку, ушко, спину, лапы и хвост.",
    closed: true,
    points: [
      { x: 0.18, y: 0.5 },
      { x: 0.28, y: 0.34 },
      { x: 0.4, y: 0.46 },
      { x: 0.58, y: 0.42 },
      { x: 0.74, y: 0.52 },
      { x: 0.86, y: 0.42 },
      { x: 0.76, y: 0.62 },
      { x: 0.66, y: 0.78 },
      { x: 0.56, y: 0.62 },
      { x: 0.4, y: 0.66 },
      { x: 0.32, y: 0.8 },
      { x: 0.26, y: 0.62 },
    ],
  },
  {
    id: "boat",
    title: "Кораблик",
    prompt: "Нарисуй кораблик.",
    closed: true,
    points: [
      { x: 0.46, y: 0.1 },
      { x: 0.88, y: 0.56 },
      { x: 0.72, y: 0.88 },
      { x: 0.26, y: 0.88 },
      { x: 0.1, y: 0.56 },
      { x: 0.46, y: 0.56 },
    ],
    details: [
      [
        { x: 0.46, y: 0.1 },
        { x: 0.22, y: 0.56 },
      ],
    ],
  },
  {
    id: "cloud",
    title: "Облачко",
    prompt: "Нарисуй облачко.",
    closed: true,
    points: [
      { x: 0.2, y: 0.78 },
      { x: 0.18, y: 0.42 },
      { x: 0.44, y: 0.2 },
      { x: 0.72, y: 0.3 },
      { x: 0.84, y: 0.78 },
    ],
    bulges: [0.45, 0.35, 0.35, 0.4, 0],
  },
  {
    id: "sunny",
    title: "Солнышко",
    prompt: "Нарисуй солнышко.",
    closed: true,
    points: [
      { x: 0.5, y: 0.24 },
      { x: 0.66, y: 0.5 },
      { x: 0.5, y: 0.76 },
      { x: 0.34, y: 0.5 },
    ],
    bulges: [0.25, 0.25, 0.25, 0.25],
    details: [
      [
        { x: 0.5, y: 0.14 },
        { x: 0.5, y: 0.02 },
      ],
      [
        { x: 0.69, y: 0.24 },
        { x: 0.77, y: 0.13 },
      ],
      [
        { x: 0.74, y: 0.5 },
        { x: 0.86, y: 0.5 },
      ],
      [
        { x: 0.69, y: 0.76 },
        { x: 0.77, y: 0.87 },
      ],
      [
        { x: 0.5, y: 0.86 },
        { x: 0.5, y: 0.98 },
      ],
      [
        { x: 0.31, y: 0.76 },
        { x: 0.23, y: 0.87 },
      ],
      [
        { x: 0.26, y: 0.5 },
        { x: 0.14, y: 0.5 },
      ],
      [
        { x: 0.31, y: 0.24 },
        { x: 0.23, y: 0.13 },
      ],
    ],
  },
  {
    id: "heart",
    title: "Сердечко",
    prompt: "Нарисуй сердечко.",
    closed: true,
    points: [
      { x: 0.5, y: 0.32 },
      { x: 0.78, y: 0.36 },
      { x: 0.5, y: 0.88 },
      { x: 0.22, y: 0.36 },
    ],
    bulges: [0.55, 0.12, 0.12, 0.55],
  },
  {
    id: "fir-tree",
    title: "Ёлочка",
    prompt: "Нарисуй ёлочку.",
    closed: true,
    points: [
      { x: 0.5, y: 0.06 },
      { x: 0.8, y: 0.46 },
      { x: 0.6, y: 0.46 },
      { x: 0.88, y: 0.84 },
      { x: 0.12, y: 0.84 },
      { x: 0.4, y: 0.46 },
      { x: 0.2, y: 0.46 },
    ],
    details: [
      [
        { x: 0.46, y: 0.84 },
        { x: 0.46, y: 0.97 },
        { x: 0.54, y: 0.97 },
        { x: 0.54, y: 0.84 },
      ],
    ],
  },
  {
    id: "rocket",
    title: "Ракета",
    prompt: "Нарисуй ракету.",
    closed: true,
    points: [
      { x: 0.5, y: 0.04 },
      { x: 0.66, y: 0.42 },
      { x: 0.84, y: 0.88 },
      { x: 0.5, y: 0.7 },
      { x: 0.16, y: 0.88 },
      { x: 0.34, y: 0.42 },
    ],
    bulges: [0.08, 0, 0, 0, 0, 0.08],
    details: [
      [
        { x: 0.45, y: 0.36 },
        { x: 0.55, y: 0.36 },
        { x: 0.55, y: 0.52 },
        { x: 0.45, y: 0.52 },
        { x: 0.45, y: 0.36 },
      ],
    ],
  },
];

export function pickDrawingLevels(random = Math.random): DrawingLevel[] {
  const pictures = drawingLevels.slice(simpleLevelCount);
  for (let i = pictures.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [pictures[i], pictures[j]] = [pictures[j], pictures[i]];
  }
  return [...drawingLevels.slice(0, simpleLevelCount), ...pictures.slice(0, pictureLevelCount)];
}

/**
 * Control point of the quadratic curve from `from` to `to`, in pixels. Pictures go clockwise, so
 * outwards is to the left of the movement (screen y points down).
 */
export function segmentControl(
  from: DrawingTemplatePoint,
  to: DrawingTemplatePoint,
  bulge = 0,
): DrawingTemplatePoint {
  return {
    x: (from.x + to.x) / 2 + (to.y - from.y) * bulge * 2,
    y: (from.y + to.y) / 2 - (to.x - from.x) * bulge * 2,
  };
}

/** The curve from its start to `part` (0…1) as short straight steps. */
export function segmentPoints(
  from: DrawingTemplatePoint,
  to: DrawingTemplatePoint,
  bulge = 0,
  part = 1,
): DrawingTemplatePoint[] {
  const control = segmentControl(from, to, bulge);
  const steps = bulge ? 16 : 1;
  return Array.from({ length: steps }, (_, index) => {
    const t = ((index + 1) / steps) * part;
    return {
      x: (1 - t) ** 2 * from.x + 2 * (1 - t) * t * control.x + t ** 2 * to.x,
      y: (1 - t) ** 2 * from.y + 2 * (1 - t) * t * control.y + t ** 2 * to.y,
    };
  });
}

export function drawingCheckpoints(level: DrawingLevel) {
  return level.closed && level.points.length > 0
    ? [...level.points, level.points[0]]
    : [...level.points];
}
