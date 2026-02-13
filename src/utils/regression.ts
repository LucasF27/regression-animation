export interface Point {
  x: number;
  y: number;
}

export type RegressionType = 'linear' | 'quadratic';

export interface LinearParams {
  w: number; // Slope
  b: number; // Intercept
}

export interface QuadraticParams {
  a: number; // x^2 coefficient
  b: number; // x coefficient
  c: number; // Constant
}

export function generateData(n: number, type: RegressionType): Point[] {
  const points: Point[] = [];
  const noiseLevel = 3;

  if (type === 'linear') {
    // Generate data around y = 2x + 1
    const trueW = 2;
    const trueB = 1;
    for (let i = 0; i < n; i++) {
      const x = (i / (n - 1)) * 10; // 0 to 10
      const y = trueW * x + trueB + (Math.random() - 0.5) * noiseLevel * 5;
      points.push({ x, y });
    }
  } else {
    // Generate data around y = 0.5x^2 - 3x + 5
    const trueA = 0.5;
    const trueB = -3;
    const trueC = 5;
    for (let i = 0; i < n; i++) {
      const x = (i / (n - 1)) * 10; // 0 to 10
      const y = trueA * x * x + trueB * x + trueC + (Math.random() - 0.5) * noiseLevel * 5;
      points.push({ x, y });
    }
  }
  return points;
}

export function predictLinear(x: number, params: LinearParams): number {
  return params.w * x + params.b;
}

export function predictQuadratic(x: number, params: QuadraticParams): number {
  return params.a * x * x + params.b * x + params.c;
}

export function computeLossLinear(points: Point[], params: LinearParams): number {
  return points.reduce((sum, p) => {
    const pred = predictLinear(p.x, params);
    return sum + Math.pow(pred - p.y, 2);
  }, 0) / points.length;
}

export function computeLossQuadratic(points: Point[], params: QuadraticParams): number {
  return points.reduce((sum, p) => {
    const pred = predictQuadratic(p.x, params);
    return sum + Math.pow(pred - p.y, 2);
  }, 0) / points.length;
}

export function stepGradientDescentLinear(
  points: Point[],
  currentParams: LinearParams,
  learningRate: number
): LinearParams {
  let wGrad = 0;
  let bGrad = 0;
  const n = points.length;

  for (const p of points) {
    const pred = predictLinear(p.x, currentParams);
    const error = pred - p.y;
    wGrad += (2 * error * p.x) / n;
    bGrad += (2 * error) / n;
  }

  // Clip gradients to avoid explosion
  const maxGrad = 100;
  wGrad = Math.max(-maxGrad, Math.min(maxGrad, wGrad));
  bGrad = Math.max(-maxGrad, Math.min(maxGrad, bGrad));

  return {
    w: currentParams.w - learningRate * wGrad,
    b: currentParams.b - learningRate * bGrad,
  };
}

export function stepGradientDescentQuadratic(
  points: Point[],
  currentParams: QuadraticParams,
  learningRate: number
): QuadraticParams {
  let aGrad = 0;
  let bGrad = 0;
  let cGrad = 0;
  const n = points.length;

  for (const p of points) {
    const pred = predictQuadratic(p.x, currentParams);
    const error = pred - p.y;
    aGrad += (2 * error * p.x * p.x) / n;
    bGrad += (2 * error * p.x) / n;
    cGrad += (2 * error) / n;
  }

    // Clip gradients to avoid explosion
    const maxGrad = 100;
    aGrad = Math.max(-maxGrad, Math.min(maxGrad, aGrad));
    bGrad = Math.max(-maxGrad, Math.min(maxGrad, bGrad));
    cGrad = Math.max(-maxGrad, Math.min(maxGrad, cGrad));

  // Small scaling for quadratic term usually helps as gradients are larger
  return {
    a: currentParams.a - learningRate * aGrad * 0.1, 
    b: currentParams.b - learningRate * bGrad,
    c: currentParams.c - learningRate * cGrad,
  };
}
