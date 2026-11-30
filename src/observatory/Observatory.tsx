import { For, Show } from 'solid-js';
import {
  Zap,
  ArrowUpRight,
  X,
  Check,
  ArrowRight,
  CircleHelp,
  Link as LinkIcon,
  RotateCcw,
} from 'lucide-solid';
import { quarter, SECTORS, SOURCE_URL, STATES } from '../data';
import type { Sector } from '../types';
import type { AppState } from '../createAppState';
import { LENSES } from './lenses';
import LensVisualization from './LensVisualization';
import NationalMetrics from './NationalMetrics';
import QuarterTimeline from './QuarterTimeline';
import StateDetails from './StateDetails';

export default function Observatory(props: { state: AppState }) {
  const state = props.state;
  const {
    theme,
    dataError,
    dataset,
    refetch,
    view,
    setView,
    sector,
    setSector,
    selected,
    setHovered,
    copied,
    copyError,
    periods,
    lens,
    chooseState,
    share,
  } = state;
  let methods!: HTMLDialogElement;

  return (
    <div class={`app-shell theme-${theme()}`} data-theme={theme()}>
      <aside class="sidebar">
        <a class="brand" href="/" aria-label="Electricity Map home">
          <span class="brand-mark">
            <Zap size={22} fill="currentColor" />
          </span>
          <span>
            electricity
            <span class="brand-line">
              map<span class="brand-dot">.</span>
            </span>
          </span>
        </a>
        <div class="sidebar-intro">
          <span class="eyebrow">AN EXPERIMENT IN ENERGY</span>
          <p>
            A different
            <br />
            kind of <em>current.</em>
          </p>
        </div>
        <div class="nav-label">
          CHOOSE YOUR LENS <span>03</span>
        </div>
        <nav class="lens-navigation" aria-label="Visualization mode">
          <For each={LENSES}>
            {(item) => (
              <button
                class="lens-nav"
                classList={{ active: view() === item.id }}
                aria-label={`${item.name}, experiment ${item.number}`}
                aria-pressed={view() === item.id}
                onClick={() => {
                  setView(item.id);
                  setHovered(null);
                }}
              >
                <span class="lens-nav-icon">
                  <item.icon size={19} strokeWidth={1.5} />
                </span>
                <span>
                  <strong>{item.name}</strong>
                  <small>EXPERIMENT {item.number}</small>
                </span>
                <ArrowRight size={14} class="nav-arrow" />
              </button>
            )}
          </For>
        </nav>
        <div class="sidebar-bottom">
          <div class="power-sketch" aria-hidden="true">
            <svg viewBox="0 0 160 75">
              <path
                d="M0 45h25l9-21 15 42 16-57 16 42 12-21 12 15h55"
                fill="none"
                stroke="currentColor"
                stroke-width="1.2"
              />
              <circle cx="105" cy="45" r="4" fill="currentColor" />
            </svg>
          </div>
          <p>
            Same data.
            <br />
            Different dimensions.
          </p>
          <div class="sidebar-source">
            <span class="status-dot" /> REAL DATA, REAL CURRENT
          </div>
          <a href={SOURCE_URL} target="_blank" rel="noreferrer">
            Powered by U.S. EIA <ArrowUpRight size={13} />
          </a>
        </div>
      </aside>

      <main class="workspace">
        <header class="topbar">
          <div class="topbar-left">
            <div class="breadcrumb">
              THE ENERGY OBSERVATORY <span>/</span> <strong>UNITED STATES</strong>{' '}
              <span>·</span> FIELD NOTES / {lens().number}
            </div>
            <div class="topbar-title-row">
              <h1>
                {lens().name}
                <span class="heading-period">.</span>
              </h1>
              <p class="topbar-subtitle">{lens().subtitle}</p>
            </div>
          </div>
          <div class="topbar-actions">
            <Show when={!dataset.loading && dataset()}>
              <div class="data-controls">
                <label>
                  END-USE SECTOR
                  <select
                    aria-label="End-use sector"
                    value={sector()}
                    onChange={(event) => setSector(event.currentTarget.value as Sector)}
                  >
                    <For each={SECTORS}>
                      {(item) => <option value={item.id}>{item.name}</option>}
                    </For>
                  </select>
                </label>
                <label>
                  GEOGRAPHY
                  <select
                    aria-label="Selected state"
                    value={selected()}
                    onChange={(event) => chooseState(event.currentTarget.value)}
                  >
                    <For each={STATES}>
                      {(state) => <option value={state.id}>{state.name}</option>}
                    </For>
                  </select>
                </label>
              </div>
            </Show>
            <span class="snapshot-label">
              <span class="status-dot" /> EIA DATA SNAPSHOT
            </span>
            <button
              class="icon-button"
              aria-label="About the data and visualizations"
              onClick={() => methods.showModal()}
            >
              <CircleHelp size={18} />
            </button>
            <button class="share-button" onClick={share}>
              {copied() ? <Check size={14} /> : <LinkIcon size={14} />}
              <span>{copied() ? 'Link copied' : 'Share view'}</span>
            </button>
          </div>
        </header>
        <Show when={copyError()}>
          <div class="notice" role="status">
            Copy the address in your browser to share this view.
          </div>
        </Show>

        <Show
          when={!dataset.loading && dataset()}
          fallback={
            <Show when={!dataError()}>
              <section class="loading-state" aria-live="polite">
                <span class="loading-orbit">
                  <Zap size={30} />
                </span>
                <h1>Finding the current.</h1>
                <p>Loading the EIA electricity snapshot…</p>
              </section>
            </Show>
          }
        >

          <NationalMetrics state={state} />
          <div class="exploration-layout">
            <LensVisualization state={state} />
            <StateDetails state={state} />
          </div>
          <QuarterTimeline state={state} />
        </Show>
        <Show when={dataError()}>
          <section class="error-state" role="alert">
            <Zap size={28} />
            <h1>A break in the circuit.</h1>
            <p>
              {dataError()} Start the Node service with <code>npm run dev</code>.
            </p>
            <button class="primary-button" onClick={() => refetch()}>
              Try again <RotateCcw size={14} />
            </button>
          </section>
        </Show>
      </main>

      <dialog
        class={`methods-dialog theme-${theme()}`}
        ref={methods}
        aria-labelledby="methods-title"
        onClick={(event) => {
          if (event.target === methods) methods.close();
        }}
      >
        <div class="methods-content">
          <button
            class="icon-button dialog-close"
            aria-label="Close data notes"
            onClick={() => methods.close()}
          >
            <X size={20} />
          </button>
          <span class="eyebrow">BEHIND THE CURRENT</span>
          <h2 id="methods-title">
            Real data.
            <br />
            <em>Unusual perspectives.</em>
          </h2>
          <p>
            Electricity Map reimagines average retail electricity prices from the U.S. Energy
            Information Administration. The default is the residential quarterly series in
            your original EIA link.
          </p>
          <dl>
            <dt>What you’re seeing</dt>
            <dd>
              50 states plus DC, quarterly since 2015. Prices are nominal cents per
              kilowatt-hour. Sales are converted from million kWh to TWh. The national price
              is EIA’s reported U.S. total, rather than an average of state prices.
            </dd>
            <dt>The electric atlas</dt>
            <dd>
              Albers USA geography. Elevation is linear in price (capped at 145 SVG units);
              color uses a fixed 5–50¢ scale across every view and quarter. Alaska and Hawaii
              are inset. Select “Flat map” to remove elevation.
            </dd>
            <dt>The price constellation</dt>
            <dd>
              Radial distance is linear in price, capped at 50¢. Beyond-cap values remain
              visible in details. Bubble area increases with electricity sold. States are
              ordered by Census region. Connecting lines are visual guides, not power
              transmission connections.
            </dd>
            <dt>The time machine</dt>
            <dd>
              Each successive marker is one quarter, spiraling outward from 2015. Color and
              marker area indicate price. Solid dots track your state; hollow dots track the
              U.S. Missing values appear in gray and are never replaced with zero.
            </dd>
            <dt>Data freshness</dt>
            <dd>
              This is a dated snapshot, not a live grid feed. Fetched{' '}
              {dataset() ? new Date(dataset()!.fetchedAt).toLocaleString() : 'from EIA'};
              latest quarter {periods().length ? quarter(periods().at(-1)!) : 'loading'}. Run{' '}
              <code>npm run data:refresh</code> to update the snapshot, then restart the Node
              server.
            </dd>
          </dl>
          <a class="source-link" href={SOURCE_URL} target="_blank" rel="noreferrer">
            Open the original EIA data browser <ArrowUpRight size={15} />
          </a>
        </div>
      </dialog>
    </div>
  );
}
