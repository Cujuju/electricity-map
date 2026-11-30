import { For, Show } from 'solid-js';
import { signedValue } from './math';
import { TimeGrid, dataColor } from './AnalysisCharts';
import type { AnalysisState } from './createAnalysisState';
import type { AnalysisStudioProps } from './AnalysisStudio';

export default function ChangeDriversPanels({ state, workspace }: {
  state: AnalysisState;
  workspace: Pick<AnalysisStudioProps, 'onState' | 'sector' | 'state'>;
}) {
  const {
    heatWindow,
    setHeatWindow,
    index,
    month,
    drivers,
    movers,
    heatMonths,
    selectMonth,
  } = state;
  return (
    <>
      <div class="lab-bottom-grid">
        <section class="lab-panel">
          <header class="lab-panel-title">
            <div>
              <span>03 / THE MOVERS</span>
              <h2>
                Climbing. <em>Cooling.</em>
              </h2>
            </div>
            <p>% change from baseline</p>
          </header>
          <For each={[...movers().slice(0, 5), ...movers().slice(-5)]}>
            {(state) => (
              <button
                class="lab-mover"
                aria-label={`Explore ${state.name} change`}
                onClick={() => workspace.onState(state.id)}
              >
                <span>{state.id}</span>
                <b>{state.name}</b>
                <i style={{ background: dataColor(state.pct, 30) }} />
                <strong>{signedValue(state.pct)}%</strong>
                <small>{signedValue(state.delta, 2)}¢</small>
              </button>
            )}
          </For>
        </section>
        <section class="lab-panel lab-drivers">
          <span class="lab-kicker">04 / WHAT MOVED SPENDING?</span>
          <h2>
            Price pressure.
            <br />
            <em>Volume pressure.</em>
          </h2>
          <Show
            when={drivers()}
            fallback={<p>Sales or price data are missing for this comparison.</p>}
          >
            {(value) => (
              <>
                <div>
                  <span>Price contribution</span>
                  <strong>
                    {signedValue(value().price)}
                    <small> million USD</small>
                  </strong>
                </div>
                <div>
                  <span>Sales-volume contribution</span>
                  <strong>
                    {signedValue(value().volume)}
                    <small> million USD</small>
                  </strong>
                </div>
                <div>
                  <span>Reported revenue change</span>
                  <strong>
                    {signedValue(value().reported)}
                    <small> million USD</small>
                  </strong>
                </div>
                <p>
                  Midpoint decomposition of aggregate spending, not a causal explanation. EIA
                  price rounding leaves a residual of {signedValue(value().residual, 2)}{' '}
                  million USD.
                </p>
              </>
            )}
          </Show>
        </section>
      </div>
      <section class="lab-panel lab-time-panel">
        <header class="lab-panel-title">
          <div>
            <span>05 / THE CHANGE CHRONICLE</span>
            <h2>
              Every state. <em>Every turning point.</em>
            </h2>
            <p>
              For the selected sector, +23.9 means the average electricity price per kWh was
              about 23.9% higher than in the same month a year earlier. Select a cell to inspect
              that state and month.
            </p>
          </div>
          <label>
            VISIBLE MONTHS
            <select
              aria-label="Heatmap window"
              value={heatWindow()}
              onChange={(e) => setHeatWindow(Number(e.currentTarget.value))}
            >
              <option value="12">12 months</option>
              <option value="24">24 months</option>
              <option value="60">60 months</option>
              <option value="240">Entire history</option>
            </select>
          </label>
        </header>
        <TimeGrid
          index={index()}
          sector={workspace.sector}
          months={heatMonths()}
          selected={workspace.state}
          month={month()}
          onPick={(state, date) => {
            workspace.onState(state);
            selectMonth(date);
          }}
        />
        <p class="lab-heat-note">
          Colors: teal = lower, orange = higher; saturation caps at ±30%. Cell details include
          the average price per kWh. Gray = missing comparison. Scroll to explore all 51
          jurisdictions.
        </p>
      </section>
    </>
  );
}
