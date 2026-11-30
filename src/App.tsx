import { Show } from 'solid-js';
import DesignSwitcher from './designs/DesignSwitcher';
import DesignDashboard from './designs/DesignDashboard';
import AnalysisStudio from './analytics/AnalysisStudio';
import TitleBar from './desktop/TitleBar';
import type { DesignId } from './designs/catalog';
import { createAppState } from './createAppState';
import Observatory from './observatory/Observatory';

export default function App() {
  const state = createAppState();
  const {
    workspace,
    setWorkspace,
    design,
    setDesign,
    theme,
    setTheme,
    dataError,
    dataset,
    refetch,
    sector,
    setSector,
    period,
    selected,
    playing,
    copied,
    copyError,
    periods,
    national,
    nationalChange,
    stateData,
    history,
    nationalHistory,
    choosePeriod,
    togglePlayback,
    chooseState,
    share,
    downloadQuarter,
  } = state;

  return (
    <>
      <TitleBar theme={theme()} />
      <div class="app-content">
        <DesignSwitcher
          selected={design()}
          onChange={setDesign}
          theme={theme()}
          onTheme={setTheme}
          mode={workspace()}
          onMode={setWorkspace}
        />
        <Show
          when={workspace() === 'overview'}
          fallback={
            <AnalysisStudio
              theme={theme()}
              mode={workspace() as 'changes' | 'utilities'}
              state={selected()}
              sector={sector()}
              onState={chooseState}
              onSector={setSector}
            />
          }
        >
          <Show
            when={design() === 'original'}
            fallback={
              <DesignDashboard
                design={design() as DesignId}
                theme={theme()}
                dataset={dataset()}
                loading={dataset.loading}
                error={dataError()}
                sector={sector()}
                period={period()}
                periods={periods()}
                selected={selected()}
                states={stateData()}
                national={national()}
                nationalChange={nationalChange()}
                history={history()}
                nationalHistory={nationalHistory()}
                playing={playing()}
                copied={copied()}
                copyError={copyError()}
                onSelect={chooseState}
                onSector={setSector}
                onPeriod={choosePeriod}
                onPlay={togglePlayback}
                onShare={share}
                onDownload={downloadQuarter}
                onRetry={() => refetch()}
              />
            }
          >
            <Observatory state={state} />
          </Show>
        </Show>
      </div>
    </>
  );
}
