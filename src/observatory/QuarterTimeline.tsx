import { ChevronLeft, ChevronRight, Play, Pause, Download, ExternalLink } from 'lucide-solid';
import { quarter, SECTORS, SOURCE_URL } from '../data';
import type { AppState } from '../createAppState';

export default function QuarterTimeline({ state }: {
  state: Pick<
    AppState,
    | 'dataset'
    | 'sector'
    | 'period'
    | 'playing'
    | 'periods'
    | 'currentIndex'
    | 'choosePeriod'
    | 'step'
    | 'togglePlayback'
    | 'downloadQuarter'
  >;
}) {
  const {
    dataset,
    sector,
    period,
    playing,
    periods,
    currentIndex,
    choosePeriod,
    step,
    togglePlayback,
    downloadQuarter,
  } = state;
  return (
    <>
      <section class="timeline-panel" aria-label="Quarter timeline">
        <button
          class="play-button"
          aria-label={playing() ? 'Pause timeline' : 'Play timeline'}
          aria-pressed={playing()}
          onClick={togglePlayback}
        >
          {playing() ? (
            <Pause size={16} fill="currentColor" />
          ) : (
            <Play size={16} fill="currentColor" />
          )}
        </button>
        <div class="timeline-current">
          <span class="eyebrow">TIME TRAVEL</span>
          <strong aria-live="polite">{quarter(period())}</strong>
        </div>
        <div class="timeline-track">
          <input
            type="range"
            aria-label="Quarter"
            min="0"
            max={periods().length - 1}
            value={currentIndex()}
            onInput={(event) =>
              choosePeriod(periods()[Number(event.currentTarget.value)])
            }
            style={{
              '--progress': `${(currentIndex() / Math.max(1, periods().length - 1)) * 100}%`,
            }}
          />
          <div class="timeline-years">
            <span>2015</span>
            <span>2018</span>
            <span>2021</span>
            <span>2024</span>
            <span>{periods().at(-1)?.slice(0, 4)}</span>
          </div>
        </div>
        <div class="timeline-stepper">
          <button
            class="icon-button"
            aria-label="Previous quarter"
            disabled={currentIndex() === 0}
            onClick={() => step(-1)}
          >
            <ChevronLeft size={17} />
          </button>
          <button
            class="icon-button"
            aria-label="Next quarter"
            disabled={currentIndex() === periods().length - 1}
            onClick={() => step(1)}
          >
            <ChevronRight size={17} />
          </button>
        </div>
      </section>
      <footer class="workspace-footer">
        <p>
          <span class="status-dot" /> 50 states + DC <span class="dot-divider">·</span>{' '}
          {periods().length} quarters <span class="dot-divider">·</span>{' '}
          {SECTORS.find((item) => item.id === sector())?.name}{' '}
          <span class="dot-divider">·</span> Snapshot{' '}
          {new Date(dataset()!.fetchedAt).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          })}
        </p>
        <div>
          <button onClick={downloadQuarter}>
            <Download size={13} /> Download quarter
          </button>
          <a href={SOURCE_URL} target="_blank" rel="noreferrer">
            Explore the source <ExternalLink size={12} />
          </a>
        </div>
      </footer>
    </>
  );
}
