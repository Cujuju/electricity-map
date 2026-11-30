import { Match, Switch } from 'solid-js';
import type { ChartProps } from './DesignCharts';
import { PetalsPortrait } from './charts/Petals';
import { BarsPortrait } from './charts/Bars';
import { CityPortrait, portraitCityHeight } from './charts/City';
import { CircuitPortrait } from './charts/Circuit';
import { ThermalPortrait } from './charts/Thermal';
import { ScatterPortrait } from './charts/Scatter';
import { SignalPortrait } from './charts/Signal';
import { LollipopsPortrait } from './charts/Lollipops';
import { RidgesPortrait } from './charts/Ridges';
import { CalendarPortrait } from './charts/Calendar';

export default function PortraitCharts(props: ChartProps) {
  const height = () =>
    props.design.chart === 'bars'
      ? 590
      : props.design.chart === 'city'
        ? portraitCityHeight(props.states.length)
        : props.design.chart === 'circuit'
          ? 520
          : props.design.chart === 'calendar'
            ? 480
            : props.design.chart === 'ridges'
              ? 520
              : props.design.chart === 'lollipops'
                ? 510
                : 400;
  return (
    <svg
      class={`design-chart portrait-chart chart-${props.design.chart}`}
      viewBox={`0 0 360 ${height()}`}
      width="360"
      height={height()}
      data-chart-compact="true"
      role="group"
      aria-label={`${props.design.chartTitle}. Phone layout. ${props.design.encoding}`}
    >
      <Switch>
        <Match when={props.design.chart === 'petals'}>
          <PetalsPortrait {...props} />
        </Match>
        <Match when={props.design.chart === 'bars'}>
          <BarsPortrait {...props} />
        </Match>
        <Match when={props.design.chart === 'city'}>
          <CityPortrait {...props} />
        </Match>
        <Match when={props.design.chart === 'circuit'}>
          <CircuitPortrait {...props} />
        </Match>
        <Match when={props.design.chart === 'thermal'}>
          <ThermalPortrait {...props} />
        </Match>
        <Match when={props.design.chart === 'scatter'}>
          <ScatterPortrait {...props} />
        </Match>
        <Match when={props.design.chart === 'signal'}>
          <SignalPortrait {...props} />
        </Match>
        <Match when={props.design.chart === 'lollipops'}>
          <LollipopsPortrait {...props} />
        </Match>
        <Match when={props.design.chart === 'ridges'}>
          <RidgesPortrait {...props} />
        </Match>
        <Match when={props.design.chart === 'calendar'}>
          <CalendarPortrait {...props} />
        </Match>
      </Switch>
    </svg>
  );
}
