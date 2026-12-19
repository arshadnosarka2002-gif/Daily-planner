import { useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { dateKey, parseKey } from '@/lib/planner';

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function isSameDay(a: Date, b: Date): boolean {
  return dateKey(a) === dateKey(b);
}

type Props = {
  selected: Date;
  onSelect: (date: Date) => void;
};

export default function DateHeader({ selected, onSelect }: Props) {
  const [open, setOpen] = useState(false);
  const [viewMonth, setViewMonth] = useState(() => new Date(selected.getFullYear(), selected.getMonth(), 1));

  const today = new Date();
  const shift = (days: number) => {
    const d = new Date(selected);
    d.setDate(d.getDate() + days);
    onSelect(d);
  };

  const openCalendar = () => {
    setViewMonth(new Date(selected.getFullYear(), selected.getMonth(), 1));
    setOpen((v) => !v);
  };

  const monthStart = new Date(viewMonth.getFullYear(), viewMonth.getMonth(), 1);
  const lead = (monthStart.getDay() + 6) % 7; // Monday-first offset
  const daysInMonth = new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array.from({ length: lead }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const weekdayLong = selected.toLocaleDateString('en-GB', { weekday: 'long' });

  return (
    <div className="relative">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => shift(-1)}
          aria-label="Previous day"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/90 text-stone-600 shadow transition active:scale-90 hover:bg-white"
        >
          <ChevronLeft size={26} />
        </button>

        <button
          type="button"
          onClick={openCalendar}
          aria-expanded={open}
          className="flex min-w-0 flex-1 flex-col items-center rounded-xl bg-white/90 px-3 py-2.5 shadow transition active:scale-[0.98] hover:bg-white"
        >
          <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-emerald-700">
            <CalendarDays size={14} />
            {weekdayLong}
            {isSameDay(selected, today) ? ' - today' : ''}
          </span>
          <span className="font-heading text-xl font-extrabold leading-tight text-stone-800">
            {selected.getDate()} {MONTHS[selected.getMonth()]} {selected.getFullYear()}
          </span>
        </button>

        <button
          type="button"
          onClick={() => shift(1)}
          aria-label="Next day"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/90 text-stone-600 shadow transition active:scale-90 hover:bg-white"
        >
          <ChevronRight size={26} />
        </button>
      </div>

      {!isSameDay(selected, today) && (
        <button
          type="button"
          onClick={() => onSelect(new Date())}
          className="mx-auto mt-2 block rounded-full bg-emerald-700 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-white shadow transition active:scale-95 hover:bg-emerald-800"
        >
          Jump to today
        </button>
      )}

      {open && (
        <div className="absolute left-1/2 top-full z-20 mt-2 w-[min(21rem,calc(100vw-2rem))] -translate-x-1/2 rounded-2xl border border-stone-200 bg-white p-4 shadow-xl">
          <div className="mb-2 flex items-center justify-between">
            <button
              type="button"
              aria-label="Previous month"
              onClick={() => setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth() - 1, 1))}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-stone-500 hover:bg-stone-100 active:scale-90"
            >
              <ChevronLeft size={20} />
            </button>
            <span className="font-heading text-base font-bold text-stone-800">
              {MONTHS[viewMonth.getMonth()]} {viewMonth.getFullYear()}
            </span>
            <button
              type="button"
              aria-label="Next month"
              onClick={() => setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1))}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-stone-500 hover:bg-stone-100 active:scale-90"
            >
              <ChevronRight size={20} />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center">
            {WEEKDAYS.map((d, i) => (
              <span key={i} className="pb-1 text-xs font-bold text-stone-400">
                {d}
              </span>
            ))}
            {cells.map((day, i) => {
              if (day === null) return <span key={i} />;
              const cellDate = new Date(viewMonth.getFullYear(), viewMonth.getMonth(), day);
              const selectedDay = isSameDay(cellDate, selected);
              const isToday = isSameDay(cellDate, today);
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    onSelect(cellDate);
                    setOpen(false);
                  }}
                  className={`flex h-10 w-10 items-center justify-center justify-self-center rounded-xl text-sm font-semibold transition active:scale-90 ${
                    selectedDay
                      ? 'bg-emerald-700 text-white shadow'
                      : isToday
                        ? 'bg-emerald-50 font-bold text-emerald-700 ring-1 ring-emerald-300'
                        : 'text-stone-600 hover:bg-stone-100'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
