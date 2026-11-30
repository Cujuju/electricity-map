import { For, Show } from 'solid-js';
import { price, quarter } from '../../data';
import { contrastInk } from '../catalog';
import { quarterEvents } from '../ChartMark';
import type { ChartProps } from '../DesignCharts';
import { createPriceScale } from './chartData';

type CalendarProps = Pick<
  ChartProps,
  'history' | 'period' | 'periods' | 'selected' | 'theme' | 'ceiling' | 'onPeriod'
>;

const QUARTERS = [1, 2, 3, 4];

function calendarYears(periods: string[]) {
  return Array.from(new Set(periods.map((period) => period.slice(0, 4))));
}

export function CalendarLandscape(props: CalendarProps) {
  const { color } = createPriceScale(props);
  return (
    <>
      <For each={calendarYears(props.periods)}>
        {(year, i) => (
          <text x={78 + i() * 64} y="69" text-anchor="middle" class="chart-calendar-year">
            {year.slice(2)}
          </text>
        )}
      </For>
      <For each={QUARTERS}>
        {(q) => (
          <text x="20" y={132 + (q - 1) * 74} class="chart-axis">
            Q{q}
          </text>
        )}
      </For>
      <For each={props.history}>
        {(row) => {
          const year = Number(row.period.slice(0, 4)) - 2015;
          const q = Number(row.period.at(-1));
          const x = 48 + year * 64;
          const y = 95 + (q - 1) * 74;
          return (
            <g
              {...quarterEvents(row.period, props.onPeriod)}
              class="design-quarter-mark"
              aria-pressed={props.period === row.period}
            >
              <rect
                class="data-mark"
                x={x}
                y={y}
                width="58"
                height="65"
                fill={color(row.price)}
                stroke={props.period === row.period ? 'var(--ink)' : 'var(--paper)'}
                stroke-width={props.period === row.period ? 3 : 1}
              />
              <text
                x={x + 29}
                y={y + 37}
                text-anchor="middle"
                class="chart-calendar-value"
                style={{ fill: contrastInk(color(row.price)) }}
              >
                {price(row.price)}
              </text>
              <title>
                {quarter(row.period)}: {price(row.price)} ¢/kWh
              </title>
            </g>
          );
        }}
      </For>
      <text x="48" y="424" class="chart-micro">
        {props.selected} / QUARTERLY RECORD / NOMINAL CENTS PER kWh
      </text>
      <text x="48" y="449" class="chart-micro">
        UNSHADED FUTURE QUARTERS HAVE NOT YET BEEN REPORTED.
      </text>
    </>
  );
}

export function CalendarPortrait(props: CalendarProps) {
  const { color } = createPriceScale(props);
  return (
    <>
      <For each={QUARTERS}>
        {(q) => (
          <text
            x={90 + (q - 1) * 69}
            y="25"
            text-anchor="middle"
            class="portrait-state-code"
            data-readable="true"
          >
            Q{q}
          </text>
        )}
      </For>
      <For each={calendarYears(props.periods)}>
        {(year, i) => (
          <g>
            <text x="12" y={61 + i() * 32} class="portrait-value">
              {year.slice(2)}
            </text>
            <For each={QUARTERS}>
              {(q) => {
                const period = `${year}-Q${q}`;
                const row = () => props.history.find((row) => row.period === period);
                const x = 57 + (q - 1) * 69;
                const y = 42 + i() * 32;
                return (
                  <Show
                    when={row()}
                    fallback={
                      <rect
                        x={x}
                        y={y}
                        width="64"
                        height="27"
                        fill="none"
                        stroke="currentColor"
                        stroke-opacity=".14"
                        stroke-dasharray="2 3"
                      />
                    }
                  >
                    <g
                      {...quarterEvents(period, props.onPeriod)}
                      class="design-quarter-mark"
                      aria-pressed={props.period === period}
                    >
                      <rect
                        class="data-mark"
                        x={x}
                        y={y}
                        width="64"
                        height="27"
                        fill={color(row()?.price)}
                        stroke={props.period === period ? 'var(--ink)' : 'var(--paper)'}
                        stroke-width={props.period === period ? 2.5 : 1}
                      />
                      <text
                        x={x + 32}
                        y={y + 18}
                        text-anchor="middle"
                        class="portrait-value"
                        style={{ fill: contrastInk(color(row()?.price)) }}
                        data-readable="true"
                      >
                        {price(row()?.price)}
                      </text>
                      <title>
                        {quarter(period)}: {price(row()?.price)}¢
                      </title>
                    </g>
                  </Show>
                );
              }}
            </For>
          </g>
        )}
      </For>
      <text x="14" y="454" class="portrait-note">
        {props.selected} / QUARTERLY PRICE / ¢ PER kWh
      </text>
      <text x="14" y="474" class="portrait-small">
        EMPTY CELLS = QUARTERS NOT YET REPORTED
      </text>
    </>
  );
}
