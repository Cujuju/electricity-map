import { For } from 'solid-js';
import { StateMark } from '../ChartMark';
import { createPriceScale, createRankedStates, type StateChartProps } from './chartData';

const LANDSCAPE_COLUMNS = 9;
const LANDSCAPE_FIRST_COLUMN_X = 104;
const LANDSCAPE_COLUMN_PITCH = 72;
const LANDSCAPE_ROW_PITCH = 56;
const LANDSCAPE_ROOF_FRONT_WIDTH = 26;
const LANDSCAPE_ROOF_FRONT_DROP = 13;
const LANDSCAPE_ROOF_SIDE_WIDTH = 17;
const LANDSCAPE_ROOF_BACK_RISE = 10;

const PORTRAIT_COLUMNS = 6;
const PORTRAIT_COLUMN_PITCH = 56;
const PORTRAIT_FIRST_BASELINE = 98;
const PORTRAIT_ROW_PITCH = 84;
const PORTRAIT_ROOF_FRONT_WIDTH = 23;
const PORTRAIT_ROOF_FRONT_DROP = 14;
const PORTRAIT_ROOF_SIDE_WIDTH = 13;
const PORTRAIT_ROOF_BACK_RISE = 14;
const PORTRAIT_FOOTER_GAP = 30;
const PORTRAIT_BOTTOM_MARGIN = 16;

function portraitCityFooterY(stateCount: number) {
  return (
    PORTRAIT_FIRST_BASELINE +
    (Math.ceil(stateCount / PORTRAIT_COLUMNS) - 1) * PORTRAIT_ROW_PITCH +
    PORTRAIT_FOOTER_GAP
  );
}

export function portraitCityHeight(stateCount: number) {
  return portraitCityFooterY(stateCount) + PORTRAIT_BOTTOM_MARGIN;
}

export function CityLandscape(props: StateChartProps) {
  const { color, ratio } = createPriceScale(props);
  const ranked = createRankedStates(props);
  return (
    <>
      <path
        d="M0 420 450 160 900 420M0 480 450 220 900 480M0 540 450 280 900 540M0 360 450 100 900 360"
        fill="none"
        stroke="var(--accent)"
        stroke-opacity=".13"
      />
      <For each={ranked()}>
        {(state, i) => {
          const row = () => Math.floor(i() / LANDSCAPE_COLUMNS);
          const col = () => i() % LANDSCAPE_COLUMNS;
          const x = () => LANDSCAPE_FIRST_COLUMN_X + (col() + row() / 2) * LANDSCAPE_COLUMN_PITCH;
          const baseY = () => 205 + row() * LANDSCAPE_ROW_PITCH - col() * 5;
          const height = () => 15 + ratio(state.observation?.price) * 190;
          const roofY = () => baseY() - height();
          return (
            <StateMark state={state} selected={props.selected} onSelect={props.onSelect}>
              <path
                d={`M${x()},${baseY()}v${-height()}l${LANDSCAPE_ROOF_FRONT_WIDTH} ${LANDSCAPE_ROOF_FRONT_DROP}v${height()}Z`}
                fill={color(state.observation?.price)}
                opacity=".65"
                stroke="var(--ink)"
                stroke-opacity=".4"
              />
              <path
                d={`M${x() + LANDSCAPE_ROOF_FRONT_WIDTH},${baseY() + LANDSCAPE_ROOF_FRONT_DROP}v${-height()}l${LANDSCAPE_ROOF_SIDE_WIDTH} ${-LANDSCAPE_ROOF_BACK_RISE}v${height()}Z`}
                fill={color(state.observation?.price)}
                opacity=".3"
                stroke="var(--ink)"
                stroke-opacity=".35"
              />
              <path
                class="data-mark"
                d={`M${x()},${roofY()}l${LANDSCAPE_ROOF_SIDE_WIDTH} ${-LANDSCAPE_ROOF_BACK_RISE} ${LANDSCAPE_ROOF_FRONT_WIDTH} ${LANDSCAPE_ROOF_FRONT_DROP} ${-LANDSCAPE_ROOF_SIDE_WIDTH} ${LANDSCAPE_ROOF_BACK_RISE}Z`}
                fill={color(state.observation?.price)}
                stroke="var(--ink)"
                stroke-width=".8"
              />
              <path
                d={`M${x() + 7} ${roofY() + 20}l17 8M${x() + 7} ${roofY() + 29}l17 8`}
                stroke="var(--accent)"
                stroke-opacity=".7"
              />
              <text
                x={x() + (LANDSCAPE_ROOF_FRONT_WIDTH + LANDSCAPE_ROOF_SIDE_WIDTH) / 2}
                y={roofY() + (LANDSCAPE_ROOF_FRONT_DROP - LANDSCAPE_ROOF_BACK_RISE) / 2}
                text-anchor="middle"
                dominant-baseline="central"
                class="chart-city-label"
              >
                {state.id}
              </text>
            </StateMark>
          );
        }}
      </For>
      <text x="54" y="32" class="chart-micro">
        BUILD 051 / QUARTERLY EDITION
      </text>
      <text x="56" y="494" class="chart-city-message">
        NO COINS REQUIRED.
      </text>
      <text x="720" y="494" class="chart-micro">
        PRESS A TOWER →
      </text>
    </>
  );
}

export function CityPortrait(props: StateChartProps) {
  const { color, ratio } = createPriceScale(props);
  return (
    <>
      <text x="24" y="23" class="portrait-note">
        CITY INVENTORY / 51 STATE TOWERS
      </text>
      <For each={props.states}>
        {(state, i) => {
          const x = () => 24 + (i() % PORTRAIT_COLUMNS) * PORTRAIT_COLUMN_PITCH;
          const y = () =>
            PORTRAIT_FIRST_BASELINE + Math.floor(i() / PORTRAIT_COLUMNS) * PORTRAIT_ROW_PITCH;
          const h = () => 10 + ratio(state.observation?.price) * 45;
          const roofY = () => y() - h();
          return (
            <StateMark state={state} selected={props.selected} onSelect={props.onSelect}>
              <path
                d={`M${x()},${y()}v${-h()}l${PORTRAIT_ROOF_FRONT_WIDTH} ${PORTRAIT_ROOF_FRONT_DROP}v${h()}Z`}
                fill={color(state.observation?.price)}
                fill-opacity=".8"
                stroke="var(--ink)"
                stroke-width=".6"
              />
              <path
                d={`M${x() + PORTRAIT_ROOF_FRONT_WIDTH},${y() + PORTRAIT_ROOF_FRONT_DROP}v${-h()}l${PORTRAIT_ROOF_SIDE_WIDTH} ${-PORTRAIT_ROOF_BACK_RISE}v${h()}Z`}
                fill={color(state.observation?.price)}
                fill-opacity=".4"
              />
              <path
                class="data-mark"
                d={`M${x()},${roofY()}l${PORTRAIT_ROOF_SIDE_WIDTH} ${-PORTRAIT_ROOF_BACK_RISE} ${PORTRAIT_ROOF_FRONT_WIDTH} ${PORTRAIT_ROOF_FRONT_DROP} ${-PORTRAIT_ROOF_SIDE_WIDTH} ${PORTRAIT_ROOF_BACK_RISE}Z`}
                fill={color(state.observation?.price)}
                stroke="var(--ink)"
                stroke-width=".8"
              />
              <text
                x={x() + (PORTRAIT_ROOF_FRONT_WIDTH + PORTRAIT_ROOF_SIDE_WIDTH) / 2}
                y={roofY() + (PORTRAIT_ROOF_FRONT_DROP - PORTRAIT_ROOF_BACK_RISE) / 2}
                text-anchor="middle"
                dominant-baseline="central"
                class="chart-city-label"
                data-readable="true"
              >
                {state.id}
              </text>
            </StateMark>
          );
        }}
      </For>
      <text x="24" y={portraitCityFooterY(props.states.length)} class="portrait-note">
        ALPHABETICAL / HEIGHT = PRICE
      </text>
    </>
  );
}
