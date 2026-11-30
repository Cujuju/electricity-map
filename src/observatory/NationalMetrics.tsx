import { price, quarter, SECTORS, signed } from '../data';
import type { AppState } from '../createAppState';

export default function NationalMetrics({ state }: {
  state: Pick<
    AppState,
    'sector' | 'period' | 'national' | 'nationalChange' | 'pricedStates' | 'spread'
  >;
}) {
  const { sector, period, national, nationalChange, pricedStates, spread } = state;
  return (
    <section class="metrics" aria-label="National electricity statistics">
      <div class="metric">
        <span class="metric-label">
          U.S. AVERAGE PRICE <span class="metric-dot" />
        </span>
        <div>
          <strong data-testid="national-price">{price(national()?.price)}</strong>
          <span class="metric-unit">¢ / kWh</span>
          <span
            class="metric-change"
            classList={{ decreasing: (nationalChange() ?? 0) < 0 }}
          >
            {signed(nationalChange())}
            <small>vs. year ago</small>
          </span>
        </div>
      </div>
      <div class="metric">
        <span class="metric-label">ELECTRICITY SOLD</span>
        <div>
          <strong>
            {national()?.sales == null ? '—' : (national()!.sales! / 1000).toFixed(1)}
          </strong>
          <span class="metric-unit">TWh</span>
          <small class="metric-note">
            {SECTORS.find((item) => item.id === sector())?.name}
            <br />
            {quarter(period())}
          </small>
        </div>
      </div>
      <div class="metric">
        <span class="metric-label">STATE PRICE SPREAD</span>
        <div>
          <strong>{price(spread())}</strong>
          <span class="metric-unit">¢ / kWh</span>
          <small class="metric-note">
            {pricedStates().at(-1)?.id ?? '—'} <span>→</span>{' '}
            {pricedStates()[0]?.id ?? '—'}
            <br />
            lowest to highest
          </small>
        </div>
      </div>
    </section>
  );
}
