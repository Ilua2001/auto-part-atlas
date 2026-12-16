import { useMemo, useState } from 'react';
import { Plus, Search, Settings } from 'lucide-react';
import { useCountUp } from '@/hooks/use-count-up';
import CarFormModal from '@/components/CarFormModal';
import SettingsModal from '@/components/SettingsModal';
import {
  CATEGORY_LABELS,
  FINISH_LABELS,
  TECHNIQUE_LABELS,
  formatMoney,
  formatDate,
  loadData,
  saveData,
  type AppData,
  type CarEntry,
  type Preset,
  type Source,
} from '@/lib/types';
import { PART_LABEL } from '@/lib/parts';

type Period = 'thisMonth' | 'lastMonth' | 'all';
type SourceFilter = 'all' | Source;

const PERIODS: [Period, string][] = [
  ['thisMonth', 'Этот месяц'],
  ['lastMonth', 'Прошлый месяц'],
  ['all', 'Всё время'],
];

function inPeriod(entry: CarEntry, period: Period): boolean {
  if (period === 'all') return true;
  const now = new Date();
  const [y, m] = entry.date.split('-').map(Number);
  if (!y || !m) return false;
  if (period === 'thisMonth') return y === now.getFullYear() && m === now.getMonth() + 1;
  const last = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  return y === last.getFullYear() && m === last.getMonth() + 1;
}

function Rolling({ value, money }: { value: number; money?: boolean }) {
  const v = useCountUp(value);
  return <span key={value} className="digit-roll">{money ? formatMoney(v) : v}</span>;
}

function StatCard({
  title,
  sum,
  count,
  accent,
}: {
  title: string;
  sum: number;
  count: number;
  accent: string;
}) {
  return (
    <div className="flex-1 rounded-2xl border border-white/[0.06] bg-white/[0.04] p-4">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
        {title}
      </p>
      <p className={`mt-1.5 text-xl font-bold tabular-nums ${accent}`}>
        <Rolling value={sum} money /> BYN
      </p>
      <p className="mt-0.5 text-xs text-zinc-500"><Rolling value={count} /> авто</p>
    </div>
  );
}

export default function App() {
  const [data, setData] = useState<AppData>(loadData);
  const [period, setPeriod] = useState<Period>('thisMonth');
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>('all');
  const [query, setQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<CarEntry | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const update = (next: AppData) => {
    setData(next);
    saveData(next);
  };

  const saveEntry = (entry: CarEntry) => {
    const exists = data.entries.some((e) => e.id === entry.id);
    update({
      ...data,
      entries: exists
        ? data.entries.map((e) => (e.id === entry.id ? entry : e))
        : [entry, ...data.entries],
    });
    setFormOpen(false);
    setEditing(null);
  };

  const deleteEntry = (id: string) => {
    update({ ...data, entries: data.entries.filter((e) => e.id !== id) });
    setFormOpen(false);
    setEditing(null);
  };

  const savePreset = (preset: Preset) =>
    update({ ...data, presets: [...data.presets, preset] });

  const deletePreset = (id: string) =>
    update({ ...data, presets: data.presets.filter((p) => p.id !== id) });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...data.entries]
      .filter((e) => inPeriod(e, period))
      .filter((e) => sourceFilter === 'all' || e.source === sourceFilter)
      .filter(
        (e) =>
          !q ||
          e.brand.toLowerCase().includes(q) ||
          (e.model ?? '').toLowerCase().includes(q) ||
          e.vin.toLowerCase().includes(q),
      )
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.createdAt - a.createdAt));
  }, [data.entries, period, sourceFilter, query]);

  const totals = useMemo(() => {
    const sum = (list: CarEntry[]) => list.reduce((acc, e) => acc + e.earnings, 0);
    const work = filtered.filter((e) => e.source === 'work');
    const side = filtered.filter((e) => e.source === 'side');
    return {
      total: sum(filtered),
      workSum: sum(work),
      workCount: work.length,
      sideSum: sum(side),
      sideCount: side.length,
      cars: filtered.length,
      fullGloss: filtered.filter(
        (e) => e.category === 'full' && e.finish === 'gloss',
      ).length,
      fullMatte: filtered.filter(
        (e) => e.category === 'full' && (e.finish === 'matte' || e.finish === 'hybrid'),
      ).length,
      front: filtered.filter((e) => e.category === 'front').length,
      risk: filtered.filter((e) => e.category === 'risk').length,
      partial: filtered.filter((e) => e.category === 'partial').length,
    };
  }, [filtered]);

  return (
    <div className="min-h-screen bg-ink text-zinc-100">
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col">
        {/* Header */}
        <header className="safe-top sticky top-0 z-40 border-b border-white/[0.06] bg-ink/90 backdrop-blur-xl">
          <div className="flex items-center justify-between px-5 pb-3 pt-4">
            <h1 className="text-[22px] font-bold tracking-tight text-white">
              PPF <span className="text-accent">Журнал</span>
            </h1>
            <button
              onClick={() => setSettingsOpen(true)}
              className="press rounded-full border border-white/[0.08] bg-white/[0.05] p-2.5 text-zinc-400"
              aria-label="Настройки"
            >
              <Settings size={20} />
            </button>
          </div>
          <div className="flex gap-1 rounded-full border border-white/[0.06] bg-white/[0.04] p-1 mx-5 mb-3">
            {PERIODS.map(([val, label]) => (
              <button
                key={val}
                onClick={() => setPeriod(val)}
                className={`flex-1 rounded-full px-2 py-2 text-[13px] font-semibold transition-all duration-200 ${
                  period === val
                    ? 'bg-accent text-white shadow-glow-sm'
                    : 'text-zinc-400'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </header>

        <main className="flex-1 space-y-6 px-5 pb-36 pt-5">
          {/* Money */}
          <section className="animate-scale-in rounded-3xl border border-white/[0.08] bg-card p-5 shadow-glow-sm">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500">
              Касса и объемы · всего
            </p>
            <p className="mt-2 text-[40px] font-bold leading-none tracking-tight text-accent tabular-nums">
              <Rolling value={totals.total} money /> BYN
            </p>
            <div className="mt-5 flex gap-3">
              <StatCard
                title="официальная работа"
                sum={totals.workSum}
                count={totals.workCount}
                accent="text-sky-400"
              />
              <StatCard
                title="Халтуры"
                sum={totals.sideSum}
                count={totals.sideCount}
                accent="text-accent"
              />
            </div>
          </section>

          {/* Volume counters */}
          <section className="grid grid-cols-3 gap-2">
            {[
              ['Машин', totals.cars],
              ['Глянец', totals.fullGloss],
              ['Мат', totals.fullMatte],
              ['Морда', totals.front],
              ['Зона риска', totals.risk],
              ['Частичка', totals.partial],
            ].map(([label, value]) => (
              <div
                key={label as string}
                className="rounded-2xl border border-white/[0.06] bg-card px-1.5 py-3 text-center"
              >
                <p className="text-xl font-bold text-white tabular-nums"><Rolling value={value as number} /></p>
                <p className="mt-0.5 text-[10px] font-medium leading-tight text-zinc-500">
                  {label}
                </p>
              </div>
            ))}
          </section>

          {/* Search + filter */}
          <section className="space-y-2.5">
            <div className="relative">
              <Search
                size={18}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Поиск по марке, модели или VIN…"
                className="w-full rounded-2xl border border-white/[0.06] bg-card py-3.5 pl-11 pr-4 text-[15px] text-zinc-100 placeholder-zinc-600 outline-none transition focus:border-accent/50"
              />
            </div>
            <div className="flex gap-1.5">
              {(
                [
                  ['all', 'Все'],
                  ['work', 'Работа'],
                  ['side', 'Халтура'],
                ] as [SourceFilter, string][]
              ).map(([val, label]) => (
                <button
                  key={val}
                  onClick={() => setSourceFilter(val)}
                  className={`flex-1 rounded-full px-3 py-2 text-[13px] font-semibold transition-all duration-200 ${
                    sourceFilter === val
                      ? 'bg-white text-ink'
                      : 'border border-white/[0.06] bg-card text-zinc-400'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </section>

          {/* Entries */}
          <section className="space-y-3">
            {filtered.length === 0 && (
              <p className="py-12 text-center text-sm text-zinc-600">
                Пока нет записей за этот период
              </p>
            )}
            {filtered.map((e) => (
              <button
                key={e.id}
                onClick={() => {
                  setEditing(e);
                  setFormOpen(true);
                }}
                className="press w-full rounded-3xl border border-white/[0.06] bg-card p-4 text-left"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-[15px] font-bold text-white">
                        {e.brand || 'Без марки'}
                        {e.model && ` ${e.model}`}
                        {e.year && (
                          <span className="ml-1.5 font-semibold text-zinc-500 tabular-nums">
                            {e.year}
                          </span>
                        )}
                      </p>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                          e.source === 'work'
                            ? 'bg-sky-500/15 text-sky-400'
                            : 'bg-accent/15 text-accent'
                        }`}
                      >
                        {e.source === 'work' ? 'Работа' : 'Халтура'}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-xs text-zinc-500">
                      {FINISH_LABELS[e.finish]} · {CATEGORY_LABELS[e.category] ?? e.category}
                      {e.technique && ` · ${TECHNIQUE_LABELS[e.technique]}`}
                      {e.vin && ` · ${e.vin}`}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-[17px] font-bold text-accent tabular-nums">
                      {formatMoney(e.earnings)} BYN
                    </p>
                    <p className="text-[11px] text-zinc-500">{formatDate(e.date)}</p>
                  </div>
                </div>
                {e.parts.length > 0 && (
                  <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-zinc-400">
                    {e.parts.map((id) => PART_LABEL[id] ?? id).join(' · ')}
                  </p>
                )}
                {e.notes && (
                  <p className="mt-1.5 line-clamp-1 text-xs italic text-zinc-600">
                    {e.notes}
                  </p>
                )}
              </button>
            ))}
          </section>
        </main>

        {/* FAB */}
        <button
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
          className="press fixed bottom-[max(1.5rem,env(safe-area-inset-bottom))] left-1/2 z-40 flex w-[calc(100%-2.5rem)] max-w-[calc(28rem-2.5rem)] -translate-x-1/2 items-center justify-center gap-2 rounded-full bg-accent py-4 text-[17px] font-bold text-white shadow-glow"
        >
          <Plus size={24} strokeWidth={3} /> Добавить авто
        </button>

        <CarFormModal
          open={formOpen}
          editing={editing}
          presets={data.presets}
          onClose={() => {
            setFormOpen(false);
            setEditing(null);
          }}
          onSave={saveEntry}
          onDelete={deleteEntry}
          onSavePreset={savePreset}
          onDeletePreset={deletePreset}
        />

        <SettingsModal
          open={settingsOpen}
          data={data}
          onClose={() => setSettingsOpen(false)}
          onImport={(next) => update(next)}
        />
      </div>
    </div>
  );
}
