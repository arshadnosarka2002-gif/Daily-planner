import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  Download,
  ListChecks,
  StickyNote,
  Upload,
} from 'lucide-react';
import DateHeader from '@/components/DateHeader';
import Timetable from '@/components/Timetable';
import Memo from '@/components/Memo';
import { AddRow, ChecklistRow, EmptyNote, SectionCard } from '@/components/PlannerUI';
import {
  dateKey,
  emptyDay,
  exportPlanner,
  importPlanner,
  loadPlanner,
  parseKey,
  savePlanner,
  type ChecklistItem,
  type DayData,
  type PlannerData,
} from '@/lib/planner';

function uid(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

type Banner = { kind: 'success' | 'error'; text: string } | null;

export default function App() {
  const [planner, setPlanner] = useState<PlannerData>(() => loadPlanner());
  const [selected, setSelected] = useState<Date>(() => new Date());
  const [banner, setBanner] = useState<Banner>(null);

  const key = dateKey(selected);
  const day: DayData = planner[key] ?? emptyDay();

  const updateDay = useCallback((mutate: (draft: DayData) => DayData) => {
    setPlanner((prev) => {
      const current = prev[key] ?? emptyDay();
      const next = mutate({ ...current });
      const updated = { ...prev, [key]: next };
      savePlanner(updated);
      return updated;
    });
  }, [key]);

  useEffect(() => {
    if (!banner) return;
    const t = setTimeout(() => setBanner(null), 4000);
    return () => clearTimeout(t);
  }, [banner]);

  const sortItems = (items: ChecklistItem[]): ChecklistItem[] =>
    [...items].sort((a, b) => {
      if (a.done !== b.done) return a.done ? 1 : -1;
      return a.createdAt - b.createdAt;
    });

  const addImportant = (text: string) =>
    updateDay((d) => ({
      ...d,
      important: sortItems([...d.important, { id: uid(), text, done: false, createdAt: Date.now() }]),
    }));

  const addTodo = (text: string) =>
    updateDay((d) => ({
      ...d,
      todos: sortItems([...d.todos, { id: uid(), text, done: false, createdAt: Date.now() }]),
    }));

  const toggleImportant = (id: string) =>
    updateDay((d) => ({
      ...d,
      important: sortItems(
        d.important.map((i) => (i.id === id ? { ...i, done: !i.done } : i))
      ),
    }));

  const toggleTodo = (id: string) =>
    updateDay((d) => ({
      ...d,
      todos: sortItems(d.todos.map((i) => (i.id === id ? { ...i, done: !i.done } : i))),
    }));

  const editImportant = (id: string, text: string) =>
    updateDay((d) => ({
      ...d,
      important: d.important.map((i) => (i.id === id ? { ...i, text } : i)),
    }));

  const editTodo = (id: string, text: string) =>
    updateDay((d) => ({ ...d, todos: d.todos.map((i) => (i.id === id ? { ...i, text } : i)) }));

  const deleteImportant = (id: string) =>
    updateDay((d) => ({ ...d, important: d.important.filter((i) => i.id !== id) }));

  const deleteTodo = (id: string) =>
    updateDay((d) => ({ ...d, todos: d.todos.filter((i) => i.id !== id) }));

  const addTimetableEntry = (hour: number, text: string) =>
    updateDay((d) => ({ ...d, timetable: [...d.timetable, { id: uid(), hour, text, note: '' }] }));

  const editTimetableEntry = (id: string, text: string) =>
    updateDay((d) => ({
      ...d,
      timetable: d.timetable.map((e) => (e.id === id ? { ...e, text } : e)),
    }));

  const deleteTimetableEntry = (id: string) =>
    updateDay((d) => ({ ...d, timetable: d.timetable.filter((e) => e.id !== id) }));

  const setMemo = (value: string) => updateDay((d) => ({ ...d, memo: value }));

  const handleImport = async () => {
    try {
      const imported = await importPlanner();
      setPlanner((prev) => {
        const merged = { ...prev };
        for (const [k, v] of Object.entries(imported)) {
          merged[k] = v;
        }
        savePlanner(merged);
        return merged;
      });
      setBanner({ kind: 'success', text: 'Backup restored.' });
    } catch (err) {
      setBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Restore failed. Please try again.',
      });
    }
  };

  const importantOpen = day.important.filter((i) => !i.done).length;
  const todoOpen = day.todos.filter((i) => !i.done).length;
  const plannedCount = day.timetable.length;

  const dateLabel = useMemo(
    () => parseKey(key).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }),
    [key]
  );

  return (
    <div className="min-h-screen bg-[#f4f1e8] pb-16">
      <header className="sticky top-0 z-30 border-b border-emerald-900/10 bg-emerald-800 px-4 pb-4 pt-[calc(env(safe-area-inset-top)+0.75rem)] shadow-lg">
        <div className="mx-auto max-w-2xl">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 font-heading text-lg font-extrabold text-white">
                D
              </span>
              <h1 className="font-heading text-lg font-extrabold tracking-wide text-white">
                Daily Planner
              </h1>
            </div>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => exportPlanner(planner)}
                aria-label="Download backup of all planner data"
                title="Download backup"
                className="flex h-10 items-center gap-1.5 rounded-xl bg-white/15 px-3 text-sm font-semibold text-white transition active:scale-95 hover:bg-white/25"
              >
                <Download size={17} />
                <span className="hidden sm:inline">Backup</span>
              </button>
              <button
                type="button"
                onClick={handleImport}
                aria-label="Restore planner data from a backup file"
                title="Restore backup"
                className="flex h-10 items-center gap-1.5 rounded-xl bg-white/15 px-3 text-sm font-semibold text-white transition active:scale-95 hover:bg-white/25"
              >
                <Upload size={17} />
                <span className="hidden sm:inline">Restore</span>
              </button>
            </div>
          </div>
          <DateHeader selected={selected} onSelect={setSelected} />
        </div>
      </header>

      {banner && (
        <div
          role="status"
          className={`mx-auto mt-3 flex max-w-2xl items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold shadow ${
            banner.kind === 'success' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'
          }`}
        >
          {banner.kind === 'error' && <AlertTriangle size={16} />}
          {banner.text}
        </div>
      )}

      <main className="mx-auto max-w-2xl space-y-4 px-4 pt-4">
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: 'Important', value: importantOpen },
            { label: 'To-do', value: todoOpen },
            { label: 'Planned', value: plannedCount },
          ].map((s) => (
            <div key={s.label} className="rounded-xl bg-white/80 px-2 py-2 text-center shadow-sm">
              <span className="block font-heading text-xl font-extrabold text-emerald-800">{s.value}</span>
              <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                {s.label}
              </span>
            </div>
          ))}
        </div>

        <SectionCard
          title="IMPORTANT"
          icon={<AlertTriangle size={20} className="text-red-600" />}
          accent="border-red-200 bg-red-50/60"
        >
          <AddRow placeholder="Add an important task or reminder..." onAdd={addImportant} cta="Add" />
          {day.important.length === 0 ? (
            <EmptyNote>Nothing marked important yet. Add reminders above.</EmptyNote>
          ) : (
            <ul className="space-y-2">
              {day.important.map((item) => (
                <ChecklistRow
                  key={item.id}
                  item={item}
                  onToggle={() => toggleImportant(item.id)}
                  onEdit={(text) => editImportant(item.id, text)}
                  onDelete={() => deleteImportant(item.id)}
                />
              ))}
            </ul>
          )}
        </SectionCard>

        <SectionCard
          title="TO-DO LIST"
          icon={<ListChecks size={20} className="text-emerald-700" />}
          accent="border-stone-200 bg-stone-50/70"
        >
          <AddRow placeholder="Add a daily task..." onAdd={addTodo} cta="Add" />
          {day.todos.length === 0 ? (
            <EmptyNote>No tasks for this day yet. Add your first one above.</EmptyNote>
          ) : (
            <ul className="space-y-2">
              {day.todos.map((item) => (
                <ChecklistRow
                  key={item.id}
                  item={item}
                  onToggle={() => toggleTodo(item.id)}
                  onEdit={(text) => editTodo(item.id, text)}
                  onDelete={() => deleteTodo(item.id)}
                />
              ))}
            </ul>
          )}
        </SectionCard>

        <SectionCard
          title="TIMETABLE"
          icon={<CalendarClock size={20} className="text-sky-700" />}
          accent="border-sky-200 bg-sky-50/50"
        >
          <p className="text-xs font-semibold text-stone-400">
            Tap any hour to add an activity, appointment or event.
          </p>
          <Timetable
            entries={day.timetable}
            onAdd={addTimetableEntry}
            onEdit={editTimetableEntry}
            onDelete={deleteTimetableEntry}
          />
        </SectionCard>

        <SectionCard
          title="MEMO"
          icon={<StickyNote size={20} className="text-amber-600" />}
          accent="border-amber-200 bg-amber-50/50"
        >
          <Memo value={day.memo} onChange={setMemo} />
        </SectionCard>

        <p className="pt-2 text-center text-xs text-stone-400">
          {dateLabel} - everything is saved on this device and works offline.
        </p>
      </main>
    </div>
  );
}
