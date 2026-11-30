import { For } from 'solid-js';
import { price } from '../../data';
import { StateMark } from '../ChartMark';
import type { ChartProps } from '../DesignCharts';
import { createPriceScale, type StateChartProps } from './chartData';
import { landscapeHistoryPath, portraitHistoryPath } from './historyPaths';

type RidgesProps = StateChartProps & Pick<ChartProps, 'allHistory' | 'periods'>;

const RIDGE_REFERENCE_STATES = ['HI', 'CA', 'NY', 'TX', 'WA', 'FL'];
const RIDGE_COUNT = 6;

function ridgeStateIds(selected: string) {
  return [selected, ...RIDGE_REFERENCE_STATES.filter((id) => id !== selected)].slice(0, RIDGE_COUNT);
}

function ridgeRows(history: ChartProps['allHistory'], state: string) {
  return history.filter((row) => row.state === state).sort((a, b) => a.period.localeCompare(b.period));
}

export function RidgesLandscape(props: RidgesProps) {
  const { color } = createPriceScale(props);
  return (
    <>
      <For each={ridgeStateIds(props.selected)}>
        {(id, i) => {
          const rows = () => ridgeRows(props.allHistory, id);
          const baseline = () => 150 + i() * 66;
          const d = () => landscapeHistoryPath(rows(), 100, baseline(), 700, 110, props.ceiling);
          const state = () => props.states.find((state) => state.id === id)!;
          return (
            <g>
              <path
                d={`M100 ${baseline()}H800`}
                stroke="currentColor"
                stroke-opacity=".14"
              />
              <StateMark
                state={state()}
                selected={props.selected}
                onSelect={props.onSelect}
              >
                <path
                  class="data-mark"
                  d={`${d()}L800 ${baseline()}H100Z`}
                  fill={color(state().observation?.price)}
                  fill-opacity=".58"
                  stroke={
                    props.selected === id ? 'var(--ink)' : color(state().observation?.price)
                  }
                  stroke-width="1.5"
                />
                <text x="55" y={baseline() - 5} class="chart-ridge-label">
                  {id}
                </text>
                <text x="820" y={baseline() - 5} class="chart-axis">
                  {price(state().observation?.price)}¢
                </text>
              </StateMark>
            </g>
          );
        }}
      </For>
      <text x="100" y="515" class="chart-axis">
        2015
      </text>
      <text x="765" y="515" class="chart-axis">
        {props.periods.at(-1)?.slice(0, 4)}
      </text>
      <text x="100" y="35" class="chart-micro">
        SIX HORIZONS / EACH RIDGE STARTS AT ZERO
      </text>
    </>
  );
}

export function RidgesPortrait(props: RidgesProps) {
  const { color } = createPriceScale(props);
  return (
    <>
      <For each={ridgeStateIds(props.selected)}>
        {(id, i) => {
          const rows = () => ridgeRows(props.allHistory, id);
          const baseline = () => 105 + i() * 65;
          const d = () => portraitHistoryPath(rows(), 80, baseline(), 248, 70, props.ceiling);
          const state = () => props.states.find((state) => state.id === id)!;
          return (
            <g>
              <path d={`M80 ${baseline()}H328`} stroke="currentColor" stroke-opacity=".17" />
              <StateMark state={state()} selected={props.selected} onSelect={props.onSelect}>
                <path
                  class="data-mark"
                  d={`${d()}L328 ${baseline()}H80Z`}
                  fill={color(state().observation?.price)}
                  fill-opacity=".36"
                  stroke={
                    props.selected === id ? 'var(--ink)' : color(state().observation?.price)
                  }
                  stroke-width="1.6"
                />
                <text
                  x="14"
                  y={baseline() - 15}
                  class="portrait-state-code"
                  data-readable="true"
                >
                  {id}
                </text>
                <text x="14" y={baseline() + 2} class="portrait-value">
                  {price(state().observation?.price)}¢
                </text>
              </StateMark>
            </g>
          );
        }}
      </For>
      <text x="48" y="25" class="portrait-note">
        SIX STATE HISTORIES / SHARED SCALE
      </text>
      <text x="48" y="492" class="portrait-value">
        2015
      </text>
      <text x="328" y="492" text-anchor="end" class="portrait-value">
        {props.periods.at(-1)?.slice(0, 4)}
      </text>
    </>
  );
}
