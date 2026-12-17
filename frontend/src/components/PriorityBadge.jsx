export const PRIORITY_STYLE = {
  low: { label: 'Low', chip: 'bg-success-soft text-success', dot: 'bg-success' },
  medium: { label: 'Medium', chip: 'bg-warn-soft text-warn', dot: 'bg-warn' },
  high: { label: 'High', chip: 'bg-danger-soft text-danger', dot: 'bg-danger' },
};

export default function PriorityBadge({ priority }) {
  const s = PRIORITY_STYLE[priority];
  return <span className={`chip ${s.chip}`}><span className={`size-1.5 rounded-full ${s.dot}`} />{s.label}</span>;
}
