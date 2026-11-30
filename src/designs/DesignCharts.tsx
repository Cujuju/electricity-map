import { createSignal, Show, Switch, Match, onMount, onCleanup } from 'solid-js';
import type { Observation, StateDatum } from '../types';
import type { Design, ThemeId } from './catalog';
import { PetalsLandscape } from './charts/Petals';
import { BarsLandscape } from './charts/Bars';
import { CityLandscape } from './charts/City';
import { CircuitLandscape } from './charts/Circuit';
import { ThermalLandscape } from './charts/Thermal';
import { ScatterLandscape } from './charts/Scatter';
import { SignalLandscape } from './charts/Signal';
import { LollipopsLandscape } from './charts/Lollipops';
import { RidgesLandscape } from './charts/Ridges';
import { CalendarLandscape } from './charts/Calendar';
import PortraitCharts from './PortraitCharts';

export interface ChartProps {
  design: Design;
  theme: ThemeId;
  states: StateDatum[];
  selected: string;
  period: string;
  periods: string[];
  history: Observation[];
  nationalHistory: Observation[];
  allHistory: Observation[];
  ceiling: number;
  onSelect: (id: string) => void;
  onPeriod: (period: string) => void;
}

export default function DesignCharts(props: ChartProps) {
  const media = window.matchMedia('(max-width: 700px)');
  const [compact, setCompact] = createSignal(media.matches);
  const updateCompact = (event: MediaQueryListEvent) => setCompact(event.matches);
  onMount(() => media.addEventListener('change', updateCompact));
  onCleanup(() => media.removeEventListener('change', updateCompact));
  return (
    <Show
      when={compact()}
      fallback={
        <svg
          class={`design-chart chart-${props.design.chart}`}
          viewBox={
            props.design.chart === 'petals'
              ? '90 0 720 540'
              : props.design.chart === 'calendar'
                ? '0 35 900 435'
                : '0 0 900 540'
          }
          role="group"
          aria-label={`${props.design.chartTitle}. ${props.design.encoding}`}
        >
          <defs>
            <linearGradient id="design-signal-fill" x1="0" x2="0" y1="0" y2="1">
              <stop stop-color="var(--accent)" stop-opacity=".22" />
              <stop offset="1" stop-color="var(--accent)" stop-opacity="0" />
            </linearGradient>
            <pattern
              id="design-engineering-grid"
              width="30"
              height="30"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M30 0H0V30"
                stroke="currentColor"
                stroke-opacity=".1"
                fill="none"
                stroke-width=".6"
              />
            </pattern>
          </defs>
          <Switch>
            <Match when={props.design.chart === 'petals'}>
              <PetalsLandscape {...props} />
            </Match>
            <Match when={props.design.chart === 'bars'}>
              <BarsLandscape {...props} />
            </Match>
            <Match when={props.design.chart === 'city'}>
              <CityLandscape {...props} />
            </Match>
            <Match when={props.design.chart === 'circuit'}>
              <CircuitLandscape {...props} />
            </Match>
            <Match when={props.design.chart === 'thermal'}>
              <ThermalLandscape {...props} />
            </Match>
            <Match when={props.design.chart === 'scatter'}>
              <ScatterLandscape {...props} />
            </Match>
            <Match when={props.design.chart === 'signal'}>
              <SignalLandscape {...props} />
            </Match>
            <Match when={props.design.chart === 'lollipops'}>
              <LollipopsLandscape {...props} />
            </Match>
            <Match when={props.design.chart === 'ridges'}>
              <RidgesLandscape {...props} />
            </Match>
            <Match when={props.design.chart === 'calendar'}>
              <CalendarLandscape {...props} />
            </Match>
          </Switch>
        </svg>
      }
    >
      <PortraitCharts {...props} />
    </Show>
  );
}
