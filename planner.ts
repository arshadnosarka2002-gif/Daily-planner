export type ChecklistItem = {
  id: string;
  text: string;
  done: boolean;
  createdAt: number;
};

export type TimetableEntry = {
  id: string;
  hour: number;
  text: string;
  note: string;
};

export type DayData = {
  important: ChecklistItem[];
  todos: ChecklistItem[];
  timetable: TimetableEntry[];
  memo: string;
};

export type PlannerData = Record<string, DayData>;

const STORAGE_KEY = 'daily-planner-data-v1';

export function emptyDay(): DayData {
  return { important: [], todos: [], timetable: [], memo: '' };
}

export function dateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function loadPlanner(): PlannerData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    return parsed as PlannerData;
  } catch {
    return {};
  }
}

export function savePlanner(data: PlannerData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    /* storage full or unavailable; keep the app running */
  }
}

export function exportPlanner(data: PlannerData): void {
  const payload = {
    app: 'daily-planner',
    version: 1,
    exportedAt: new Date().toISOString(),
    data,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `planner-backup-${dateKey(new Date())}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function isChecklistItem(v: unknown): v is ChecklistItem {
  if (!v || typeof v !== 'object') return false;
  const o = v as Record<string, unknown>;
  return typeof o.id === 'string' && typeof o.text === 'string' && typeof o.done === 'boolean';
}

function isTimetableEntry(v: unknown): v is TimetableEntry {
  if (!v || typeof v !== 'object') return false;
  const o = v as Record<string, unknown>;
  return (
    typeof o.id === 'string' &&
    typeof o.hour === 'number' &&
    o.hour >= 0 &&
    o.hour <= 23 &&
    typeof o.text === 'string'
  );
}

function sanitizeDay(raw: unknown): DayData {
  const day = emptyDay();
  if (!raw || typeof raw !== 'object') return day;
  const o = raw as Record<string, unknown>;
  if (Array.isArray(o.important)) day.important = o.important.filter(isChecklistItem);
  if (Array.isArray(o.todos)) day.todos = o.todos.filter(isChecklistItem);
  if (Array.isArray(o.timetable)) day.timetable = o.timetable.filter(isTimetableEntry);
  if (typeof o.memo === 'string') day.memo = o.memo;
  return day;
}

export function importPlanner(): Promise<PlannerData> {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json,.json';
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) {
        reject(new Error('No file selected'));
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Could not read that file'));
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          const raw = parsed && typeof parsed === 'object' && parsed.data ? parsed.data : parsed;
          if (!raw || typeof raw !== 'object') throw new Error('Not a planner backup file');
          const result: PlannerData = {};
          for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
            if (/^\d{4}-\d{2}-\d{2}$/.test(key)) result[key] = sanitizeDay(value);
          }
          resolve(result);
        } catch (err) {
          reject(err instanceof Error ? err : new Error('Not a planner backup file'));
        }
      };
      reader.readAsText(file);
    };
    input.click();
  });
}
