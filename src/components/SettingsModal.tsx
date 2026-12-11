import { useRef } from 'react';
import { Download, Upload, X } from 'lucide-react';
import type { AppData } from '@/lib/types';

interface SettingsModalProps {
  open: boolean;
  data: AppData;
  onClose: () => void;
  onImport: (data: AppData) => void;
}

export default function SettingsModal({
  open,
  data,
  onClose,
  onImport,
}: SettingsModalProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  if (!open) return null;

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ppf-journal-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importJson = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as AppData;
        if (!Array.isArray(parsed.entries) || !Array.isArray(parsed.presets)) {
          throw new Error('bad shape');
        }
        onImport({ entries: parsed.entries, presets: parsed.presets });
        onClose();
      } catch {
        alert('Не удалось прочитать файл резервной копии');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="animate-fade-in fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center">
      <div className="animate-sheet-up safe-bottom w-full max-w-md rounded-t-[28px] border border-white/[0.08] bg-ink p-5 sm:rounded-[28px]">
        <div className="absolute left-1/2 top-2 h-1 w-10 -translate-x-1/2 rounded-full bg-white/20 sm:hidden" />
        <div className="relative mb-5 flex items-center justify-between">
          <h2 className="text-[17px] font-bold text-white">Настройки</h2>
          <button
            onClick={onClose}
            className="press rounded-full border border-white/[0.08] bg-white/[0.05] p-2 text-zinc-400"
            aria-label="Закрыть"
          >
            <X size={20} />
          </button>
        </div>
        <p className="mb-4 text-sm text-zinc-400">
          Все данные хранятся только в этом браузере. Делайте резервные копии,
          чтобы не потерять журнал.
        </p>
        <div className="space-y-2.5">
          <button
            onClick={exportJson}
            className="press flex w-full items-center gap-3 rounded-2xl border border-white/[0.06] bg-card px-4 py-4 text-left text-[15px] font-semibold text-zinc-100"
          >
            <Download size={22} className="text-accent" />
            <span>
              Экспорт базы в JSON
              <span className="mt-0.5 block text-xs font-normal text-zinc-500">
                Сохранить резервную копию
              </span>
            </span>
          </button>
          <button
            onClick={() => fileRef.current?.click()}
            className="press flex w-full items-center gap-3 rounded-2xl border border-white/[0.06] bg-card px-4 py-4 text-left text-[15px] font-semibold text-zinc-100"
          >
            <Upload size={22} className="text-accent" />
            <span>
              Импорт базы
              <span className="mt-0.5 block text-xs font-normal text-zinc-500">
                Восстановить из копии (заменит текущие данные)
              </span>
            </span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) importJson(f);
              e.target.value = '';
            }}
          />
        </div>
      </div>
    </div>
  );
}
