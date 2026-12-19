import { useEffect, useRef, useState } from 'react';
import { Check, Pencil, Plus, X } from 'lucide-react';

type AddRowProps = {
  placeholder: string;
  onAdd: (text: string) => void;
  cta?: string;
};

export function AddRow({ placeholder, onAdd, cta = 'Add' }: AddRowProps) {
  const [text, setText] = useState('');

  const submit = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    onAdd(trimmed);
    setText('');
  };

  return (
    <form
      className="flex gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="min-w-0 flex-1 rounded-xl border border-stone-300 bg-white px-4 py-3 text-base text-stone-800 placeholder-stone-400 shadow-inner outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20"
      />
      <button
        type="submit"
        aria-label={cta}
        className="flex min-h-12 items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-3 font-semibold text-white shadow transition active:scale-95 hover:bg-emerald-800"
      >
        <Plus size={20} strokeWidth={2.5} />
        <span className="hidden sm:inline">{cta}</span>
      </button>
    </form>
  );
}

type ChecklistRowProps = {
  item: { id: string; text: string; done: boolean };
  onToggle: () => void;
  onEdit: (text: string) => void;
  onDelete: () => void;
};

export function ChecklistRow({ item, onToggle, onEdit, onDelete }: ChecklistRowProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(item.text);

  const commit = () => {
    const trimmed = draft.trim();
    if (trimmed) onEdit(trimmed);
    else setDraft(item.text);
    setEditing(false);
  };

  if (editing) {
    return (
      <li className="flex items-center gap-2 rounded-xl border-2 border-emerald-600 bg-white px-3 py-2">
        <input
          type="text"
          autoFocus
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commit();
            if (e.key === 'Escape') {
              setDraft(item.text);
              setEditing(false);
            }
          }}
          onBlur={commit}
          aria-label="Edit item"
          className="min-w-0 flex-1 bg-transparent py-1.5 text-base text-stone-800 outline-none"
        />
        <button
          type="button"
          onClick={commit}
          aria-label="Save changes"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-700 text-white active:scale-95"
        >
          <Check size={20} strokeWidth={2.5} />
        </button>
      </li>
    );
  }

  return (
    <li
      className={`group flex items-center gap-2 rounded-xl border px-3 py-2 transition ${
        item.done ? 'border-emerald-200 bg-emerald-50/70' : 'border-stone-200 bg-white'
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        role="checkbox"
        aria-checked={item.done}
        aria-label={item.done ? `Mark ${item.text} as not done` : `Mark ${item.text} as done`}
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-2 transition active:scale-90 ${
          item.done
            ? 'border-emerald-600 bg-emerald-600 text-white'
            : 'border-stone-300 bg-white text-transparent hover:border-emerald-500'
        }`}
      >
        <Check size={20} strokeWidth={3} />
      </button>
      <span
        className={`min-w-0 flex-1 break-words text-base ${
          item.done ? 'text-stone-400 line-through' : 'text-stone-800'
        }`}
      >
        {item.text}
      </span>
      <button
        type="button"
        onClick={() => {
          setDraft(item.text);
          setEditing(true);
        }}
        aria-label={`Edit ${item.text}`}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-stone-400 transition hover:bg-stone-100 hover:text-stone-600 active:scale-90"
      >
        <Pencil size={18} />
      </button>
      <button
        type="button"
        onClick={onDelete}
        aria-label={`Delete ${item.text}`}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-stone-400 transition hover:bg-red-50 hover:text-red-600 active:scale-90"
      >
        <X size={20} />
      </button>
    </li>
  );
}

export function SectionCard({
  title,
  icon,
  accent,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  accent: string;
  children: React.ReactNode;
}) {
  return (
    <section className={`overflow-hidden rounded-2xl border shadow-sm ${accent}`}>
      <h2 className="flex items-center gap-2.5 px-4 py-3 font-heading text-lg font-bold tracking-wide">
        {icon}
        {title}
      </h2>
      <div className="space-y-3 px-4 pb-4">{children}</div>
    </section>
  );
}

export function EmptyNote({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-xl border border-dashed border-stone-300 bg-white/60 px-4 py-3 text-center text-sm text-stone-400">
      {children}
    </p>
  );
}

export function useAutosaveMemo(value: string, onSave: (v: string) => void, delay = 400) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef(value);
  latest.current = value;

  useEffect(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => onSave(latest.current), delay);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [value, onSave, delay]);
}
