import { For } from 'solid-js';
import { X, Zap, ArrowUpRight } from 'lucide-solid';
import { DESIGNS, type DashboardId } from './catalog';

export default function DesignGalleryContents(props: {
  selected: DashboardId;
  onChoose: (id: DashboardId) => void;
  onClose: () => void;
}) {
  return (
    <>
      <div class="gallery-heading">
        <div>
          <span>THE ELECTRICITY MAP COLLECTION</span>
          <h2 id="design-gallery-title">
            Same current.
            <br />
            <em>Ten new directions.</em>
          </h2>
        </div>
        <button
          class="gallery-close"
          aria-label="Close design collection"
          onClick={props.onClose}
        >
          <X size={22} />
        </button>
      </div>
      <div class="gallery-grid">
        <For each={DESIGNS}>
          {(design) => (
            <button
              class="design-card"
              aria-label={`Choose ${design.name}`}
              aria-pressed={props.selected === design.id}
              onClick={() => props.onChoose(design.id)}
              style={{
                '--card-bg': design.palette[0],
                '--card-ink': design.palette[1],
                '--card-accent': design.palette[2],
              }}
            >
              <div class={`design-card-art preview-${design.chart}`} aria-hidden="true">
                <span class="preview-word">
                  {design.id === 'press'
                    ? 'K.'
                    : design.id === 'candy'
                      ? 'pop!'
                      : design.id === 'analog'
                        ? 'FM'
                        : design.id === 'arcade'
                          ? 'PWR_'
                          : design.number}
                </span>
                <svg viewBox="0 0 240 110">
                  <For each={Array.from({ length: 17 }, (_, index) => index)}>
                    {(i) => (
                      <rect
                        x={15 + i * 13}
                        y={105 - (((i * 17) % 53) + 14)}
                        width="8"
                        height={((i * 17) % 53) + 14}
                        rx={design.id === 'candy' ? '4' : '0'}
                        fill="currentColor"
                        opacity={0.35 + i / 30}
                      />
                    )}
                  </For>
                  <circle cx="170" cy="45" r="34" fill="none" stroke="currentColor" />
                  <circle cx="170" cy="45" r="19" fill="none" stroke="currentColor" />
                </svg>
              </div>
              <div class="design-card-caption">
                <span>{design.number}</span>
                <strong>{design.name}</strong>
                <small>{design.category}</small>
              </div>
            </button>
          )}
        </For>
      </div>
      <button class="original-design" onClick={() => props.onChoose('original')}>
        <Zap size={16} /> Return to the original Observatory <ArrowUpRight size={14} />
      </button>
    </>
  );
}
