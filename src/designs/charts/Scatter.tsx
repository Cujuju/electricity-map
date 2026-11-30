import { For, Show } from 'solid-js';
import { StateMark } from '../ChartMark';
import type { ChartProps } from '../DesignCharts';
import { createPriceScale, type StateChartProps } from './chartData';

function plottableStates(states: ChartProps['states']) {
  return states.filter(
    (state) =>
      state.observation?.price != null &&
      state.observation.sales != null &&
      state.observation.sales > 0,
  );
}

function omittedStateCount(states: ChartProps['states']) {
  return states.filter(
    (state) =>
      state.observation?.price == null ||
      state.observation.sales == null ||
      state.observation.sales <= 0,
  ).length;
}

export function ScatterLandscape(props: StateChartProps) {
  const { color, ratio } = createPriceScale(props);
  return (
    <>
      <For each={[0.01, 0.1, 1, 10, 100, 1000]}>
        {(value) => {
          const x = 95 + ((Math.log10(value) + 2) / 5) * 720;
          return (
            <g>
              <path
                d={`M${x} 55V455`}
                stroke="currentColor"
                stroke-opacity=".12"
                stroke-dasharray="2 6"
              />
              <text x={x} y="483" text-anchor="middle" class="chart-axis">
                {value} TWh
              </text>
            </g>
          );
        }}
      </For>
      <For each={[0, 15, 30, 45, 60]}>
        {(value) => (
          <g>
            <path
              d={`M95 ${455 - (value / props.ceiling) * 385}H815`}
              stroke="currentColor"
              stroke-opacity=".12"
              stroke-dasharray="2 6"
            />
            <text x="50" y={459 - (value / props.ceiling) * 385} class="chart-axis">
              {value}¢
            </text>
          </g>
        )}
      </For>
      <For each={plottableStates(props.states)}>
        {(state) => {
          const x = () =>
            95 +
            (Math.max(
              0,
              Math.min(
                5,
                Math.log10(Math.max(0.01, (state.observation?.sales ?? 0) / 1000)) + 2,
              ),
            ) /
              5) *
              720;
          const y = () => 455 - ratio(state.observation?.price) * 385;
          const radius = () => 5 + Math.sqrt((state.observation?.sales ?? 0) / 1000) * 2;
          return (
            <StateMark state={state} selected={props.selected} onSelect={props.onSelect}>
              <circle
                cx={x()}
                cy={y()}
                r={radius() + 7}
                fill={color(state.observation?.price)}
                opacity=".08"
              />
              <circle
                class="data-mark"
                cx={x()}
                cy={y()}
                r={radius()}
                fill={color(state.observation?.price)}
                fill-opacity=".85"
                stroke="var(--accent)"
                stroke-opacity=".7"
              />
              <Show
                when={props.selected === state.id || (state.observation?.price ?? 0) > 28}
              >
                <text
                  x={x()}
                  y={y() - radius() - 9}
                  text-anchor="middle"
                  class="chart-state-label"
                >
                  {state.id}
                </text>
              </Show>
            </StateMark>
          );
        }}
      </For>
      <text x="95" y="520" class="chart-micro">
        ELECTRICITY SOLD / LOGARITHMIC SCALE
      </text>
      <text x="95" y="30" class="chart-micro">
        ↑ PRICE / CENTS PER kWh
      </text>
      <text x="815" y="30" text-anchor="end" class="chart-micro">
        {omittedStateCount(props.states)}{' '}
        STATES WITH UNPLOTTABLE DATA OMITTED
      </text>
    </>
  );
}

export function ScatterPortrait(props: StateChartProps) {
  const { color, ratio } = createPriceScale(props);
  return (
    <>
      <For each={[0, 20, 40, 60]}>
        {(value) => (
          <g>
            <path
              d={`M48 ${320 - (value / props.ceiling) * 265}H328`}
              stroke="currentColor"
              stroke-opacity=".16"
              stroke-dasharray="2 4"
            />
            <text x="12" y={324 - (value / props.ceiling) * 265} class="portrait-value">
              {value}¢
            </text>
          </g>
        )}
      </For>
      <For each={[0.01, 0.1, 1, 10, 100, 1000]}>
        {(value) => {
          const x = 48 + ((Math.log10(value) + 2) / 5) * 280;
          return (
            <g>
              <path d={`M${x} 55V320`} stroke="currentColor" stroke-opacity=".1" />
              <text x={x} y="345" text-anchor="middle" class="portrait-small">
                {value}
              </text>
            </g>
          );
        }}
      </For>
      <For each={plottableStates(props.states)}>
        {(state) => {
          const x = () => 48 + ((Math.log10(state.observation!.sales! / 1000) + 2) / 5) * 280;
          const y = () => 320 - ratio(state.observation?.price) * 265;
          const r = () => 3 + Math.sqrt(state.observation!.sales! / 1000) * 1.3;
          return (
            <StateMark state={state} selected={props.selected} onSelect={props.onSelect}>
              <circle
                class="data-mark"
                cx={x()}
                cy={y()}
                r={r()}
                fill={color(state.observation?.price)}
                fill-opacity=".8"
                stroke="var(--accent)"
                stroke-width=".8"
              />
              <Show when={state.id === props.selected || (state.observation?.price ?? 0) > 40}>
                <text
                  x={x()}
                  y={y() - r() - 10}
                  text-anchor="middle"
                  class="portrait-state-code"
                  data-readable="true"
                >
                  {state.id}
                </text>
              </Show>
            </StateMark>
          );
        }}
      </For>
      <text x="48" y="28" class="portrait-note">
        PRICE / ¢ PER kWh
      </text>
      <text x="180" y="376" text-anchor="middle" class="portrait-note">
        SALES / TWh / LOG SCALE
      </text>
      <text x="180" y="394" text-anchor="middle" class="portrait-small">
        {omittedStateCount(props.states)}{' '}
        STATES WITH INCOMPLETE DATA OMITTED
      </text>
    </>
  );
}
