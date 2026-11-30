import { For } from 'solid-js';
import { price } from '../../data';
import { contrastInk } from '../catalog';
import { StateMark } from '../ChartMark';
import { createPriceScale, type StateChartProps } from './chartData';

const grid: Record<string, [number, number]> = {
  AK: [0, 0],
  ME: [11, 0],
  WI: [6, 1],
  VT: [9, 1],
  NH: [10, 1],
  WA: [1, 2],
  ID: [2, 2],
  MT: [3, 2],
  ND: [4, 2],
  MN: [5, 2],
  IL: [6, 2],
  MI: [7, 2],
  NY: [9, 2],
  MA: [10, 2],
  OR: [1, 3],
  NV: [2, 3],
  WY: [3, 3],
  SD: [4, 3],
  IA: [5, 3],
  IN: [6, 3],
  OH: [7, 3],
  PA: [8, 3],
  NJ: [9, 3],
  CT: [10, 3],
  RI: [11, 3],
  CA: [1, 4],
  UT: [2, 4],
  CO: [3, 4],
  NE: [4, 4],
  MO: [5, 4],
  KY: [6, 4],
  WV: [7, 4],
  VA: [8, 4],
  MD: [9, 4],
  DE: [10, 4],
  AZ: [2, 5],
  NM: [3, 5],
  KS: [4, 5],
  AR: [5, 5],
  TN: [6, 5],
  NC: [7, 5],
  SC: [8, 5],
  DC: [9, 5],
  OK: [4, 6],
  LA: [5, 6],
  MS: [6, 6],
  AL: [7, 6],
  GA: [8, 6],
  HI: [0, 7],
  TX: [4, 7],
  FL: [9, 7],
};

export function CircuitLandscape(props: StateChartProps) {
  const { color } = createPriceScale(props);
  return (
    <>
      <rect width="900" height="540" fill="url(#design-engineering-grid)" />
      <For each={props.states}>
        {(state) => {
          const position = grid[state.id];
          const x = () => 62 + position[0] * 64;
          const y = () => 37 + position[1] * 57;
          return (
            <g>
              <path
                d={`M${x() + 26} ${y() + 24}h37v57h27`}
                fill="none"
                stroke="var(--ink)"
                stroke-opacity=".15"
                stroke-width="1"
              />
              <StateMark state={state} selected={props.selected} onSelect={props.onSelect}>
                <rect
                  class="data-mark"
                  x={x()}
                  y={y()}
                  width="54"
                  height="46"
                  rx="2"
                  fill={color(state.observation?.price)}
                  fill-opacity=".75"
                  stroke="var(--ink)"
                  stroke-width=".8"
                />
                <text
                  x={x() + 7}
                  y={y() + 16}
                  class="chart-circuit-state"
                  style={{
                    fill: contrastInk(color(state.observation?.price)),
                  }}
                >
                  {state.id}
                </text>
                <text
                  x={x() + 7}
                  y={y() + 35}
                  class="chart-circuit-value"
                  style={{
                    fill: contrastInk(color(state.observation?.price)),
                  }}
                >
                  {price(state.observation?.price)}
                </text>
                <circle cx={x() + 46} cy={y() + 8} r="2" fill="var(--ink)" />
              </StateMark>
            </g>
          );
        }}
      </For>
      <text x="62" y="521" class="chart-micro">
        FIG. 051-A / GEOGRAPHIC ARRANGEMENT APPROXIMATE / INSETS: AK + HI
      </text>
    </>
  );
}

export function CircuitPortrait(props: StateChartProps) {
  const { color } = createPriceScale(props);
  return (
    <>
      <text x="20" y="22" class="portrait-note">
        COMPONENT INVENTORY / ALPHABETICAL
      </text>
      <For each={props.states}>
        {(state, i) => {
          const x = () => 20 + (i() % 6) * 54;
          const y = () => 40 + Math.floor(i() / 6) * 51;
          const ink = () => contrastInk(color(state.observation?.price));
          return (
            <StateMark state={state} selected={props.selected} onSelect={props.onSelect}>
              <rect
                class="data-mark"
                x={x()}
                y={y()}
                width="49"
                height="44"
                rx="2"
                fill={color(state.observation?.price)}
                stroke="var(--ink)"
                stroke-width=".7"
              />
              <text
                x={x() + 6}
                y={y() + 17}
                class="portrait-state-code"
                style={{ fill: ink(), stroke: 'none' }}
                data-readable="true"
              >
                {state.id}
              </text>
              <text
                x={x() + 6}
                y={y() + 35}
                class="portrait-value"
                style={{ fill: ink() }}
                data-readable="true"
              >
                {price(state.observation?.price)}
              </text>
            </StateMark>
          );
        }}
      </For>
      <text x="20" y="514" class="portrait-note">
        EXACT PRICES / CENTS PER kWh
      </text>
    </>
  );
}
