import { useEffect, useRef, useState } from 'react';
import { Eraser, FileText } from 'lucide-react';
import { useAutosaveMemo } from '@/components/PlannerUI';

type Props = {
  value: string;
  onChange: (value: string) => void;
};

export default function Memo({ value, onChange }: Props) {
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const firstRender = useRef(true);
  const onSave = useRef(onChange);
  onSave.current = onChange;

  useAutosaveMemo(value, (v) => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    onSave.current(v);
    setSavedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
  }, 500);

  useEffect(() => {
    firstRender.current = true;
    setSavedAt(null);
    setConfirmClear(false);
  }, []);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-xs font-semibold text-stone-400">
          <FileText size={14} />
          {savedAt ? `Saved at ${savedAt}` : 'Saves automatically as you type'}
        </span>
        {confirmClear ? (
          <span className="flex items-center gap-2 text-xs font-semibold">
            <span className="text-stone-500">Clear everything?</span>
            <button
              type="button"
              onClick={() => {
                onChange('');
                setConfirmClear(false);
                setSavedAt(null);
              }}
              className="rounded-lg bg-red-600 px-2.5 py-1.5 font-bold text-white active:scale-95"
            >
              Yes, clear
            </button>
            <button
              type="button"
              onClick={() => setConfirmClear(false)}
              className="rounded-lg bg-stone-200 px-2.5 py-1.5 font-bold text-stone-700 active:scale-95"
            >
              Keep
            </button>
          </span>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            disabled={!value.trim()}
            aria-label="Clear memo"
            className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-stone-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
          >
            <Eraser size={15} />
            Clear
          </button>
        )}
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Write your notes, thoughts and reminders here..."
        rows={8}
        aria-label="Memo"
        className="w-full resize-y rounded-xl border border-stone-300 bg-[repeating-linear-gradient(transparent,transparent_31px,#e7e2d4_31px,#e7e2d4_32px)] px-4 py-3 font-hand text-lg leading-8 text-stone-800 placeholder-stone-400 shadow-inner outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20"
      />
    </div>
  );
}
