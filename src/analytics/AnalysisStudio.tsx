import { For, Show } from 'solid-js';
import { ArrowUpRight, Activity, Radio, Telescope, Link, Check } from 'lucide-solid';
import { STATES, SECTORS } from '../data';
import type { Sector } from '../types';
import type { ThemeId } from '../designs/catalog';
import type { AnalysisMode } from './types';
import UtilityExplorer from './UtilityExplorer';
import PeriodControls from './PeriodControls';
import { createAnalysisState } from './createAnalysisState';
import ChangeMapPanels from './ChangeMapPanels';
import ChangeHistoryPanels from './ChangeHistoryPanels';
import ChangeDriversPanels from './ChangeDriversPanels';

export interface AnalysisStudioProps {
  theme: ThemeId;
  mode: AnalysisMode;
  state: string;
  sector: Sector;
  onState: (state: string) => void;
  onSector: (sector: Sector) => void;
}

export default function AnalysisStudio(props: AnalysisStudioProps) {
  const state = createAnalysisState(props);
  const {
    error,
    data,
    refetch,
    utilityError,
    utilities,
    retryUtilities,
    grain,
    to,
    setGap,
    copied,
    months,
    periods,
    through,
    from,
    selectTo,
    selectGrain,
    share,
  } = state;

  return (
    <div
      class={`design-dashboard theme-${props.theme} analysis-studio`}
      data-testid="analysis-studio"
      data-theme={props.theme}
    >
      <main class="analysis-main">
        <header class="analysis-masthead">
          <div class="analysis-masthead-left">
            <div class="analysis-eyebrow">
              <a href="/" class="analysis-brand">
                <Activity size={16} /> ELECTRICITY / INTELLIGENCE
              </a>
              <span class="masthead-sep" aria-hidden="true">/</span>
              <span>{props.mode === 'utilities' ? 'THE LOCAL LENS' : 'THE CHANGE LAB'}</span>
              <span class="masthead-sep" aria-hidden="true">·</span>
              <span>
                {props.mode === 'utilities'
                  ? 'UTILITY DATA / GEOGRAPHY WITH CONTEXT'
                  : 'PRICE MOVEMENT / TIME / CONSEQUENCES'}
              </span>
            </div>
            <div class="analysis-title-row">
              <h1>
                {props.mode === 'utilities' ? (
                  <>
                    Every place <em>has a provider.</em>
                  </>
                ) : (
                  <>
                    Where did <em>the current shift?</em>
                  </>
                )}
              </h1>
              <p class="analysis-subtitle">
                {props.mode === 'utilities'
                  ? 'Find utility-wide prices and reported county coverage.'
                  : 'Follow prices across the country, find turning points, and value the change.'}
              </p>
            </div>
          </div>
          <div class="analysis-masthead-right">
            <Show when={data()}>
              <div class="analysis-stat-pill" aria-hidden="true">
                <Telescope size={15} />
                <strong>
                  {(props.mode === 'utilities'
                    ? utilities()?.records.length
                    : data()!.rows.length
                  )?.toLocaleString() ?? '…'}
                </strong>
                <small>
                  {props.mode === 'utilities' ? 'ANNUAL UTILITY RECORDS' : 'MONTHLY OBSERVATIONS'}
                </small>
              </div>
            </Show>
            <button class="lab-action" onClick={share}>
              {copied() ? <Check size={14} /> : <Link size={14} />}{' '}
              {copied() ? 'Copied' : 'Share analysis'}
            </button>
          </div>
        </header>
        <Show
          when={data()}
          fallback={
            <section class="lab-loading" role={error() ? 'alert' : 'status'}>
              <Radio size={32} />
              <h1>{error() ? 'A break in the signal.' : 'Tuning into the monthly signal.'}</h1>
              <p>{error() ?? 'Loading reported monthly prices, sales, revenue and customers.'}</p>
              <Show when={error()}>
                <button class="lab-action" onClick={() => refetch()}>
                  Try again
                </button>
              </Show>
            </section>
          }
        >
          <section class="lab-controls">
            <label>
              SECTOR
              <select
                aria-label="Analysis sector"
                value={props.sector}
                onChange={(e) => props.onSector(e.currentTarget.value as Sector)}
              >
                <For each={SECTORS}>
                  {(sector) => <option value={sector.id}>{sector.name}</option>}
                </For>
              </select>
            </label>
            <label>
              STATE
              <select
                aria-label="Analysis state"
                value={props.state}
                onChange={(e) => props.onState(e.currentTarget.value)}
              >
                <For each={STATES}>{(state) => <option value={state.id}>{state.name}</option>}</For>
              </select>
            </label>
            <Show when={props.mode === 'changes'}>
              <PeriodControls
                grain={grain()}
                periods={periods()}
                from={from()}
                to={to()}
                through={through()}
                onGrain={selectGrain}
                onTo={selectTo}
                onGap={setGap}
              />
            </Show>
          </section>
          <Show
            when={props.mode === 'changes'}
            fallback={
              <Show
                when={utilities()}
                fallback={
                  <div class="lab-loading" role={utilityError() ? 'alert' : 'status'}>
                    <p>{utilityError() ?? 'Loading annual utility survey…'}</p>
                    <Show when={utilityError()}>
                      <button class="lab-action" onClick={() => retryUtilities()}>
                        Retry utility data
                      </button>
                    </Show>
                  </div>
                }
              >
                {(utility) => (
                  <UtilityExplorer data={utility()} state={props.state} sector={props.sector} />
                )}
              </Show>
            }
          >
            <ChangeMapPanels state={state} workspace={props} />
            <ChangeHistoryPanels state={state} workspace={props} />
            <ChangeDriversPanels state={state} workspace={props} />
          </Show>
          <footer class="analysis-footer">
            <span>
              {props.mode === 'utilities'
                ? `ANNUAL UTILITY SNAPSHOT / ${utilities()?.records.length.toLocaleString() ?? '…'} RECORDS / ${utilities()?.years.join(' · ') ?? ''}`
                : `MONTHLY SNAPSHOT / ${data()!.rows.length.toLocaleString()} OBSERVATIONS / ${months()[0]} → ${months().at(-1)}`}
            </span>
            <a
              href={
                props.mode === 'utilities'
                  ? 'https://www.eia.gov/electricity/data/eia861/'
                  : 'https://www.eia.gov/electricity/data/browser/'
              }
              target="_blank"
              rel="noreferrer"
            >
              EIA SOURCE <ArrowUpRight size={13} />
            </a>
            <p>
              {props.mode === 'utilities'
                ? `Utility/state annual averages. County coverage uses ${utilities()?.years.at(-1) ?? 'the latest'} service-territory reports. Fetched ${utilities() ? new Date(utilities()!.fetchedAt).toLocaleDateString() : '…'}.`
                : `Nominal average retail prices. Timing identifies the reporting month, not an exact tariff-change date. Fetched ${new Date(data()!.fetchedAt).toLocaleDateString()}.`}
            </p>
          </footer>
        </Show>
      </main>
    </div>
  );
}
