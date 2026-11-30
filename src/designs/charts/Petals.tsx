import { For } from 'solid-js';
import { price } from '../../data';
import { StateMark } from '../ChartMark';
import type { ChartProps } from '../DesignCharts';
import { createPriceScale, nationalPrice, type StateChartProps } from './chartData';
import { landscapeRadialPoint, portraitRadialPoint } from './radialPoints';

type PetalsProps = StateChartProps & Pick<ChartProps, 'nationalHistory' | 'period'>;

export function PetalsLandscape(props: PetalsProps) {
  const { color, ratio } = createPriceScale(props);
  return (
    <>
      <For each={[100, 160, 220]}>
        {(radius) => (
          <circle
            cx="450"
            cy="270"
            r={radius}
            fill="none"
            stroke="currentColor"
            stroke-opacity=".1"
            stroke-dasharray="2 6"
          />
        )}
      </For>
      <For each={props.states}>
        {(state, i) => {
          const angle = () => (i() / props.states.length) * 360;
          const length = () => 35 + ratio(state.observation?.price) * 120;
          const label = () => landscapeRadialPoint(i(), props.states.length, 100 + length());
          return (
            <StateMark state={state} selected={props.selected} onSelect={props.onSelect}>
              <path
                class="data-mark petal"
                d={`M445,185 Q424,${185 - length() * 0.6} 450,${185 - length()} Q476,${185 - length() * 0.6} 455,185Z`}
                transform={`rotate(${angle()} 450 270)`}
                fill={color(state.observation?.price)}
                stroke="var(--paper)"
                stroke-width="1.5"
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
      <circle
        cx="450"
        cy="270"
        r="84"
        fill="var(--paper)"
        stroke="currentColor"
        stroke-width="1"
      />
      <circle
        cx="450"
        cy="270"
        r="75"
        fill="none"
        stroke="currentColor"
        stroke-opacity=".17"
        stroke-dasharray="1 5"
      />
      <text x="450" y="251" text-anchor="middle" class="chart-micro">
        THE NATIONAL CENTER
      </text>
      <text x="450" y="290" text-anchor="middle" class="chart-center-number">
        {price(nationalPrice(props))}
      </text>
      <text x="450" y="311" text-anchor="middle" class="chart-micro">
        CENTS / kWh
      </text>
    </>
  );
}

export function PetalsPortrait(props: PetalsProps) {
  const { color, ratio } = createPriceScale(props);
  return (
    <>
      <For each={[80, 115, 145]}>
        {(radius) => (
          <circle
            cx="180"
            cy="190"
            r={radius}
            fill="none"
            stroke="currentColor"
            stroke-opacity=".13"
            stroke-dasharray="2 5"
          />
        )}
      </For>
      <For each={props.states}>
        {(state, i) => {
          const length = () => 25 + ratio(state.observation?.price) * 78;
          const label = () => portraitRadialPoint(i(), props.states.length, 158);
          return (
            <StateMark state={state} selected={props.selected} onSelect={props.onSelect}>
              <path
                class="data-mark"
                d={`M177,142Q169,${142 - length() * 0.6} 180,${142 - length()}Q191,${142 - length() * 0.6} 183,142Z`}
                transform={`rotate(${(i() / props.states.length) * 360} 180 190)`}
                fill={color(state.observation?.price)}
                stroke="var(--paper)"
                stroke-width=".8"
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
      <circle
        cx="180"
        cy="190"
        r="47"
        fill="var(--paper)"
        stroke="currentColor"
        stroke-width=".8"
      />
      <text x="180" y="176" text-anchor="middle" class="portrait-note">
        U.S. PRICE
      </text>
      <text x="180" y="207" text-anchor="middle" class="portrait-center">
        {price(nationalPrice(props))}
      </text>
      <text x="180" y="224" text-anchor="middle" class="portrait-note">
        ¢ / kWh
      </text>
      <text x="180" y="383" text-anchor="middle" class="portrait-note">
        51 PETALS / ALPHABETICAL CLOCKWISE
      </text>
    </>
  );
}
