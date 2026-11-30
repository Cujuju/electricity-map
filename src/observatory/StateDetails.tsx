import { For } from 'solid-js';
import { ChevronRight, RotateCcw, Search } from 'lucide-solid';
import Sparkline from '../components/Sparkline';
import { percentage, price, quarter, sales, signed } from '../data';
import type { AppState } from '../createAppState';

export default function StateDetails({ state }: {
  state: Pick<
    AppState,
    | 'observatoryColor'
    | 'period'
    | 'selected'
    | 'hovered'
    | 'search'
    | 'setSearch'
    | 'ranking'
    | 'setRanking'
    | 'periods'
    | 'national'
    | 'pricedStates'
    | 'focused'
    | 'detail'
    | 'history'
    | 'visibleRanking'
    | 'selectedRank'
    | 'choosePeriod'
    | 'chooseState'
  >;
}) {
  const {
    observatoryColor,
    period,
    selected,
    hovered,
    search,
    setSearch,
    ranking,
    setRanking,
    periods,
    national,
    pricedStates,
    focused,
    detail,
    history,
    visibleRanking,
    selectedRank,
    choosePeriod,
    chooseState,
  } = state;
  return (
    <aside class="detail-panel" aria-label="State electricity details">
      <div class="detail-topline">
        <span class="eyebrow">UNDER THE MICROSCOPE</span>
        <span class="selection-indicator">{hovered() ? 'HOVERING' : 'SELECTED'}</span>
      </div>
      <div class="state-heading">
        <span
          class="state-monogram"
          style={{
            color: observatoryColor(detail().observation?.price),
          }}
        >
          {detail().id}
        </span>
        <div>
          <h2>{detail().name}</h2>
          <span>
            {detail().region} <span class="dot-divider">·</span> {quarter(period())}
          </span>
        </div>
      </div>
      <div class="state-price">
        <strong data-testid="state-price">
          {price(detail().observation?.price)}
        </strong>
        <span>¢ / kWh</span>
      </div>
      <div class="state-comparison">
        <span
          classList={{
            above: (detail().observation?.price ?? 0) > (national()?.price ?? 0),
          }}
        >
          {signed(percentage(detail().observation?.price, national()?.price))}
        </span>{' '}
        vs. U.S. average
      </div>
      <div class="state-facts">
        <div>
          <span>Year-over-year</span>
          <strong>{signed(detail().change)}</strong>
        </div>
        <div>
          <span>Electricity sold</span>
          <strong>{sales(detail().observation?.sales)}</strong>
        </div>
        <div>
          <span>Price rank</span>
          <strong>
            {selectedRank() || '—'}
            <small> / {pricedStates().length}</small>
          </strong>
        </div>
      </div>
      <div class="history-heading">
        <span class="eyebrow">{focused().id} THROUGH TIME</span>
        <span>¢/kWh</span>
      </div>
      <Sparkline history={history()} period={period()} onPeriod={choosePeriod} />
      <div class="history-range">
        <span>2015</span>
        <span>{periods().at(-1)?.slice(0, 4)}</span>
      </div>
      <div class="ranking-heading">
        <h3>Power rankings</h3>
        <button
          onClick={() => setRanking(ranking() === 'high' ? 'low' : 'high')}
          aria-label={`Sort ${ranking() === 'high' ? 'lowest' : 'highest'} prices first`}
        >
          {ranking() === 'high' ? 'Highest first' : 'Lowest first'}
          <RotateCcw size={11} />
        </button>
      </div>
      <label class="state-search">
        <Search size={13} />
        <input
          aria-label="Find a state in rankings"
          placeholder="Find a state"
          value={search()}
          onInput={(event) => setSearch(event.currentTarget.value)}
        />
      </label>
      <div class="rankings">
        <For
          each={visibleRanking()}
          fallback={<p class="empty-ranking">No states match “{search()}”.</p>}
        >
          {(state) => (
            <button
              class="ranking-row"
              classList={{ selected: selected() === state.id }}
              onClick={() => chooseState(state.id)}
            >
              <span class="ranking-state">{state.id}</span>
              <span class="ranking-track">
                <span
                  style={{
                    width: `${Math.min(100, (state.observation!.price! / 50) * 100)}%`,
                    background: observatoryColor(state.observation?.price),
                  }}
                />
              </span>
              <strong>{price(state.observation?.price)}</strong>
              <ChevronRight size={11} />
            </button>
          )}
        </For>
      </div>
    </aside>
  );
}
