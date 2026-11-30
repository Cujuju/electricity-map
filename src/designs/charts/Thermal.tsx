import { For } from 'solid-js';
import { price } from '../../data';
import { StateMark } from '../ChartMark';
import type { ChartProps } from '../DesignCharts';
import { createPriceScale, nationalPrice, type StateChartProps } from './chartData';
import { landscapeRadialPoint, portraitRadialPoint } from './radialPoints';

type ThermalProps = StateChartProps & Pick<ChartProps, 'nationalHistory' | 'period'>;

export function ThermalLandscape(props: ThermalProps) {
  const { color, ratio } = createPriceScale(props);
  return (
    <>
      <For each={[95, 145, 195, 245]}>
        {(radius) => (
          <g>
            <circle
              cx="450"
              cy="270"
              r={radius}
              stroke="currentColor"
              stroke-opacity=".18"
              fill="none"
            />
          </g>
        )}
      </For>
      <For each={props.states}>
        {(state, i) => {
          const radius = () => 75 + ratio(state.observation?.price) * 170;
          const from = () => landscapeRadialPoint(i(), props.states.length, 75);
          const to = () => landscapeRadialPoint(i(), props.states.length, radius());
          const label = () => landscapeRadialPoint(i(), props.states.length, 265);
          return (
            <StateMark state={state} selected={props.selected} onSelect={props.onSelect}>
              <path
                class="data-mark"
                d={`M${from().join(' ')}L${to().join(' ')}`}
                stroke={color(state.observation?.price)}
                stroke-width="13"
                stroke-linecap="butt"
              />
              <text
                x={label()[0]}
                y={label()[1] + 3}
                text-anchor="middle"
                class="chart-state-label"
              >
                {state.id}
              </text>
            </StateMark>
          );
        }}
      </For>
      <circle cx="450" cy="270" r="61" fill="var(--paper)" />
      <text x="450" y="256" text-anchor="middle" class="chart-micro">
        U.S. READING
      </text>
      <text x="450" y="290" text-anchor="middle" class="chart-center-number">
        {price(nationalPrice(props))}
      </text>
      <g pointer-events="none">
        <For each={[95, 145, 195, 245]}>
          {(radius) => (
            <g>
              <path
                d={`M${450 + radius * 0.707} ${270 - radius * 0.707}H768`}
                stroke="currentColor"
                stroke-opacity=".22"
                stroke-dasharray="2 4"
              />
              <text x="779" y={274 - radius * 0.707} class="chart-axis">
                {Math.round(((radius - 75) / 170) * props.ceiling)}¢
              </text>
            </g>
          )}
        </For>
      </g>
    </>
  );
}

export function ThermalPortrait(props: ThermalProps) {
  const { color, ratio } = createPriceScale(props);
  return (
    <>
      <For each={[65, 95, 125]}>
        {(r) => (
          <circle
            cx="180"
            cy="190"
            r={r}
            fill="none"
            stroke="currentColor"
            stroke-opacity=".18"
          />
        )}
      </For>
      <For each={props.states}>
        {(state, i) => {
          const r = () => 52 + ratio(state.observation?.price) * 78;
          const from = () => portraitRadialPoint(i(), props.states.length, 52);
          const to = () => portraitRadialPoint(i(), props.states.length, r());
          const label = () => portraitRadialPoint(i(), props.states.length, 156);
          return (
            <StateMark state={state} selected={props.selected} onSelect={props.onSelect}>
              <path
                class="data-mark"
                d={`M${from().join(' ')}L${to().join(' ')}`}
                stroke={color(state.observation?.price)}
                stroke-width="6"
              />
              <text
                x={label()[0]}
                y={label()[1] + 4}
                text-anchor="middle"
                class="portrait-state-code"
                data-readable="true"
              >
                {state.id}
              </text>
            </StateMark>
          );
        }}
      </For>
      <circle cx="180" cy="190" r="43" fill="var(--paper)" />
      <text x="180" y="177" text-anchor="middle" class="portrait-note">
        U.S. READING
      </text>
      <text x="180" y="207" text-anchor="middle" class="portrait-center">
        {price(nationalPrice(props))}
      </text>
      <text x="180" y="383" text-anchor="middle" class="portrait-note">
        RADIAL EXTENSION = PRICE / 0–{props.ceiling}¢
      </text>
    </>
  );
}
