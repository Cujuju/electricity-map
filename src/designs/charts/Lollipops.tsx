import { createMemo, For } from 'solid-js';
import { price } from '../../data';
import { StateMark } from '../ChartMark';
import { createPriceScale, createRankedStates, type StateChartProps } from './chartData';

const TOP_STATE_COUNT = 11;

function createLollipopStates(props: StateChartProps) {
  const ranked = createRankedStates(props);
  return createMemo(() => {
    const top = ranked().slice(0, TOP_STATE_COUNT);
    return top.some((state) => state.id === props.selected)
      ? top
      : [...top, props.states.find((state) => state.id === props.selected)!];
  });
}

export function LollipopsLandscape(props: StateChartProps) {
  const { color, ratio } = createPriceScale(props);
  const states = createLollipopStates(props);
  const candyAxis = () => 85 + (states().length - 1) * 38;
  return (
    <>
      <For each={[0, 15, 30, 45, 60]}>
        {(value) => (
          <g>
            <path
              d={`M${140 + (value / props.ceiling) * 635} 30V${candyAxis() - 18}`}
              stroke="currentColor"
              stroke-opacity=".1"
              stroke-dasharray="2 5"
            />
            <text
              x={140 + (value / props.ceiling) * 635}
              y={candyAxis()}
              text-anchor="middle"
              class="chart-axis"
            >
              {value}¢
            </text>
          </g>
        )}
      </For>
      <For each={states()}>
        {(state, i) => {
          const x = () => 140 + ratio(state.observation?.price) * 635;
          const y = () => 50 + i() * 38;
          return (
            <StateMark state={state} selected={props.selected} onSelect={props.onSelect}>
              <text x="92" y={y() + 5} text-anchor="end" class="chart-lollipop-state">
                {state.id}
              </text>
              <path d={`M140 ${y()}H${x()}`} stroke="currentColor" stroke-width="2" />
              <circle
                class="data-mark"
                cx={x()}
                cy={y()}
                r="14"
                fill={
                  props.selected === state.id
                    ? 'var(--accent)'
                    : color(state.observation?.price)
                }
                stroke="currentColor"
                stroke-width="1.5"
              />
              <text x={x() + 24} y={y() + 4} class="chart-lollipop-value">
                {price(state.observation?.price)}¢
              </text>
            </StateMark>
          );
        }}
      </For>
    </>
  );
}

export function LollipopsPortrait(props: StateChartProps) {
  const { color, ratio } = createPriceScale(props);
  const states = createLollipopStates(props);
  return (
    <>
      <For each={states()}>
        {(state, i) => {
          const x = () => 67 + ratio(state.observation?.price) * 216;
          const y = () => 38 + i() * 36;
          return (
            <StateMark state={state} selected={props.selected} onSelect={props.onSelect}>
              <text x="22" y={y() + 4} class="portrait-state-code" data-readable="true">
                {state.id}
              </text>
              <path d={`M67 ${y()}H${x()}`} stroke="currentColor" stroke-width="1.4" />
              <circle
                class="data-mark"
                cx={x()}
                cy={y()}
                r="9"
                fill={
                  props.selected === state.id
                    ? 'var(--accent)'
                    : color(state.observation?.price)
                }
                stroke="currentColor"
                stroke-width="1.1"
              />
              <text x={x() + 18} y={y() + 4} class="portrait-value" data-readable="true">
                {price(state.observation?.price)}¢
              </text>
            </StateMark>
          );
        }}
      </For>
      <path
        d={`M67 ${states().length * 36 + 24}H283`}
        stroke="currentColor"
        stroke-opacity=".3"
      />
      <text x="67" y={states().length * 36 + 43} class="portrait-value">
        0¢
      </text>
      <text x="283" y={states().length * 36 + 43} text-anchor="end" class="portrait-value">
        {props.ceiling}¢
      </text>
    </>
  );
}
