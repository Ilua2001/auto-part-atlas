import { useEffect, useMemo, useRef, useState } from "react";
import { Camera, Clipboard, Car as CarIcon, Loader2, Pencil, Save, Trash2, X } from "lucide-react";
import { extractVin } from "@/lib/vin";
import PartsSelector from "@/components/PartsSelector";
import { haptic } from "@/hooks/use-count-up";
import CarPickerModal, { type CarPick } from "@/components/CarPickerModal";
import {
  CATEGORY_LABELS,
  FINISH_LABELS,
  TECHNIQUE_LABELS,
  type Technique,
  todayISO,
  uid,
  type CarEntry,
  type Category,
  type Finish,
  type Preset,
  type Source,
} from "@/lib/types";
import { BUILTIN_PRESETS, PART_LABEL } from "@/lib/parts";
import { formatCar } from "@/lib/carData";

interface CarFormModalProps {
  open: boolean;
  editing: CarEntry | null;
  presets: Preset[];
  onClose: () => void;
  onSave: (entry: CarEntry) => void;
  onDelete: (id: string) => void;
  onSavePreset: (preset: Preset) => void;
  onDeletePreset: (id: string) => void;
}

const inputCls =
  "w-full rounded-2xl border border-white/[0.08] bg-white/[0.05] px-4 py-3.5 text-[15px] text-zinc-100 placeholder-zinc-600 outline-none transition focus:border-accent/60";

export default function CarFormModal({
  open,
  editing,
  presets,
  onClose,
  onSave,
  onDelete,
  onSavePreset,
  onDeletePreset,
}: CarFormModalProps) {
  const [source, setSource] = useState<Source>("work");
  const [earnings, setEarnings] = useState("");
  const [carPick, setCarPick] = useState<CarPick | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [vin, setVin] = useState("");
  const [finish, setFinish] = useState<Finish>("gloss");
  const [category, setCategory] = useState<Category>("full");
  const [selected, setSelected] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [date, setDate] = useState(todayISO());
  const [showSavePreset, setShowSavePreset] = useState(false);
  const [presetName, setPresetName] = useState("");
  const [pasteError, setPasteError] = useState("");
  const [technique, setTechnique] = useState<Technique | undefined>(undefined);
  const [ocrBusy, setOcrBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setSource(editing.source);
      setEarnings(editing.earnings ? String(editing.earnings) : "");
      setCarPick(
        editing.brand
          ? { brand: editing.brand, model: editing.model ?? "", year: editing.year ?? "" }
          : null,
      );
      setVin(editing.vin);
      setFinish(editing.finish);
      setCategory(editing.category);
      setTechnique(editing.technique);
      setSelected(editing.parts);
      setNotes(editing.notes);
      setDate(editing.date);
    } else {
      setSource("work");
      setEarnings("");
      setCarPick(null);
      setVin("");
      setFinish("gloss");
      setCategory("full");
      setTechnique(undefined);
      setSelected([]);
      setNotes("");
      setDate(todayISO());
    }
    setShowSavePreset(false);
    setPresetName("");
    setPasteError("");
  }, [open, editing]);

  const allPresets = useMemo(() => [...BUILTIN_PRESETS, ...presets], [presets]);

  const carName = carPick ? [carPick.brand, carPick.model].filter(Boolean).join(" ") : "";

  if (!open) return null;

  const togglePart = (id: string) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]));

  const applyPreset = (parts: string[]) => {
    setSelected((prev) => {
      const set = new Set([...prev, ...parts]);
      return Array.from(set);
    });
  };

  const resetAll = () => setSelected([]);

  const savePreset = () => {
    const name = presetName.trim();
    if (!name) return;
    onSavePreset({ id: uid(), name, parts: [...selected] });
    setPresetName("");
    setShowSavePreset(false);
  };

  const pasteVin = async () => {
    setPasteError("");
    try {
      const text = await navigator.clipboard.readText();
      if (text) setVin(text.replace(/\s/g, "").slice(0, 17).toUpperCase());
    } catch {
      setPasteError("Не удалось прочитать буфер обмена");
    }
  };

  const scanVin = async (file: File) => {
    setPasteError("");
    setOcrBusy(true);
    try {
      const { recognize } = await import("tesseract.js");
      const { data } = await recognize(file, "eng");
      const found = extractVin(data.text);
      if (found) setVin(found);
      else setPasteError("Не удалось прочитать VIN — попробуйте ближе и ровнее");
    } catch {
      setPasteError("Не удалось распознать фото");
    } finally {
      setOcrBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const submit = () => {
    const entry: CarEntry = {
      id: editing?.id ?? uid(),
      createdAt: editing?.createdAt ?? Date.now(),
      source,
      earnings: Number(earnings) || 0,
      brand: carPick?.brand ?? carName.trim(),
      ...(carPick?.model ? { model: carPick.model } : {}),
      ...(carPick?.year ? { year: carPick.year } : {}),
      vin: vin.trim().toUpperCase(),
      finish,
      category,
      ...(technique ? { technique } : {}),
      parts: selected,
      notes: notes.trim(),
      date,
    };
    haptic();
    onSave(entry);
  };

  const label = "mb-2 text-[13px] font-semibold uppercase tracking-wide text-zinc-500";

  return (
    <div className="animate-fade-in fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xl sm:items-center">
      <div className="animate-sheet-up safe-bottom flex h-[93vh] w-full max-w-md flex-col rounded-t-[28px] border border-white/[0.08] bg-ink shadow-[0_-8px_60px_rgba(0,0,0,0.8)] sm:h-[90vh] sm:rounded-[28px]">
        <div className="relative flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
          <div className="absolute left-1/2 top-2 h-1 w-10 -translate-x-1/2 rounded-full bg-white/20 sm:hidden" />
          <h2 className="text-[17px] font-bold text-white">
            {editing ? "Редактировать" : "Добавить авто"}
          </h2>
          <button
            onClick={onClose}
            className="press rounded-full border border-white/[0.08] bg-white/[0.05] p-2 text-zinc-400"
            aria-label="Закрыть"
          >
            <X size={20} />
          </button>
        </div>

        <div className="sheet-scroll flex-1 space-y-6 overflow-y-auto px-5 py-5">
          {/* Source */}
          <div>
            <p className={label}>Источник заказа</p>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ["work", "официальная работа"],
                  ["side", "Халтура"],
                ] as [Source, string][]
              ).map(([val, text]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setSource(val)}
                  className={`rounded-2xl px-3 py-3.5 text-sm font-bold transition-all duration-200 ${
                    source === val
                      ? val === "work"
                        ? "bg-sky-500/90 text-white shadow-[0_0_16px_rgba(56,189,248,0.3)]"
                        : "bg-accent text-white shadow-glow-sm"
                      : "border border-white/[0.06] bg-white/[0.04] text-zinc-400"
                  }`}
                >
                  {text}
                </button>
              ))}
            </div>
          </div>

          {/* Earnings */}
          <div>
            <p className={label}>Мой заработок с машины, BYN</p>
            <input
              type="text"
              inputMode="numeric"
              value={earnings}
              onChange={(e) => setEarnings(e.target.value.replace(/\D/g, ""))}
              placeholder="0 BYN"
              className={`${inputCls} !py-4 text-[32px] font-bold tracking-tight tabular-nums`}
            />
          </div>

          {/* Car selector */}
          <div>
            <p className={label}>Автомобиль</p>
            {carPick ? (
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="press flex w-full items-center justify-between rounded-2xl border border-accent/40 bg-accent/10 px-4 py-4 text-left"
              >
                <span className="flex items-center gap-3">
                  <CarIcon size={22} className="text-accent" />
                  <span>
                    <span className="block text-[16px] font-bold text-white">
                      {formatCar(carPick.brand, carPick.model, carPick.year)}
                    </span>
                    <span className="mt-0.5 block text-xs text-zinc-500">
                      Нажмите, чтобы изменить
                    </span>
                  </span>
                </span>
                <Pencil size={16} className="shrink-0 text-accent" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="press flex w-full items-center justify-between rounded-2xl border border-white/[0.08] bg-white/[0.05] px-4 py-4 text-left"
              >
                <span className="flex items-center gap-3">
                  <CarIcon size={22} className="text-zinc-500" />
                  <span className="text-[15px] font-semibold text-zinc-400">
                    Марка · Модель · Год
                  </span>
                </span>
                <Pencil size={16} className="shrink-0 text-zinc-500" />
              </button>
            )}
          </div>

          {/* VIN */}
          <div>
            <p className={label}>VIN-номер</p>
            <div className="flex gap-2">
              <input
                type="text"
                value={vin}
                maxLength={17}
                onChange={(e) => setVin(e.target.value.toUpperCase().slice(0, 17))}
                placeholder="17 символов"
                className={`${inputCls} font-mono tracking-wider`}
              />
              <button
                type="button"
                onClick={pasteVin}
                className="press flex shrink-0 items-center gap-1.5 rounded-2xl border border-white/[0.08] bg-white/[0.06] px-4 text-[13px] font-semibold text-zinc-200"
              >
                <Clipboard size={18} />
                Вставить
              </button>
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) scanVin(f);
              }}
            />
            <button
              type="button"
              disabled={ocrBusy}
              onClick={() => fileRef.current?.click()}
              className="press mt-2 flex w-full items-center justify-center gap-2 rounded-2xl border border-white/[0.08] bg-white/[0.06] py-3 text-[14px] font-semibold text-zinc-200 disabled:opacity-70"
            >
              {ocrBusy ? (
                <>
                  <Loader2 size={18} className="animate-spin" /> Читаю VIN с фото...
                </>
              ) : (
                <>
                  <Camera size={18} /> Сфоткать VIN
                </>
              )}
            </button>
            {pasteError && <p className="mt-1.5 text-xs text-red-400">{pasteError}</p>}
          </div>

          {/* Finish */}
          <div>
            <p className={label}>Пленка</p>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(FINISH_LABELS) as Finish[]).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFinish(f)}
                  className={`rounded-2xl px-2 py-3 text-xs font-bold transition-all duration-200 ${
                    finish === f
                      ? "bg-accent text-white shadow-glow-sm"
                      : "border border-white/[0.06] bg-white/[0.04] text-zinc-400"
                  }`}
                >
                  {FINISH_LABELS[f]}
                </button>
              ))}
            </div>
          </div>

          {/* Category */}
          <div>
            <p className={label}>Что клеим</p>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(CATEGORY_LABELS) as Category[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={`rounded-2xl px-2 py-3 text-xs font-bold transition-all duration-200 ${
                    category === c
                      ? "bg-accent text-white shadow-glow-sm"
                      : "border border-white/[0.06] bg-white/[0.04] text-zinc-400"
                  }`}
                >
                  {CATEGORY_LABELS[c]}
                </button>
              ))}
            </div>
          </div>

          {/* Technique */}
          <div>
            <p className={label}>Как резали</p>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(TECHNIQUE_LABELS) as Technique[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTechnique(technique === t ? undefined : t)}
                  className={`rounded-full px-3.5 py-2 text-[13px] font-bold transition-all duration-200 ${
                    technique === t
                      ? "bg-accent text-white shadow-glow-sm"
                      : "border border-white/[0.06] bg-white/[0.04] text-zinc-400"
                  }`}
                >
                  {TECHNIQUE_LABELS[t]}
                </button>
              ))}
            </div>
          </div>

          {/* Presets */}
          <div>
            <p className={label}>Комплекты (пресеты)</p>
            <div className="flex flex-wrap gap-2">
              {allPresets.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => applyPreset(p.parts)}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    if (!BUILTIN_PRESETS.some((b) => b.id === p.id)) {
                      if (confirm(`Удалить комплект «${p.name}»?`)) {
                        onDeletePreset(p.id);
                      }
                    }
                  }}
                  className="press rounded-full border border-white/[0.08] bg-white/[0.05] px-3.5 py-2 text-[13px] font-semibold text-zinc-200"
                >
                  {p.name}
                  {!BUILTIN_PRESETS.some((b) => b.id === p.id) && (
                    <span className="ml-1.5 text-xs text-zinc-500 group-hover:text-orange-400">
                      ✕
                    </span>
                  )}
                </button>
              ))}
            </div>
            <p className="mt-1.5 text-[11px] text-zinc-600">
              Свои комплекты удаляются долгим нажатием
            </p>
            {selected.length > 0 && (
              <button
                type="button"
                onClick={() => setShowSavePreset((v) => !v)}
                className="press mt-2 w-full rounded-2xl border border-dashed border-accent/50 py-3 text-[13px] font-bold text-accent"
              >
                + Сохранить выбранное как комплект
              </button>
            )}
            {showSavePreset && (
              <div className="mt-2 flex gap-2">
                <input
                  type="text"
                  value={presetName}
                  onChange={(e) => setPresetName(e.target.value)}
                  placeholder="Название, напр. «Морда + крыша»"
                  className={inputCls}
                />
                <button
                  type="button"
                  onClick={savePreset}
                  disabled={!presetName.trim()}
                  className="press shrink-0 rounded-2xl bg-accent px-4 text-[13px] font-bold text-white disabled:opacity-40"
                >
                  Сохранить
                </button>
              </div>
            )}
          </div>

          {/* Scheme */}
          <div>
            <PartsSelector
              selected={selected}
              onToggle={togglePart}
              onApplyPreset={applyPreset}
              onResetAll={resetAll}
            />
          </div>

          {/* Selected parts list */}
          {selected.length > 0 && (
            <div>
              <p className={label}>Выбрано деталей: {selected.length}</p>
              <div className="flex flex-wrap gap-1.5 rounded-2xl border border-white/[0.06] bg-white/[0.04] p-3">
                {selected.map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => togglePart(id)}
                    className="rounded-full bg-accent/15 px-2.5 py-1.5 text-xs font-medium text-accent"
                  >
                    {PART_LABEL[id]} ✕
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Notes + date */}
          <div>
            <p className={label}>Заметки</p>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              placeholder="бренд пленки, нюансы, подвороты…"
              className={`${inputCls} resize-none`}
            />
          </div>
          <div>
            <p className={label}>Дата выполнения</p>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={`${inputCls} [color-scheme:dark]`}
            />
          </div>
        </div>

        <CarPickerModal
          open={pickerOpen}
          value={carPick}
          onConfirm={(pick) => {
            setCarPick(pick);
            setPickerOpen(false);
          }}
          onClose={() => setPickerOpen(false)}
        />

        <div className="safe-bottom space-y-2.5 border-t border-white/[0.06] bg-ink px-5 pb-3 pt-4">
          {editing && (
            <button
              type="button"
              onClick={() => {
                if (confirm("Удалить эту запись?")) onDelete(editing.id);
              }}
              className="press flex w-full items-center justify-center gap-2 rounded-2xl border border-red-500/25 bg-red-500/10 py-3 text-sm font-bold text-red-400"
            >
              <Trash2 size={18} /> Удалить запись
            </button>
          )}
          <button
            type="button"
            onClick={submit}
            className="press flex w-full items-center justify-center gap-2 rounded-2xl bg-accent py-4 text-[17px] font-bold text-white shadow-glow"
          >
            <Save size={20} /> Сохранить запись
          </button>
        </div>
      </div>
    </div>
  );
}
