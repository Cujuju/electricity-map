import { createMemo, Show } from 'solid-js';
import {
  ArrowUpRight,
  ArrowRight,
  Play,
  Pause,
  Link,
  Check,
  Zap,
  Plus,
  ChevronLeft,
  ChevronRight,
  Radio,
  Waves,
  Sparkles,
} from 'lucide-solid';
import type { Dataset, Observation, Sector, StateDatum } from '../types';
import { quarter, rankedStatesByPrice, SECTORS, SOURCE_URL } from '../data';
import { DESIGNS, type DesignId, type ThemeId } from './catalog';
import DesignDashboardContent from './DesignDashboardContent';
import DesignDashboardSummary from './DesignDashboardSummary';

export interface DashboardProps {
  design: DesignId;
  theme: ThemeId;
  dataset?: Dataset;
  error: string | null;
  loading: boolean;
  sector: Sector;
  period: string;
  periods: string[];
  selected: string;
  states: StateDatum[];
  national?: Observation;
  nationalChange: number | null;
  history: Observation[];
  nationalHistory: Observation[];
  playing: boolean;
  copied: boolean;
  copyError: boolean;
  onSelect: (state: string) => void;
  onSector: (sector: Sector) => void;
  onPeriod: (period: string) => void;
  onPlay: () => void;
  onShare: () => void;
  onDownload: () => void;
  onRetry: () => void;
}

export default function DesignDashboard(props: DashboardProps) {
  const design = createMemo(() => DESIGNS.find((design) => design.id === props.design)!);
  const ranked = createMemo(() => rankedStatesByPrice(props.states));
  const ceiling = createMemo(
    () =>
      Math.ceil(Math.max(60, ...(props.dataset?.rows.map((row) => row.price ?? 0) ?? [])) / 10) *
      10,
  );
  const periodIndex = () => Math.max(0, props.periods.indexOf(props.period));
  const sectorName = () => SECTORS.find((sector) => sector.id === props.sector)?.name;
  return (
    <div
      class={`design-dashboard design-${props.design} theme-${props.theme}`}
      data-testid="experimental-dashboard"
      data-design={props.design}
      data-theme={props.theme}
    >
      <main class="experiment-main">
        <header class="experiment-masthead">
          <div class="experiment-masthead-left">
            <div class="experiment-eyebrow">
              <a href="/" class="experiment-brand" aria-label="Electricity Map home">
                <span class="experiment-brand-icon">
                  <Zap size={14} />
                </span>
                {design().brand}
              </a>
              <span class="masthead-sep" aria-hidden="true">/</span>
              <span class="experiment-edition">DESIGN {design().number}</span>
              <span class="masthead-sep" aria-hidden="true">·</span>
              <span class="experiment-category">{design().category}</span>
            </div>
            <div class="experiment-title-row">
              <h1>{design().title}</h1>
              <p class="experiment-subtitle">{design().intro}</p>
            </div>
          </div>
          <div class="experiment-masthead-right">
            <div class="experiment-stat-pill" aria-hidden="true">
              <Show
                when={props.design === 'analog'}
                fallback={
                  <Show
                    when={props.design === 'tidal'}
                    fallback={
                      <Show
                        when={props.design === 'candy'}
                        fallback={<strong>{design().number}</strong>}
                      >
                        <Sparkles size={15} />
                      </Show>
                    }
                  >
                    <Waves size={15} />
                  </Show>
                }
              >
                <Radio size={15} />
              </Show>
              <small>
                {props.design === 'press'
                  ? 'THE QUARTERLY EDITION'
                  : props.design === 'arcade'
                    ? 'LEVEL 051 / ENERGY'
                    : props.design === 'solar'
                      ? 'GROWN IN THE UNITED STATES'
                      : '50 STATES + DC'}
              </small>
            </div>
            <div class="experiment-masthead-actions">
              <button aria-label="Share this dashboard" onClick={props.onShare}>
                {props.copied ? <Check size={15} /> : <Link size={15} />}
                <span>{props.copied ? 'COPIED' : 'SHARE'}</span>
              </button>
              <a href={SOURCE_URL} target="_blank" rel="noreferrer">
                SOURCE <ArrowUpRight size={15} />
              </a>
            </div>
          </div>
        </header>
        <Show when={props.copyError}>
          <p class="experiment-notice" role="status">
            Copy the browser address to share this dashboard.
          </p>
        </Show>
        <Show
          when={props.dataset && !props.loading}
          fallback={
            <section class="experiment-loading">
              <Zap size={32} />
              <h1>{props.error ? 'A break in the circuit.' : 'Finding the current.'}</h1>
              <p>{props.error ?? 'Loading the EIA snapshot…'}</p>
              <Show when={props.error}>
                <button onClick={props.onRetry}>
                  Try again <ArrowRight size={16} />
                </button>
              </Show>
            </section>
          }
        >
          <DesignDashboardSummary dashboard={props} ranked={ranked} sectorName={sectorName} />
          <DesignDashboardContent
            dashboard={props}
            design={design}
            ceiling={ceiling}
            ranked={ranked}
            sectorName={sectorName}
          />

          <section class="experiment-timeline" aria-label="Quarter timeline">
            <button
              class="experiment-play"
              aria-label={props.playing ? 'Pause timeline' : 'Play timeline'}
              aria-pressed={props.playing}
              onClick={props.onPlay}
            >
              {props.playing ? (
                <Pause size={18} fill="currentColor" />
              ) : (
                <Play size={18} fill="currentColor" />
              )}
            </button>
            <div class="experiment-timeline-label">
              <span>TRAVEL THROUGH TIME</span>
              <strong aria-live="polite">{quarter(props.period)}</strong>
            </div>
            <div class="experiment-timeline-track">
              <input
                type="range"
                aria-label="Quarter"
                min="0"
                max={props.periods.length - 1}
                value={periodIndex()}
                onInput={(event) =>
                  props.onPeriod(props.periods[Number(event.currentTarget.value)])
                }
                style={{
                  '--progress': `${(periodIndex() / Math.max(1, props.periods.length - 1)) * 100}%`,
                }}
              />
              <div>
                <span>2015</span>
                <span>2018</span>
                <span>2021</span>
                <span>2024</span>
                <span>{props.periods.at(-1)?.slice(0, 4)}</span>
              </div>
            </div>
            <div class="experiment-timeline-step">
              <button
                aria-label="Previous quarter"
                disabled={periodIndex() === 0}
                onClick={() => props.onPeriod(props.periods[periodIndex() - 1])}
              >
                <ChevronLeft size={18} />
              </button>
              <button
                aria-label="Next quarter"
                disabled={periodIndex() === props.periods.length - 1}
                onClick={() => props.onPeriod(props.periods[periodIndex() + 1])}
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </section>

          <details class="experiment-data-notes">
            <summary>
              Read the data & visual encoding notes <Plus size={15} />
            </summary>
            <div>
              <p>{design().encoding}</p>
              <p>
                All prices are nominal cents per kilowatt-hour. The national average is EIA’s
                reported U.S. total. Sales are converted from million kWh to TWh. This is a dated
                snapshot, not a live grid feed; missing values remain unavailable. Colors use the
                displayed 0–{ceiling()}¢ scale across quarters.
              </p>
              <p>
                Snapshot fetched{' '}
                {new Date(props.dataset!.fetchedAt).toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
                . Latest available quarter: {quarter(props.periods.at(-1)!)}. Source: EIA
                electricity retail sales.
              </p>
            </div>
          </details>
          <footer class="experiment-footer">
            <span>
              <Zap size={12} /> ELECTRICITY MAP / {design().name.toUpperCase()}
            </span>
            <p>
              50 STATES + DC <span>•</span> {props.periods.length} QUARTERS <span>•</span> REAL EIA
              DATA
            </p>
            <a href={SOURCE_URL} target="_blank" rel="noreferrer">
              FOLLOW THE SOURCE <ArrowUpRight size={13} />
            </a>
          </footer>
        </Show>
      </main>
    </div>
  );
}
