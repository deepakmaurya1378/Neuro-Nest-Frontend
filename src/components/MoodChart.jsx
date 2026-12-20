/* eslint-disable react/prop-types */
import { emotionMeta } from '../utils/emotions';
import { formatDateTime } from '../utils/format';

const MAX_BARS = 12;

// Intensity (1-10) of the latest journal entries, oldest on the left.
export default function MoodChart({ entries }) {
  const recent = [...entries].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp)).slice(-MAX_BARS);
  const day = (e) => new Date(e.timestamp).toLocaleDateString([], { day: 'numeric', month: 'short' });

  return (
    <figure>
      <figcaption className="text-sm text-stone-500">
        Intensity of your last {recent.length === 1 ? 'entry' : `${recent.length} entries`}, from 1 to 10
      </figcaption>
      <div className="mt-5 flex gap-3" aria-hidden="true">
        <div className="relative h-44 xl:h-80 w-5 text-xs text-stone-500">
          {[10, 5, 0].map((tick) => (
            <span key={tick} className="absolute right-0 translate-y-1/2" style={{ bottom: `${tick * 10}%` }}>{tick}</span>
          ))}
        </div>
        <div className="min-w-0 flex-1">
          <div className="relative h-44 xl:h-80">
            {[10, 5, 0].map((tick) => (
              <span key={tick} className={`absolute inset-x-0 h-px ${tick ? 'bg-stone-100' : 'bg-stone-300'}`} style={{ bottom: `${tick * 10}%` }} />
            ))}
            <div className="absolute inset-0 flex">
              {recent.map((e, i) => (
                <div key={e._id} className="group relative flex h-full flex-1 items-end justify-center">
                  <div className="w-3/5 max-w-[24px] rounded-t bg-brand-500 transition-colors group-hover:bg-brand-800" style={{ height: `${e.intensity * 10}%` }} />
                  <div
                    className={`pointer-events-none absolute z-10 hidden whitespace-nowrap rounded-lg bg-stone-900 px-3 py-2 text-left text-xs text-stone-200 shadow-lift group-hover:block ${
                      i < recent.length / 2 ? 'left-0' : 'right-0'
                    }`}
                    style={{ bottom: `calc(${Math.min(e.intensity, 7) * 10}% + 8px)` }}
                  >
                    <span className="block text-sm font-semibold text-white">{e.emotion}, {e.intensity}/10</span>
                    {formatDateTime(e.timestamp)}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-2 flex">
            {recent.map((e) => (
              <span key={e._id} className="flex-1 text-center text-base sm:text-lg">{emotionMeta(e.emotion).emoji}</span>
            ))}
          </div>
          <div className="mt-1 flex justify-between text-xs text-stone-500">
            <span>{day(recent[0])}</span>
            {recent.length > 1 && <span>{day(recent[recent.length - 1])}</span>}
          </div>
        </div>
      </div>
      <div className="sr-only">
      <table>
        <caption>Recent journal entries</caption>
        <thead><tr><th>When</th><th>Emotion</th><th>Intensity out of 10</th></tr></thead>
        <tbody>
          {recent.map((e) => (
            <tr key={e._id}><td>{formatDateTime(e.timestamp)}</td><td>{e.emotion}</td><td>{e.intensity}</td></tr>
          ))}
        </tbody>
      </table>
      </div>
    </figure>
  );
}
