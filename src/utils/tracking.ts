export type Point = { x: number; y: number };
export type Stage = 'finding' | 'to-pickup' | 'picked-up' | 'on-the-way' | 'delivered';

export function stageAt(progress: number): Stage {
  'worklet';
  if (progress >= 1) return 'delivered';
  if (progress >= 0.5) return 'on-the-way';
  if (progress >= 0.35) return 'picked-up';
  if (progress >= 0.15) return 'to-pickup';
  return 'finding';
}

export function etaMinutes(progress: number, total: number): number {
  'worklet';
  if (progress >= 1) return 0;
  return Math.max(1, Math.ceil((1 - progress) * total));
}

export function pointAt(path: Point[], t: number): Point {
  'worklet';
  const clamped = Math.min(1, Math.max(0, t));
  let total = 0;
  for (let i = 1; i < path.length; i++) total += Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y);
  let left = clamped * total;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1];
    const b = path[i];
    const length = Math.hypot(b.x - a.x, b.y - a.y);
    if (left <= length && length > 0) {
      const k = left / length;
      return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
    }
    left -= length;
  }
  return path[path.length - 1];
}

const TITLES: Record<Stage, string> = {
  finding: 'Finding a driver',
  'to-pickup': 'Driver heading to pickup',
  'picked-up': 'Parcel picked up',
  'on-the-way': 'On the way',
  delivered: 'Delivered',
};
export const STAGES = Object.keys(TITLES) as Stage[];

/** Share of the trip at which each stage starts (matches stageAt). */
export const STAGE_STARTS: Record<Stage, number> = { finding: 0, 'to-pickup': 0.15, 'picked-up': 0.35, 'on-the-way': 0.5, delivered: 1 };

export function stageTitle(stage: Stage): string {
  return TITLES[stage];
}
