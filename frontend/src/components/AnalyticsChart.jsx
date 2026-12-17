import { formatShort, weekdayShort } from '../utils/date';

const niceMax = (n) => Math.max(4, Math.ceil(n / 2) * 2);

/** Grouped bars: tasks created vs completed for each of the last 7 days. */
export function WeeklyBarChart({ data }) {
  const W = 560, H = 230, pad = { l: 32, r: 8, t: 12, b: 34 };
  const max = niceMax(Math.max(0, ...data.flatMap((d) => [d.created, d.completed])));
  const iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
  const slot = iw / data.length, bw = Math.min(18, slot / 3);
  const y = (v) => pad.t + ih - (v / max) * ih;
  const ticks = [0, max / 2, max];

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Tasks created and completed per day over the last 7 days. ${data.map((d) => `${formatShort(d.date)}: ${d.created} created, ${d.completed} completed`).join('; ')}`}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke="var(--line)" strokeDasharray={t ? '3 4' : undefined} />
            <text x={pad.l - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="var(--ink-3)">{t}</text>
          </g>
        ))}
        {data.map((d, i) => {
          const cx = pad.l + slot * i + slot / 2;
          return (
            <g key={d.date}>
              <title>{`${formatShort(d.date)}: ${d.created} created, ${d.completed} completed`}</title>
              <rect x={cx - bw - 1.5} y={y(d.created)} width={bw} height={ih + pad.t - y(d.created)} rx="3" fill="var(--primary)" opacity="0.85" />
              <rect x={cx + 1.5} y={y(d.completed)} width={bw} height={ih + pad.t - y(d.completed)} rx="3" fill="var(--success)" />
              <text x={cx} y={H - 12} textAnchor="middle" fontSize="11" fill="var(--ink-2)">{weekdayShort(d.date)}</text>
            </g>
          );
        })}
      </svg>
      <Legend items={[['var(--primary)', 'Created'], ['var(--success)', 'Completed']]} />
    </div>
  );
}

/** Donut: priority distribution. */
export function PriorityDonut({ counts }) {
  const items = [['High', counts.high, 'var(--danger)'], ['Medium', counts.medium, 'var(--warn)'], ['Low', counts.low, 'var(--success)']];
  const total = items.reduce((s, i) => s + i[1], 0);
  const R = 52, C = 2 * Math.PI * R;
  let offset = 0;

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:justify-center">
      <svg viewBox="0 0 140 140" className="size-40 shrink-0 -rotate-90" role="img" aria-label={`Priority distribution: ${items.map(([l, v]) => `${l} ${v}`).join(', ')}`}>
        <circle cx="70" cy="70" r={R} fill="none" stroke="var(--surface-2)" strokeWidth="18" />
        {total > 0 && items.map(([label, v, color]) => {
          const len = (v / total) * C;
          const el = v > 0 && <circle key={label} cx="70" cy="70" r={R} fill="none" stroke={color} strokeWidth="18" strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-offset}><title>{`${label}: ${v}`}</title></circle>;
          offset += len;
          return el;
        })}
        <g className="rotate-90 origin-center">
          <text x="70" y="68" textAnchor="middle" fontSize="24" fontWeight="700" fill="var(--ink)">{total}</text>
          <text x="70" y="86" textAnchor="middle" fontSize="10" fill="var(--ink-3)">tasks</text>
        </g>
      </svg>
      <ul className="space-y-2 text-sm">
        {items.map(([label, v, color]) => (
          <li key={label} className="flex items-center gap-2.5">
            <span className="size-3 rounded-full" style={{ background: color }} />
            <span className="w-16 text-ink-2">{label}</span>
            <span className="font-semibold text-ink">{v}</span>
            <span className="text-ink-3">({total ? Math.round((v / total) * 100) : 0}%)</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Line: completed tasks per week for the last 4 weeks. */
export function TrendLine({ data }) {
  const W = 560, H = 200, pad = { l: 32, r: 16, t: 16, b: 34 };
  const max = niceMax(Math.max(0, ...data.map((d) => d.completed)));
  const iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
  const x = (i) => pad.l + (data.length === 1 ? iw / 2 : (iw / (data.length - 1)) * i);
  const y = (v) => pad.t + ih - (v / max) * ih;
  const path = data.map((d, i) => `${i ? 'L' : 'M'}${x(i)},${y(d.completed)}`).join(' ');

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Weekly completion trend. ${data.map((d) => `Week of ${formatShort(d.weekStart)}: ${d.completed}`).join('; ')}`}>
      {[0, max / 2, max].map((t) => (
        <g key={t}>
          <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke="var(--line)" strokeDasharray={t ? '3 4' : undefined} />
          <text x={pad.l - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="var(--ink-3)">{t}</text>
        </g>
      ))}
      <path d={path} fill="none" stroke="var(--primary)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      {data.map((d, i) => (
        <g key={d.weekStart}>
          <circle cx={x(i)} cy={y(d.completed)} r="4.5" fill="var(--surface)" stroke="var(--primary)" strokeWidth="2.5"><title>{`Week of ${formatShort(d.weekStart)}: ${d.completed} completed`}</title></circle>
          <text x={x(i)} y={H - 12} textAnchor="middle" fontSize="11" fill="var(--ink-2)">{formatShort(d.weekStart)}</text>
        </g>
      ))}
    </svg>
  );
}

function Legend({ items }) {
  return (
    <div className="mt-2 flex justify-center gap-5 text-xs text-ink-2">
      {items.map(([c, l]) => <span key={l} className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm" style={{ background: c }} />{l}</span>)}
    </div>
  );
}
