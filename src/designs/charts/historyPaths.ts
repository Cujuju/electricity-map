import type { Observation } from '../../types';
import { priceRatio } from './chartData';

function historyPath(
  rows: Observation[],
  start: number,
  width: number,
  priceY: (value: Observation['price']) => number | undefined,
) {
  let missing = true;
  const steps = Math.max(1, rows.length - 1);
  return rows
    .map((row, index) => {
      const y = priceY(row.price);
      if (y === undefined) {
        missing = true;
        return '';
      }
      const x = start + (index / steps) * width;
      const segment = `${missing ? 'M' : 'L'}${x},${y}`;
      missing = false;
      return segment;
    })
    .join(' ');
}

export function landscapeHistoryPath(
  rows: Observation[],
  start: number,
  baseline: number,
  width: number,
  height: number,
  ceiling: number,
) {
  return historyPath(rows, start, width, (value) =>
    value == null ? undefined : baseline - (value / ceiling) * height,
  );
}

export function portraitHistoryPath(
  rows: Observation[],
  start: number,
  baseline: number,
  width: number,
  height: number,
  ceiling: number,
) {
  return historyPath(rows, start, width, (value) =>
    value === null ? undefined : baseline - priceRatio(value, ceiling) * height,
  );
}
