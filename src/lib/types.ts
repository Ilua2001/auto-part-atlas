export type Source = 'work' | 'side';
export type Finish = 'gloss' | 'matte' | 'hybrid';
export type Category = 'full' | 'risk' | 'partial';

export interface CarEntry {
  id: string;
  source: Source;
  earnings: number;
  brand: string;
  model?: string;
  year?: string;
  vin: string;
  finish: Finish;
  category: Category;
  parts: string[];
  notes: string;
  date: string; // YYYY-MM-DD
  createdAt: number;
}

export interface Preset {
  id: string;
  name: string;
  parts: string[];
}

export interface AppData {
  entries: CarEntry[];
  presets: Preset[];
}

export const FINISH_LABELS: Record<Finish, string> = {
  gloss: 'Глянец',
  matte: 'Мат (Сатин)',
  hybrid: 'Гибрид / Винил',
};

export const CATEGORY_LABELS: Record<Category, string> = {
  full: 'Целиковка',
  risk: 'Зона риска / Морда',
  partial: 'Частичная оклейка',
};

export const QUICK_BRANDS = [
  'BMW',
  'Mercedes',
  'Geely',
  'Audi',
  'Porsche',
  'Zeekr',
  'Toyota',
  'VW',
];

const STORAGE_KEY = 'ppf-journal-v1';

export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppData;
      return {
        entries: Array.isArray(parsed.entries) ? parsed.entries : [],
        presets: Array.isArray(parsed.presets) ? parsed.presets : [],
      };
    }
  } catch {
    // corrupted storage — start fresh
  }
  return { entries: [], presets: [] };
}

export function saveData(data: AppData) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
}

export function formatMoney(n: number): string {
  return new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 }).format(n);
}

export function formatDate(iso: string): string {
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
}

export function todayISO(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
