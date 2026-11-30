import { createResource, createMemo, createSignal, createEffect, batch, onCleanup } from 'solid-js';
import { snapshotPeriods, STATES } from '../data';
import type { Sector } from '../types';
import type { MonthlyDataset, UtilityDataset, AnalysisMode, Metric } from './types';
import {
  METRICS,
  indexMonthly,
  getMonth,
  pct,
  delta,
  metricValue,
  historyStats,
  priceRank,
  perCustomer,
  spendingDrivers,
  downloadAnalysis,
} from './math';
import type { Grain } from './periods';
import {
  DEFAULT_GAP,
  aggregateYear,
  comparisonThrough,
  grainOf,
  initialRange,
  offsetPeriod,
  periodEnd,
  periodLabel,
  yearsOf,
} from './periods';
import { shareURL } from '../desktop/links';

async function snapshot<T>(url: string): Promise<T> {
  const response = await fetch(url, { signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error(`Data service returned ${response.status}`);
  const data = await response.json();
  if (data.schemaVersion !== 1) throw new Error('Unrecognized data snapshot');
  return data;
}

export function createAnalysisState(props: { mode: AnalysisMode; state: string; sector: Sector }) {
  const q = new URLSearchParams(window.location.search);
  const [error, setError] = createSignal<string | null>(null);
  const [data, { refetch }] = createResource(async () => {
    try {
      setError(null);
      return await snapshot<MonthlyDataset>('/api/monthly');
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Unable to load monthly data');
      return undefined;
    }
  });
  const [utilityError, setUtilityError] = createSignal<string | null>(null);
  const [utilities, { refetch: retryUtilities }] = createResource(
    () => props.mode === 'utilities',
    async (active) => {
      if (!active) return undefined;
      try {
        setUtilityError(null);
        return await snapshot<UtilityDataset>('/api/utilities');
      } catch (e) {
        setUtilityError(e instanceof Error ? e.message : 'Utility data unavailable');
        return undefined;
      }
    },
  );
  const [grain, setGrain] = createSignal<Grain>(q.get('grain') === 'year' ? 'year' : 'month');
  const [to, setTo] = createSignal('');
  // Keep the gap when To moves so playback compares like periods.
  const [gap, setGap] = createSignal(DEFAULT_GAP[grain()]);
  const [metric, setMetric] = createSignal<Metric>(
    METRICS.some((item) => item.id === q.get('metric')) ? (q.get('metric') as Metric) : 'change',
  );
  const [kwh, setKwh] = createSignal(
    Number(q.get('kwh')) > 0 ? Math.min(100000, Number(q.get('kwh'))) : 1000,
  );
  const [heatWindow, setHeatWindow] = createSignal(24);
  const [playing, setPlaying] = createSignal(false);
  const [copied, setCopied] = createSignal(false);
  const months = createMemo(() => snapshotPeriods(data()));
  const periods = createMemo(() => (grain() === 'year' ? yearsOf(months()) : months()));
  const index = createMemo(() => indexMonthly(data()?.rows ?? []));
  const through = createMemo(() => comparisonThrough(to(), months()));
  const from = createMemo(() => (to() ? offsetPeriod(to(), -gap()) : ''));
  // The last month of each endpoint anchors the monthly history and chronicle.
  const month = createMemo(() => (to() ? periodEnd(to(), through()) : ''));
  const baseline = createMemo(() => (from() ? periodEnd(from(), through()) : ''));
  const label = (period: string) => periodLabel(period, through());
  const get = (period: string, state = props.state) =>
    grainOf(period) === 'year'
      ? aggregateYear(index(), props.sector, state, period, through())
      : getMonth(index(), props.sector, period, state);
  const now = createMemo(() => get(to()));
  const before = createMemo(() => get(from()));
  const national = createMemo(() => get(to(), 'US'));
  const info = createMemo(() => METRICS.find((item) => item.id === metric())!);
  const stateName = () => STATES.find((state) => state.id === props.state)?.name ?? props.state;
  const values = createMemo(
    () =>
      new Map(
        STATES.map((state) => [
          state.id,
          metricValue(
            metric(),
            get(to(), state.id),
            get(from(), state.id),
            national(),
            kwh(),
          ),
        ]),
      ),
  );
  const range = createMemo(() =>
    Math.max(
      1,
      ...[...values().values()].filter((value): value is number => value !== null).map(Math.abs),
    ),
  );
  const currentRows = createMemo(() => STATES.map((state) => get(to(), state.id)));
  const baseRows = createMemo(() => STATES.map((state) => get(from(), state.id)));
  const nationalDelta = createMemo(() => pct(national()?.price, get(from(), 'US')?.price));
  const history = createMemo(() =>
    months()
      .map((date) => get(date))
      .filter((row) => row !== undefined),
  );
  const usHistory = createMemo(() =>
    months()
      .map((date) => get(date, 'US'))
      .filter((row) => row !== undefined),
  );
  const stats = createMemo(() => historyStats(history(), month()));
  const drivers = createMemo(() => spendingDrivers(now(), before()));
  const changes = createMemo(() =>
    STATES.map((state) => ({
      ...state,
      delta: delta(get(to(), state.id)?.price, get(from(), state.id)?.price),
      pct: pct(get(to(), state.id)?.price, get(from(), state.id)?.price),
    })),
  );
  const movers = createMemo(() =>
    changes()
      .filter((state) => state.pct !== null)
      .sort((a, b) => b.pct! - a.pct!),
  );
  const heatMonths = createMemo(() =>
    months()
      .filter((date) => date <= month())
      .slice(-heatWindow()),
  );
  const rankChange = () =>
    delta(priceRank(baseRows(), props.state), priceRank(currentRows(), props.state));
  createEffect(() => {
    const all = periods();
    if (!all.length || to()) return;
    const range = initialRange(q, grain(), all);
    batch(() => {
      setTo(range.to);
      setGap(range.gap);
    });
  });
  createEffect(() => {
    if (!to()) return;
    const params = new URLSearchParams(window.location.search);
    for (const legacy of ['month', 'compare', 'since']) params.delete(legacy);
    params.set('grain', grain());
    params.set('from', from());
    params.set('to', to());
    params.set('metric', metric());
    params.set('kwh', String(kwh()));
    window.history.replaceState(null, '', `${window.location.pathname}?${params}`);
  });
  createEffect(() => {
    if (props.mode !== 'changes') {
      setPlaying(false);
      return;
    }
    if (!playing()) return;
    const timer = setInterval(() => {
      const next = periods().indexOf(to()) + 1;
      if (next >= periods().length) {
        setPlaying(false);
        return;
      }
      setTo(periods()[next]);
    }, 750);
    onCleanup(() => clearInterval(timer));
  });
  function selectTo(period: string) {
    setPlaying(false);
    setTo(period);
  }
  function selectMonth(date: string) {
    batch(() => {
      setPlaying(false);
      setGrain('month');
      setTo(date);
      setGap(DEFAULT_GAP.month);
    });
  }
  function selectGrain(next: Grain) {
    if (next === grain()) return;
    const end = month();
    batch(() => {
      setPlaying(false);
      setGrain(next);
      setTo(next === 'year' ? end.slice(0, 4) : end);
      setGap(DEFAULT_GAP[next]);
    });
  }
  function toggle() {
    // Restart at the first period that has a baseline.
    if (!playing() && to() === periods().at(-1))
      setTo(periods()[Math.min(gap(), periods().length - 1)]);
    setPlaying(!playing());
  }
  function exportRows() {
    downloadAnalysis(
      STATES.map((state) => ({
        grain: grain(),
        from: from(),
        to: to(),
        months_per_period: grain() === 'year' ? through() : 1,
        state: state.id,
        state_name: state.name,
        sector: props.sector,
        price_cents_kwh: get(to(), state.id)?.price ?? null,
        baseline_price_cents_kwh: get(from(), state.id)?.price ?? null,
        change_percent: pct(get(to(), state.id)?.price, get(from(), state.id)?.price),
        change_cents_kwh: delta(get(to(), state.id)?.price, get(from(), state.id)?.price),
        customers: get(to(), state.id)?.customers ?? null,
        sales_million_kwh: get(to(), state.id)?.sales ?? null,
        revenue_million_usd: get(to(), state.id)?.revenue ?? null,
        kwh_per_customer: perCustomer(get(to(), state.id)?.sales, get(to(), state.id)?.customers),
        revenue_per_customer_usd: perCustomer(
          get(to(), state.id)?.revenue,
          get(to(), state.id)?.customers,
        ),
        scenario_kwh: kwh(),
        metric: info().name,
        metric_unit: info().unit,
        value: values().get(state.id) ?? null,
      })),
      `electricity-analysis-${props.sector}-${from()}-to-${to()}.csv`,
    );
  }
  async function share() {
    try {
      await navigator.clipboard.writeText(shareURL());
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }
  return {
    error, data, refetch,
    utilityError, utilities, retryUtilities,
    grain,
    to,
    setGap,
    metric, setMetric,
    kwh, setKwh,
    heatWindow, setHeatWindow,
    playing,
    copied,
    months,
    periods,
    index,
    through,
    from,
    month,
    baseline,
    label,
    now,
    before,
    national,
    info,
    stateName,
    values,
    range,
    currentRows,
    nationalDelta,
    history,
    usHistory,
    stats,
    drivers,
    changes,
    movers,
    heatMonths,
    rankChange,
    selectTo,
    selectMonth,
    selectGrain,
    toggle,
    exportRows,
    share,
  };
}

export type AnalysisState = ReturnType<typeof createAnalysisState>;
