import { createMemo, For, type Accessor } from 'solid-js';
import { ArrowUpRight, Plus } from 'lucide-solid';
import type { StateDatum } from '../types';
import { price, quarter, sales, signed, percentage } from '../data';
import { interpolateColor, themeGradient, type Design } from './catalog';
import DesignCharts from './DesignCharts';
import type { DashboardProps } from './DesignDashboard';

export default function DesignDashboardContent(props: {
  dashboard: DashboardProps;
  design: Accessor<Design>;
  ceiling: Accessor<number>;
  ranked: Accessor<StateDatum[]>;
  sectorName: Accessor<string | undefined>;
}) {
  const dashboard = props.dashboard;
  const { design, ceiling, ranked, sectorName } = props;
  const selected = createMemo(() => dashboard.states.find((state) => state.id === dashboard.selected)!);
  const allHistory = createMemo(
    () =>
      dashboard.dataset?.rows.filter((row) => row.sector === dashboard.sector && row.state !== 'US') ?? [],
  );
  const color = (value: number | null | undefined) => interpolateColor(value, dashboard.theme, ceiling());
  const gap = () => percentage(selected().observation?.price, dashboard.national?.price);
  const rank = () => ranked().findIndex((state) => state.id === dashboard.selected) + 1;
  const comparison = () =>
    gap() === null
      ? 'No national comparison available.'
      : `${Math.abs(gap()!).toFixed(1)}% ${gap()! >= 0 ? 'above' : 'below'} the U.S. average.`;
  return (
    <div class="experiment-content">
      <section class="experiment-chart-panel">
        <header class="experiment-chart-heading">
          <div>
            <span class="experiment-section-label">
              FIG. {design().number} /{' '}
              {dashboard.design === 'press' ? 'THE RECORD' : 'THE BIG PICTURE'}
            </span>
            <h2>{design().chartTitle}</h2>
            <p>{design().chartSubtitle}</p>
          </div>
          <span class="experiment-chart-stamp">
            {quarter(dashboard.period)}
            <small>{sectorName()}</small>
          </span>
        </header>
        <DesignCharts
          design={design()}
          theme={dashboard.theme}
          states={dashboard.states}
          selected={dashboard.selected}
          period={dashboard.period}
          periods={dashboard.periods}
          history={dashboard.history}
          nationalHistory={dashboard.nationalHistory}
          allHistory={allHistory()}
          ceiling={ceiling()}
          onSelect={dashboard.onSelect}
          onPeriod={dashboard.onPeriod}
        />
        <div class="experiment-chart-caption">
          <div class="experiment-color-key">
            <span>PRICE / ¢ PER kWh</span>
            <div
              style={{
                background: themeGradient(dashboard.theme),
              }}
            />
            <p>
              <span>0</span>
              <span>{ceiling() / 2}</span>
              <span>{ceiling()}</span>
            </p>
          </div>
          <p>{design().encoding}</p>
        </div>
      </section>

      <aside class="experiment-specimen" aria-label="State electricity details">
        <div class="experiment-specimen-top">
          <span class="experiment-section-label">IN FOCUS / {dashboard.selected}</span>
          <Plus size={17} />
        </div>
        <div class="experiment-state-name">
          <span>{dashboard.selected}</span>
          <div>
            <h2>{selected().name}</h2>
            <p>
              {selected().region} / {quarter(dashboard.period)}
            </p>
          </div>
        </div>
        <div class="experiment-state-price">
          <strong data-testid="state-price">{price(selected().observation?.price)}</strong>
          <span>¢ / kWh</span>
        </div>
        <p class="experiment-comparison">{comparison()}</p>
        <div class="experiment-state-facts">
          <div>
            <span>Year over year</span>
            <strong>{signed(selected().change)}</strong>
          </div>
          <div>
            <span>Electricity sold</span>
            <strong>{sales(selected().observation?.sales)}</strong>
          </div>
          <div>
            <span>Price rank</span>
            <strong>
              {rank() || '—'} / {ranked().length}
            </strong>
          </div>
        </div>
        <div class="experiment-state-note">
          <span class="experiment-section-label">THE {dashboard.selected} STORY</span>
          <p>
            One state. {dashboard.history.length} quarters.{' '}
            {dashboard.design === 'press'
              ? 'A small piece of a much larger American story.'
              : 'A different way to look at the same current.'}
          </p>
          <div class="experiment-mini-history" aria-hidden="true">
            <For each={dashboard.history}>
              {(row) => (
                <span
                  classList={{ current: dashboard.period === row.period }}
                  style={{
                    height:
                      row.price == null
                        ? '2px'
                        : `${Math.max(3, (row.price / ceiling()) * 55)}px`,
                    background: color(row.price),
                  }}
                />
              )}
            </For>
          </div>
          <div class="experiment-mini-years">
            <span>2015</span>
            <span>{dashboard.periods.at(-1)?.slice(0, 4)}</span>
          </div>
        </div>
      </aside>

      <section class="experiment-rankings">
        <div class="experiment-ranking-heading">
          <span class="experiment-section-label">THE HIGH FIVE</span>
          <ArrowUpRight size={18} />
        </div>
        <h2>At the upper end.</h2>
        <For each={ranked().slice(0, 5)}>
          {(state, i) => (
            <button
              class="experiment-ranking-row"
              aria-label={`Select ${state.name}`}
              onClick={() => dashboard.onSelect(state.id)}
              aria-pressed={dashboard.selected === state.id}
            >
              <span>{String(i() + 1).padStart(2, '0')}</span>
              <b>{state.id}</b>
              <span class="experiment-ranking-meter">
                <i
                  style={{
                    width: `${((state.observation?.price ?? 0) / ceiling()) * 100}%`,
                    background: color(state.observation?.price),
                  }}
                />
              </span>
              <strong>
                {price(state.observation?.price)}
                <small>¢</small>
              </strong>
              <ArrowUpRight size={12} />
            </button>
          )}
        </For>
        <p>
          Highest reported prices this quarter.
          <br />
          Rankings include all 50 states and DC.
        </p>
      </section>
    </div>
  );
}
