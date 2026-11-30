import { Play, Pause, Download } from 'lucide-solid';
import { monthLabel, display, signedValue, monthNumber, cagr } from './math';
import { HistoryPlot } from './HistoryPlot';
import { periodStart } from './periods';
import type { AnalysisState } from './createAnalysisState';
import type { AnalysisStudioProps } from './AnalysisStudio';

export default function ChangeHistoryPanels({ state, workspace }: {
  state: AnalysisState;
  workspace: Pick<AnalysisStudioProps, 'state' | 'theme'>;
}) {
  const {
    grain,
    to,
    playing,
    months,
    periods,
    from,
    month,
    baseline,
    label,
    now,
    before,
    stateName,
    history,
    usHistory,
    stats,
    selectTo,
    selectMonth,
    toggle,
    exportRows,
  } = state;
  return (
    <>
      <section class="lab-timeline">
        <button
          aria-label={`${playing() ? 'Pause' : 'Play'} ${grain() === 'year' ? 'yearly' : 'monthly'} timeline`}
          onClick={toggle}
        >
          {playing() ? <Pause size={18} /> : <Play size={18} />}
        </button>
        <strong>{label(to())}</strong>
        <div>
          <input
            aria-label="Comparison timeline"
            type="range"
            min="0"
            max={periods().length - 1}
            value={Math.max(0, periods().indexOf(to()))}
            onInput={(e) => selectTo(periods()[Number(e.currentTarget.value)])}
          />
          <span>
            <i>{periods()[0]}</i>
            <i>{periods().at(-1)}</i>
          </span>
        </div>
        <button class="lab-action" onClick={exportRows}>
          <Download size={14} /> Export comparison
        </button>
      </section>
      <section class="lab-panel lab-history-panel">
        <header class="lab-panel-title">
          <div>
            <span>02 / FOLLOW THE SIGNAL</span>
            <h2>
              {stateName()} <em>through time.</em>
            </h2>
          </div>
          <p>
            Solid: {workspace.state} · dashed: U.S. · bold: compared periods · nominal ¢ per kWh
          </p>
        </header>
        <HistoryPlot
          rows={history()}
          national={usHistory()}
          state={workspace.state}
          theme={workspace.theme}
          from={{
            start: periodStart(from()),
            end: baseline(),
            price: before()?.price ?? null,
          }}
          to={{ start: periodStart(to()), end: month(), price: now()?.price ?? null }}
          onMonth={(date) => (grain() === 'month' ? selectTo(date) : selectMonth(date))}
        />
      </section>
      <p class="lab-note">
        Historical records cover {monthLabel(months()[0])} through{' '}
        {monthLabel(months().at(-1)!)}.
      </p>
      <section class="lab-records">
        <div>
          <span>BIGGEST MONTHLY RISE</span>
          <strong>
            {stats().biggestRise ? signedValue(stats().biggestRise!.delta, 2) : '—'}
            <small>¢/kWh</small>
          </strong>
          <p>
            {stats().biggestRise
              ? monthLabel(stats().biggestRise!.period)
              : 'No observed rise'}
          </p>
        </div>
        <div>
          <span>BIGGEST MONTHLY DROP</span>
          <strong>
            {stats().biggestDrop ? signedValue(stats().biggestDrop!.delta, 2) : '—'}
            <small>¢/kWh</small>
          </strong>
          <p>
            {stats().biggestDrop
              ? monthLabel(stats().biggestDrop!.period)
              : 'No observed drop'}
          </p>
        </div>
        <div>
          <span>CURRENT PRICE STREAK</span>
          <strong>
            {stats().streak}
            <small>
              months {stats().direction > 0 ? '↑' : stats().direction < 0 ? '↓' : '—'}
            </small>
          </strong>
          <p>Consecutive month-to-month moves</p>
        </div>
        <div>
          <span>YoY VOLATILITY / 36 MONTHS</span>
          <strong>
            {display(stats().volatility)}
            <small>pp</small>
          </strong>
          <p>Sample standard deviation of YoY changes</p>
        </div>
        <div>
          <span>HIGHEST PRICE SINCE 2015</span>
          <strong>
            {display(stats().high?.price, 2)}
            <small>¢</small>
          </strong>
          <p>{stats().high ? monthLabel(stats().high!.period) : 'Unavailable'}</p>
        </div>
        <div>
          <span>LOWEST PRICE SINCE 2015</span>
          <strong>
            {display(stats().low?.price, 2)}
            <small>¢</small>
          </strong>
          <p>{stats().low ? monthLabel(stats().low!.period) : 'Unavailable'}</p>
        </div>
        <div>
          <span>GROWTH / ANNUALIZED</span>
          <strong>
            {display(
              cagr(
                now()?.price,
                before()?.price,
                monthNumber(month()) - monthNumber(baseline()),
              ),
            )}
            <small>%</small>
          </strong>
          <p>Over the selected comparison period</p>
        </div>
        <div>
          <span>YoY ACCELERATION</span>
          <strong>
            {signedValue(stats().acceleration)}
            <small>pp</small>
          </strong>
          <p>Current YoY change less previous month's YoY</p>
        </div>
      </section>
    </>
  );
}
