import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronLeft, ChevronRight, PenLine, Search, X } from 'lucide-react';
import { FRESH_YEARS, OLDER_YEARS, ORDERED_BRANDS, brandMatches } from '@/lib/carData';

export interface CarPick {
  brand: string;
  model: string;
  year: string;
}

interface CarPickerModalProps {
  open: boolean;
  value: CarPick | null;
  onConfirm: (pick: CarPick) => void;
  onClose: () => void;
}

type Step = 'brand' | 'model' | 'year';
const STEPS: [Step, string][] = [
  ['brand', 'Марка'],
  ['model', 'Модель'],
  ['year', 'Год'],
];

export default function CarPickerModal({ open, value, onConfirm, onClose }: CarPickerModalProps) {
  const [step, setStep] = useState<Step>('brand');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) return;
    setStep('brand');
    setBrand(value?.brand ?? '');
    setModel(value?.model ?? '');
    setQuery('');
  }, [open, value]);

  const q = query.trim().toLowerCase();
  const manual = query.trim();

  const brands = useMemo(() => ORDERED_BRANDS.filter((b) => brandMatches(b, q)), [q]);
  const brandModels = useMemo(
    () => ORDERED_BRANDS.find((b) => b.name.toLowerCase() === brand.toLowerCase())?.models ?? [],
    [brand],
  );
  const models = useMemo(
    () => brandModels.filter((m) => !q || m.toLowerCase().includes(q)),
    [brandModels, q],
  );

  if (!open || typeof document === 'undefined') return null;

  const go = (s: Step) => {
    setStep(s);
    setQuery('');
  };
  const pickBrand = (name: string) => {
    if (name !== brand) setModel('');
    setBrand(name);
    go('model');
  };
  const pickModel = (name: string) => {
    setModel(name);
    go('year');
  };
  const pickYear = (y: number) => onConfirm({ brand, model, year: String(y) });
  const back = () => go(step === 'year' ? 'model' : 'brand');

  const stepIndex = STEPS.findIndex(([s]) => s === step);
  const showManualBrand = manual.length > 0 && !brands.some((b) => b.name.toLowerCase() === q);
  const showManualModel = manual.length > 0 && !brandModels.some((m) => m.toLowerCase() === q);

  return createPortal(
    <div
      className="animate-fade-in fixed inset-0 z-[70] flex items-end justify-center bg-black/80 backdrop-blur-sm sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label="Выбор автомобиля"
    >
      <div className="animate-sheet-up safe-bottom flex h-[88vh] w-full max-w-md flex-col rounded-t-[28px] border border-white/[0.08] bg-ink sm:rounded-[28px]">
        <div className="relative px-4 pb-3 pt-4">
          <div className="absolute left-1/2 top-2 h-1 w-10 -translate-x-1/2 rounded-full bg-white/20 sm:hidden" />
          <div className="grid grid-cols-[88px_minmax(0,1fr)_88px] items-center">
            <button
              type="button"
              onClick={back}
              className={`press flex items-center text-sm font-semibold text-accent ${step === 'brand' ? 'invisible' : ''}`}
            >
              <ChevronLeft size={20} /> Назад
            </button>
            <h2 className="truncate text-center text-[17px] font-bold text-white">
              {step === 'brand' ? 'Марка' : step === 'model' ? brand : `${brand} ${model}`}
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="press justify-self-end rounded-full border border-white/[0.08] bg-white/[0.05] p-2 text-zinc-400"
              aria-label="Закрыть"
            >
              <X size={18} />
            </button>
          </div>
          {/* Steps */}
          <div className="mt-4 grid grid-cols-3 gap-2">
            {STEPS.map(([s, label], i) => {
              const done = i < stepIndex;
              const active = i === stepIndex;
              return (
                <button
                  key={s}
                  type="button"
                  disabled={i > stepIndex}
                  onClick={() => go(s)}
                  className="text-left disabled:cursor-default"
                >
                  <div
                    className={`h-1 rounded-full transition-colors ${active || done ? 'bg-accent' : 'bg-white/10'}`}
                  />
                  <p
                    className={`mt-1.5 text-[11px] font-semibold uppercase tracking-wider ${active ? 'text-white' : done ? 'text-accent' : 'text-zinc-600'}`}
                  >
                    {i + 1}. {label}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {step !== 'year' && (
          <div className="px-5 pb-3">
            <div className="relative">
              <Search
                size={18}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500"
              />
              <input
                key={step}
                type="search"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && manual) {
                    if (step === 'brand') pickBrand(brands[0]?.name.toLowerCase() === q ? (brands[0]?.name ?? manual) : manual);
                    else pickModel(manual);
                  }
                }}
                placeholder={step === 'brand' ? 'Поиск или своя марка…' : 'Поиск или своя модель…'}
                aria-label={step === 'brand' ? 'Поиск марки' : 'Поиск модели'}
                className="w-full rounded-2xl border border-white/[0.06] bg-white/[0.05] py-3 pl-11 pr-4 text-[15px] text-zinc-100 placeholder-zinc-600 outline-hidden transition focus:border-accent/50"
              />
            </div>
          </div>
        )}

        <div className="sheet-scroll flex-1 overflow-y-auto px-5 pb-6">
          {step === 'brand' && (
            <>
              {showManualBrand && (
                <ManualButton value={manual} onClick={() => pickBrand(manual)} />
              )}
              <div className="space-y-1.5">
                {brands.map((b) => (
                  <button
                    key={b.name}
                    type="button"
                    onClick={() => pickBrand(b.name)}
                    className={`press flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left ${
                      b.name === brand ? 'border-accent/50 bg-accent/10' : 'border-white/[0.06] bg-card'
                    }`}
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.06] text-[11px] font-extrabold text-zinc-300">
                      {b.name.slice(0, 2).toUpperCase()}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] font-semibold text-zinc-100">
                        {b.name === 'Li Auto' ? 'Li Auto (Lixiang)' : b.name}
                      </span>
                    </span>
                    <ChevronRight size={18} className="shrink-0 text-zinc-600" />
                  </button>
                ))}
                {brands.length === 0 && !showManualBrand && (
                  <p className="py-8 text-center text-sm text-zinc-600">Ничего не найдено</p>
                )}
              </div>
            </>
          )}

          {step === 'model' && (
            <>
              {showManualModel && (
                <ManualButton value={manual} onClick={() => pickModel(manual)} />
              )}
              {models.length > 0 && (
                <>
                  <p className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-600">
                    Популярные модели
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {models.map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => pickModel(m)}
                        className={`press truncate rounded-2xl border px-3 py-3.5 text-[15px] font-semibold ${
                          m === model
                            ? 'border-accent/50 bg-accent/10 text-white'
                            : 'border-white/[0.06] bg-card text-zinc-100'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </>
              )}
              {models.length === 0 && !showManualModel && (
                <p className="py-8 text-center text-sm text-zinc-600">
                  Впишите модель в поле поиска — и нажмите «Выбрать введенное»
                </p>
              )}
            </>
          )}

          {step === 'year' && (
            <div className="space-y-4 pt-1">
              <YearGrid years={FRESH_YEARS} selected={value?.year ?? ''} onPick={pickYear} />
              <p className="px-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-600">
                Более ранние годы
              </p>
              <YearGrid years={OLDER_YEARS} selected={value?.year ?? ''} onPick={pickYear} />
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}

function ManualButton({ value, onClick }: { value: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="press mb-3 flex w-full items-center gap-3 rounded-2xl border border-accent/40 bg-accent/10 px-4 py-3.5 text-left"
    >
      <PenLine size={20} className="shrink-0 text-accent" />
      <span className="min-w-0 flex-1 truncate text-[15px] font-semibold text-accent">
        Выбрать введенное: «{value}»
      </span>
      <Check size={18} className="shrink-0 text-accent" />
    </button>
  );
}

function YearGrid({
  years,
  selected,
  onPick,
}: {
  years: number[];
  selected: string;
  onPick: (y: number) => void;
}) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {years.map((y) => (
        <button
          key={y}
          type="button"
          onClick={() => onPick(y)}
          className={`press rounded-xl py-3.5 text-[15px] font-bold tabular-nums ${
            selected === String(y)
              ? 'bg-accent text-white shadow-glow-sm'
              : 'border border-white/[0.06] bg-card text-zinc-200'
          }`}
        >
          {y}
        </button>
      ))}
    </div>
  );
}
