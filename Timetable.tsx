import { useState } from 'react';
import { Check, Pencil, X } from 'lucide-react';
import type { TimetableEntry } from '@/lib/planner';

type Props = {
  entries: TimetableEntry[];
  onAdd: (hour: number, text: string) => void;
  onEdit: (id: string, text: string) => void;
  onDelete: (id: string) => void;
};

function formatHour(hour: number): string {
  const suffix = hour < 12 ? 'AM' : 'PM';
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${h12}:00 ${suffix}`;
}

function HourSlot({
  hour,
  entry,
  nowHour,
  onAdd,
  onEdit,
  onDelete,
}: {
  hour: number;
  entry?: TimetableEntry;
  nowHour: number | null;
  onAdd: (hour: number, text: string) => void;
  onEdit: (id: string, text: string) => void;
  onDelete: (id: string) => void;
}) {
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');

  const isNow = nowHour === hour;

  const startAdd = () => {
    setDraft('');
    setAdding(true);
  };

  const startEdit = () => {
    if (!entry) return;
    setDraft(entry.text);
    setEditing(true);
  };

  const commit = () => {
    const trimmed = draft.trim();
    if (adding && trimmed) onAdd(hour, trimmed);
    if (editing && entry && trimmed) onEdit(entry.id, trimmed);
    setAdding(false);
    setEditing(false);
  };

  const open = adding || editing;

  return (
    <div
      className={`flex items-stretch gap-2 rounded-xl border px-2 py-1.5 transition ${
        isNow ? 'border-amber-400 bg-amber-50' : 'border-stone-200 bg-white'
      }`}
    >
      <div
        className={`flex w-20 shrink-0 flex-col justify-center rounded-lg px-1 text-center ${
          isNow ? 'bg-amber-100' : 'bg-stone-100'
        }`}
      >
        <span className="text-xs font-bold text-stone-700">{formatHour(hour)}</span>
        {isNow && <span className="text-[10px] font-bold uppercase text-amber-600">now</span>}
      </div>

      {open ? (
        <div className="flex min-w-0 flex-1 items-center gap-1.5 py-1">
          <input
            type="text"
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commit();
              if (e.key === 'Escape') {
                setAdding(false);
                setEditing(false);
              }
            }}
            onBlur={commit}
            placeholder="What is planned?"
            aria-label={`Entry for ${formatHour(hour)}`}
            className="min-w-0 flex-1 rounded-lg border border-stone-300 bg-white px-3 py-2 text-base text-stone-800 placeholder-stone-400 outline-none focus:border-emerald-600"
          />
          <button
            type="button"
            onClick={commit}
            aria-label="Save entry"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-700 text-white active:scale-95"
          >
            <Check size={20} strokeWidth={2.5} />
          </button>
          <button
            type="button"
            onClick={() => {
              setAdding(false);
              setEditing(false);
            }}
            aria-label="Cancel"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-stone-400 hover:bg-stone-100 active:scale-95"
          >
            <X size={20} />
          </button>
        </div>
      ) : entry ? (
        <div className="flex min-w-0 flex-1 items-center gap-1">
          <span className="min-w-0 flex-1 break-words py-2.5 text-base text-stone-800">
            {entry.text}
          </span>
          <button
            type="button"
            onClick={startEdit}
            aria-label={`Edit ${entry.text}`}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-stone-400 transition hover:bg-stone-100 hover:text-stone-600 active:scale-90"
          >
            <Pencil size={18} />
          </button>
          <button
            type="button"
            onClick={() => onDelete(entry.id)}
            aria-label={`Delete ${entry.text}`}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-stone-400 transition hover:bg-red-50 hover:text-red-600 active:scale-90"
          >
            <X size={20} />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={startAdd}
          aria-label={`Add entry at ${formatHour(hour)}`}
          className="min-w-0 flex-1 rounded-lg py-2.5 text-left text-sm text-stone-300 transition hover:bg-stone-50 hover:text-stone-400"
        >
          + add
        </button>
      )}
    </div>
  );
}

export default function Timetable({ entries, onAdd, onEdit, onDelete }: Props) {
  const nowHour = new Date().getHours();
  const byHour = new Map(entries.map((e) => [e.hour, e]));
  const hours = Array.from({ length: 24 }, (_, i) => i);

  return (
    <div className="space-y-1">
      {hours.map((hour) => (
        <HourSlot
          key={hour}
          hour={hour}
          entry={byHour.get(hour)}
          nowHour={nowHour}
          onAdd={onAdd}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
