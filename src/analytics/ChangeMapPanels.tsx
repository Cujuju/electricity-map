import { For } from 'solid-js';
import type { Metric } from './types';
import { METRICS, display, signedValue, pct, delta, metricValue, priceRank, perCustomer } from './math';
import { ChangeMap, dataColor } from './AnalysisCharts';
import type { AnalysisState } from './createAnalysisState';
import type { AnalysisStudioProps } from './AnalysisStudio';

export default function ChangeMapPanels({ state, workspace }: {
  state: AnalysisState;
  workspace: Pick<AnalysisStudioProps, 'state' | 'onState'>;
}) {
  const {
    grain,
    to,
    metric,
    setMetric,
    kwh,
    setKwh,
    from,
    label,
    now,
    before,
    national,
    info,
    stateName,
    values,
    range,
    currentRows,
    nationalDelta,
    changes,
    rankChange,
  } = state;
  return (
    <>
      <section class="lab-kpis">
        <div>
          <span>U.S. AVERAGE / {label(to())}</span>
          <strong data-testid="monthly-national-price">
            {display(national()?.price, 2)}
            <small>¢/kWh</small>
          </strong>
          <p>
            {signedValue(nationalDelta())}% since {label(from())}
          </p>
        </div>
        <div>
          <span>THE COUNTRY MOVED</span>
          <strong>
            {changes().filter((state) => (state.delta ?? 0) > 0).length}
            <small>rose</small>
            <b>/</b>
            {changes().filter((state) => (state.delta ?? 0) < 0).length}
            <small>fell</small>
          </strong>
          <p>
            {changes().filter((state) => state.delta === null).length} unavailable comparisons
            · 50 states + DC
          </p>
        </div>
        <div>
          <span>{workspace.state} / CHANGE IN PRICE</span>
          <strong data-testid="analysis-state-change">
            {signedValue(pct(now()?.price, before()?.price))}
            <small>%</small>
          </strong>
          <p>
            {signedValue(delta(now()?.price, before()?.price), 2)}¢/kWh ·{' '}
            {label(from())} → {label(to())}
          </p>
        </div>
      </section>
      <div class="lab-map-layout">
        <section class="lab-panel lab-map-panel">
          <header class="lab-panel-title">
            <div>
              <span>01 / THE CHANGE ATLAS</span>
              <h2>
                {info().name}
                <em> by state.</em>
              </h2>
            </div>
            <select
              aria-label="Map metric"
              value={metric()}
              onChange={(e) => setMetric(e.currentTarget.value as Metric)}
            >
              <For each={METRICS}>
                {(item) => <option value={item.id}>{item.name}</option>}
              </For>
            </select>
          </header>
          <ChangeMap
            values={values()}
            selected={workspace.state}
            limit={range()}
            diverging={info().diverging}
            unit={info().unit}
            onSelect={workspace.onState}
          />
          <footer class="lab-map-legend">
            <div>
              <span
                style={{
                  background: dataColor(
                    info().diverging ? -range() : 0,
                    range(),
                    info().diverging,
                  ),
                }}
              />
              <b>
                {display(info().diverging ? -range() : 0)} {info().unit}
              </b>
              <span
                style={{
                  background: dataColor(range(), range(), info().diverging),
                }}
              />
              <b>
                {display(range())} {info().unit}
              </b>
              <i /> Unavailable
            </div>
            <p>Scale for the selected comparison.
              Alaska and Hawaii are inset. DC is enlarged; the line marks its location.
            </p>
          </footer>
        </section>
        <aside class="lab-panel lab-state-panel">
          <span class="lab-kicker">IN FOCUS / {workspace.state}</span>
          <h2>{stateName()}</h2>
          <div class="lab-state-value" data-testid="analysis-metric-value">
            <span title={display(values().get(workspace.state), 2)}>
              {Math.abs(values().get(workspace.state) ?? 0) >= 100000
                ? values().get(workspace.state)!.toLocaleString('en-US', {
                    notation: 'compact',
                    maximumFractionDigits: 1,
                  })
                : display(
                    values().get(workspace.state),
                    metric() === 'price' || metric() === 'delta' ? 2 : 1,
                  )}
            </span>
            <small>{info().unit}</small>
          </div>
          <p>
            {info().name} / {label(to())}
          </p>
          <div class="lab-mini-facts">
            <div>
              <span>Reported price</span>
              <b>{display(now()?.price, 2)}¢ / kWh</b>
            </div>
            <div>
              <span>Customers</span>
              <b data-testid="analysis-customers">{display(now()?.customers, 0)}</b>
            </div>
            <div>
              <span>kWh per customer</span>
              <b>{display(perCustomer(now()?.sales, now()?.customers), 0)}</b>
            </div>
            <div>
              <span>Revenue per customer</span>
              <b>${display(perCustomer(now()?.revenue, now()?.customers), 2)}</b>
            </div>
            <div>
              <span>Price rank (1 = highest)</span>
              <b>{priceRank(currentRows(), workspace.state) ?? '—'} / 51</b>
            </div>
            <div>
              <span>Rank movement</span>
              <b>{signedValue(rankChange(), 0)} places</b>
            </div>
          </div>
          <p class="lab-note">
            Positive rank movement means moving toward the more expensive end.{' '}
            {grain() === 'year'
              ? 'Per-customer values are period totals over the average monthly account count.'
              : 'Customer metrics are monthly account averages.'}
          </p>
          <label class="lab-usage">
            CHOSEN MONTHLY USAGE
            <input
              aria-label="Monthly usage kWh"
              type="number"
              min="1"
              max="100000"
              step="50"
              value={kwh()}
              onInput={(e) => {
                const value = Number(e.currentTarget.value);
                if (Number.isFinite(value) && value > 0) setKwh(Math.min(100000, value));
              }}
            />
            <span>kWh / scenario</span>
          </label>
          <div class="lab-scenario">
            <b>${display(metricValue('cost', now(), before(), national(), kwh()), 2)}</b>
            <span>
              {signedValue(metricValue('costChange', now(), before(), national(), kwh()), 2)}{' '}
              USD versus baseline
            </span>
          </div>
          <p class="lab-note">
            Illustrative cost at a fixed usage, calculated from the average retail price. Your
            actual bill depends on your tariff and usage.
          </p>
        </aside>
      </div>
    </>
  );
}
