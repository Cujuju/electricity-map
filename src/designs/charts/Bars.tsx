import { For } from 'solid-js';
import { price } from '../../data';
import { StateMark } from '../ChartMark';
import { createPriceScale, createRankedStates, type StateChartProps } from './chartData';

export function BarsLandscape(props: StateChartProps) {
  const { color, ratio } = createPriceScale(props);
  const ranked = createRankedStates(props);
  return (
    <>
      <For each={[0, 15, 30, 45, 60]}>
        {(value) => (
          <g>
            <path
              d={`M50 ${445 - (value / props.ceiling) * 340}H870`}
              stroke="currentColor"
              stroke-opacity=".16"
            />
            <text x="15" y={450 - (value / props.ceiling) * 340} class="chart-axis">
              {value}¢
            </text>
          </g>
        )}
      </For>
      <For each={ranked()}>
        {(state, i) => (
          <StateMark state={state} selected={props.selected} onSelect={props.onSelect}>
            <rect
              class="data-mark"
              x={54 + i() * 15.7}
              y={445 - ratio(state.observation?.price) * 340}
              width="12"
              height={Math.max(2, ratio(state.observation?.price) * 340)}
              fill={
                props.selected === state.id
                  ? 'var(--accent)'
                  : color(state.observation?.price)
              }
            />
            <text
              transform={`translate(${63 + i() * 15.7} 462) rotate(90)`}
              class="chart-bar-label"
            >
              {state.id}
            </text>
          </StateMark>
        )}
      </For>
      <text x="50" y="45" class="chart-big-annotation">
        51 PRICE TAGS*
      </text>
      <text x="52" y="66" class="chart-micro">
        *51 GEOGRAPHIES: 50 STATES AND THE DISTRICT OF COLUMBIA
      </text>
      <text x="52" y="514" class="chart-micro">
        EXPENSIVE ← ELECTRICITY PRICE RANK → LESS EXPENSIVE
      </text>
    </>
  );
}

export function BarsPortrait(props: StateChartProps) {
  const { color, ratio } = createPriceScale(props);
  const ranked = createRankedStates(props);
  return (
    <>
      <text x="16" y="22" class="portrait-note">
        01—26 / HIGHER
      </text>
      <text x="198" y="22" class="portrait-note">
        27—51 / LOWER
      </text>
      <For each={ranked()}>
        {(state, i) => {
          const col = () => Math.floor(i() / 26);
          const row = () => i() % 26;
          const x = () => 16 + col() * 182;
          const y = () => 46 + row() * 20;
          return (
            <StateMark state={state} selected={props.selected} onSelect={props.onSelect}>
              <text x={x()} y={y() + 4} class="portrait-state-code" data-readable="true">
                {state.id}
              </text>
              <rect
                class="data-mark"
                x={x() + 29}
                y={y() - 7}
                width={Math.max(2, ratio(state.observation?.price) * 91)}
                height="12"
                fill={
                  props.selected === state.id
                    ? 'var(--accent)'
                    : color(state.observation?.price)
                }
              />
              <text
                x={x() + 143}
                y={y() + 4}
                text-anchor="end"
                class="portrait-value"
                data-readable="true"
              >
                {price(state.observation?.price)}
              </text>
            </StateMark>
          );
        }}
      </For>
      <text x="16" y="579" class="portrait-note">
        RANKED PRICE / CENTS PER kWh
      </text>
    </>
  );
}
