import { For, type Accessor } from 'solid-js';
import { ArrowRight, Download } from 'lucide-solid';
import type { Sector, StateDatum } from '../types';
import { price, quarter, signed, SECTORS, STATES } from '../data';
import type { DashboardProps } from './DesignDashboard';

export default function DesignDashboardSummary(props: {
  dashboard: DashboardProps;
  ranked: Accessor<StateDatum[]>;
  sectorName: Accessor<string | undefined>;
}) {
  const dashboard = props.dashboard;
  const { ranked, sectorName } = props;
  return (
    <>
      <div class="experiment-toolbar">
        <div class="experiment-filter">
          <label for={`sector-${dashboard.design}`}>SECTOR</label>
          <select
            id={`sector-${dashboard.design}`}
            aria-label="End-use sector"
            value={dashboard.sector}
            onChange={(event) => dashboard.onSector(event.currentTarget.value as Sector)}
          >
            <For each={SECTORS}>
              {(sector) => <option value={sector.id}>{sector.name}</option>}
            </For>
          </select>
        </div>
        <div class="experiment-filter">
          <label for={`state-${dashboard.design}`}>STATE</label>
          <select
            id={`state-${dashboard.design}`}
            aria-label="Selected state"
            value={dashboard.selected}
            onChange={(event) => dashboard.onSelect(event.currentTarget.value)}
          >
            <For each={STATES}>{(state) => <option value={state.id}>{state.name}</option>}</For>
          </select>
        </div>
        <div class="experiment-filter">
          <label for={`quarter-${dashboard.design}`}>QUARTER</label>
          <select
            id={`quarter-${dashboard.design}`}
            aria-label="Selected quarter"
            value={dashboard.period}
            onChange={(event) => dashboard.onPeriod(event.currentTarget.value)}
          >
            <For each={dashboard.periods}>
              {(period) => <option value={period}>{quarter(period)}</option>}
            </For>
          </select>
        </div>
        <span class="experiment-snapshot">
          <span /> EIA SNAPSHOT / QUARTERLY
        </span>
        <button class="experiment-export" onClick={dashboard.onDownload}>
          <Download size={14} />
          EXPORT CSV
        </button>
      </div>

      <section class="experiment-metrics" aria-label="National electricity statistics">
        <div class="experiment-metric metric-national">
          <span>01 / U.S. AVERAGE PRICE</span>
          <p>
            <strong data-testid="national-price">{price(dashboard.national?.price)}</strong>
            <small>¢ / kWh</small>
          </p>
          <div>
            {signed(dashboard.nationalChange)}
            <span>versus the same quarter last year</span>
          </div>
        </div>
        <div class="experiment-metric metric-sales">
          <span>02 / ELECTRICITY SOLD</span>
          <p>
            <strong>
              {dashboard.national?.sales == null ? '—' : (dashboard.national.sales / 1000).toFixed(1)}
            </strong>
            <small>TWh</small>
          </p>
          <div>
            {sectorName()}
            <span>in {quarter(dashboard.period)}</span>
          </div>
        </div>
        <div class="experiment-metric metric-range">
          <span>03 / THE STATE SPREAD</span>
          <p>
            <strong>
              {ranked().length
                ? price(ranked()[0].observation!.price! - ranked().at(-1)!.observation!.price!)
                : '—'}
            </strong>
            <small>¢ / kWh</small>
          </p>
          <div>
            {ranked().at(-1)?.id} <ArrowRight size={13} /> {ranked()[0]?.id}
            <span>lowest price to highest price</span>
          </div>
        </div>
      </section>
    </>
  );
}
