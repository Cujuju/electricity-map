import { For, Show } from 'solid-js';
import { price, quarter } from '../../data';
import { quarterEvents } from '../ChartMark';
import type { ChartProps } from '../DesignCharts';
import { priceRatio } from './chartData';
import { landscapeHistoryPath, portraitHistoryPath } from './historyPaths';

type SignalProps = Pick<
  ChartProps,
  'history' | 'nationalHistory' | 'period' | 'periods' | 'selected' | 'ceiling' | 'onPeriod'
>;

export function SignalLandscape(props: SignalProps) {
  return (
    <>
      <rect
        x="65"
        y="48"
        width="770"
        height="400"
        fill="url(#design-engineering-grid)"
        stroke="currentColor"
        stroke-opacity=".2"
      />
      <For each={[0, 15, 30, 45, 60]}>
        {(value) => (
          <g>
            <path
              d={`M65 ${448 - (value / props.ceiling) * 370}H835`}
              stroke="currentColor"
              stroke-opacity=".18"
            />
            <text x="18" y={453 - (value / props.ceiling) * 370} class="chart-axis">
              {value}¢
            </text>
          </g>
        )}
      </For>
      <path
        d={landscapeHistoryPath(props.nationalHistory, 65, 448, 770, 370, props.ceiling)}
        fill="none"
        stroke="var(--secondary-signal)"
        stroke-width="2"
        stroke-dasharray="6 6"
      />
      <path
        d={landscapeHistoryPath(props.history, 65, 448, 770, 370, props.ceiling)}
        fill="none"
        stroke="var(--accent)"
        stroke-width="3"
      />
      <For each={props.history}>
        {(row, i) => (
          <g {...quarterEvents(row.period, props.onPeriod)}>
            <rect
              x={65 + (i() / Math.max(1, props.history.length - 1)) * 770 - 7}
              y="48"
              width="14"
              height="400"
              fill="transparent"
            />
            <Show when={row.price !== null}>
              <circle
                cx={65 + (i() / Math.max(1, props.history.length - 1)) * 770}
                cy={448 - priceRatio(row.price, props.ceiling) * 370}
                r={props.period === row.period ? 6 : 2.5}
                fill="var(--accent)"
              />
            </Show>
            <Show when={props.period === row.period}>
              <path
                d={`M${65 + (i() / Math.max(1, props.history.length - 1)) * 770} 48V448`}
                stroke="var(--accent)"
                stroke-width="1"
                stroke-dasharray="3 5"
              />
            </Show>
            <title>
              {quarter(row.period)}: {price(row.price)} ¢/kWh
            </title>
          </g>
        )}
      </For>
      <text x="65" y="478" class="chart-axis">
        2015
      </text>
      <text x="805" y="478" class="chart-axis">
        {props.periods.at(-1)?.slice(0, 4)}
      </text>
      <text x="65" y="516" class="chart-micro">
        ● {props.selected} SIGNAL
      </text>
      <text x="240" y="516" class="chart-micro">
        ┄ U.S. SIGNAL
      </text>
      <text x="665" y="516" class="chart-micro">
        SELECT A QUARTER TO TUNE
      </text>
    </>
  );
}

export function SignalPortrait(props: SignalProps) {
  return (
    <>
      <For each={[0, 20, 40, 60]}>
        {(value) => (
          <g>
            <path
              d={`M48 ${305 - (value / props.ceiling) * 245}H328`}
              stroke="currentColor"
              stroke-opacity=".2"
            />
            <text x="12" y={309 - (value / props.ceiling) * 245} class="portrait-value">
              {value}¢
            </text>
          </g>
        )}
      </For>
      <path
        d={portraitHistoryPath(props.nationalHistory, 48, 305, 280, 245, props.ceiling)}
        fill="none"
        stroke="var(--secondary-signal)"
        stroke-width="2"
        stroke-dasharray="5 5"
      />
      <path
        d={portraitHistoryPath(props.history, 48, 305, 280, 245, props.ceiling)}
        fill="none"
        stroke="var(--accent)"
        stroke-width="2.3"
      />
      <For each={props.history}>
        {(row, i) => (
          <g {...quarterEvents(row.period, props.onPeriod)}>
            <rect
              x={48 + (i() / Math.max(1, props.history.length - 1)) * 280 - 3}
              y="50"
              width="6"
              height="255"
              fill="transparent"
            />
            <Show when={row.price !== null}>
              <circle
                cx={48 + (i() / Math.max(1, props.history.length - 1)) * 280}
                cy={305 - priceRatio(row.price, props.ceiling) * 245}
                r={props.period === row.period ? 4 : 1.8}
                fill="var(--accent)"
              />
            </Show>
            <Show when={props.period === row.period}>
              <path
                d={`M${48 + (i() / Math.max(1, props.history.length - 1)) * 280} 50V305`}
                stroke="var(--accent)"
                stroke-width="1"
                stroke-dasharray="2 4"
              />
            </Show>
            <title>
              {quarter(row.period)}: {price(row.price)}¢
            </title>
          </g>
        )}
      </For>
      <text x="48" y="335" class="portrait-value" data-readable="true">
        2015
      </text>
      <text x="328" y="335" text-anchor="end" class="portrait-value" data-readable="true">
        {props.periods.at(-1)?.slice(0, 4)}
      </text>
      <text x="48" y="367" class="portrait-note">
        ● {props.selected} SIGNAL
      </text>
      <text x="205" y="367" class="portrait-note">
        ┄ U.S. SIGNAL
      </text>
      <text x="48" y="30" class="portrait-note">
        PRICE / NOMINAL CENTS PER kWh
      </text>
    </>
  );
}
