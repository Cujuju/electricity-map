import { Show } from 'solid-js';
import { Layers } from 'lucide-solid';
import Atlas from '../components/Atlas';
import Orbit from '../components/Orbit';
import Spiral from '../components/Spiral';
import { themeGradient } from '../designs/catalog';
import { price, quarter } from '../data';
import type { AppState } from '../createAppState';

export default function LensVisualization({ state }: {
  state: Pick<
    AppState,
    | 'theme'
    | 'observatoryColor'
    | 'view'
    | 'period'
    | 'selected'
    | 'hovered'
    | 'setHovered'
    | 'hoveredPeriod'
    | 'setHoveredPeriod'
    | 'relief'
    | 'setRelief'
    | 'lens'
    | 'stateData'
    | 'focused'
    | 'detail'
    | 'history'
    | 'nationalHistory'
    | 'hoverHistory'
    | 'choosePeriod'
    | 'chooseState'
  >;
}) {
  const {
    theme,
    observatoryColor,
    view,
    period,
    selected,
    hovered,
    setHovered,
    hoveredPeriod,
    setHoveredPeriod,
    relief,
    setRelief,
    lens,
    stateData,
    focused,
    detail,
    history,
    nationalHistory,
    hoverHistory,
    choosePeriod,
    chooseState,
  } = state;
  return (
    <section class="visualization-panel" aria-label={lens().name}>
      <div class="visualization-header">
        <div>
          <span class="panel-number">{lens().number}</span>
          <span class="eyebrow">{lens().tag}</span>
        </div>
        <div class="visualization-tools">
          <span class="quarter-badge">{quarter(period())}</span>
          <Show when={view() === 'atlas'}>
            <button
              class="relief-button"
              aria-pressed={relief()}
              onClick={() => setRelief(!relief())}
            >
              <Layers size={14} />
              {relief() ? '3D relief' : 'Flat map'}
            </button>
          </Show>
        </div>
      </div>
      <div class="visualization-stage" data-testid="visualization-stage">
        <Show when={view() === 'atlas'}>
          <Atlas
            states={stateData()}
            selected={selected()}
            relief={relief()}
            color={observatoryColor}
            onSelect={chooseState}
            onHover={setHovered}
          />
        </Show>
        <Show when={view() === 'orbit'}>
          <Orbit
            states={stateData()}
            selected={selected()}
            color={observatoryColor}
            onSelect={chooseState}
            onHover={setHovered}
          />
        </Show>
        <Show when={view() === 'spiral'}>
          <Spiral
            history={history()}
            national={nationalHistory()}
            period={period()}
            name={focused().name}
            color={observatoryColor}
            onPeriod={choosePeriod}
            onHoverPeriod={setHoveredPeriod}
          />
        </Show>
        <Show when={hovered()}>
          <div class="hover-readout" aria-live="polite">
            <span
              style={{
                background: observatoryColor(detail().observation?.price),
              }}
            />
            {detail().name}
            <strong>
              {price(detail().observation?.price)}
              <small>¢/kWh</small>
            </strong>
          </div>
        </Show>
        <Show when={hoverHistory()}>
          <div class="hover-readout">
            <span
              style={{
                background: observatoryColor(hoverHistory()?.price),
              }}
            />
            {quarter(hoveredPeriod()!)}
            <strong>
              {price(hoverHistory()?.price)}
              <small>¢/kWh</small>
            </strong>
          </div>
        </Show>
        <div class="stage-annotation" data-label-obstacle>
          <span class="annotation-cross">+</span>
          <p>{lens().description}</p>
        </div>
      </div>
      <div class="visualization-footer">
        <div class="legend">
          <div class="legend-label">PRICE / ¢ PER kWh</div>
          <div
            class="legend-gradient"
            style={{ background: themeGradient(theme()) }}
          />
          <div class="legend-ticks">
            <span>≤5</span>
            <span>20</span>
            <span>35</span>
            <span>≥50</span>
          </div>
        </div>
        <span class="encoding-note">
          {lens().encoding}
          <br />
          <small>
            {view() === 'spiral'
              ? 'Select any dot to travel through time'
              : 'Select a state to follow its story'}
          </small>
        </span>
      </div>
    </section>
  );
}
