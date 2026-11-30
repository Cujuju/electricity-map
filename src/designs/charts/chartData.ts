import { createMemo } from 'solid-js';
import type { Observation } from '../../types';
import { interpolateColor } from '../catalog';
import type { ChartProps } from '../DesignCharts';

export type StateChartProps = Pick<ChartProps, 'states' | 'selected' | 'onSelect' | 'theme' | 'ceiling'>;

type ChartPrice = Observation['price'] | undefined;

export function priceRatio(value: ChartPrice, ceiling: number) {
  return Math.min(1, Math.max(0, (value ?? 0) / ceiling));
}

export function createPriceScale(props: Pick<ChartProps, 'theme' | 'ceiling'>) {
  return {
    color: (value: ChartPrice) => interpolateColor(value, props.theme, props.ceiling),
    ratio: (value: ChartPrice) => priceRatio(value, props.ceiling),
  };
}

export function createRankedStates(props: Pick<ChartProps, 'states'>) {
  return createMemo(() =>
    [...props.states].sort((a, b) => (b.observation?.price ?? -1) - (a.observation?.price ?? -1)),
  );
}

export function nationalPrice(props: Pick<ChartProps, 'nationalHistory' | 'period'>) {
  return props.nationalHistory.find((row) => row.period === props.period)?.price;
}
