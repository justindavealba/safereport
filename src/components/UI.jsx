import { IcoPin, IcoCalendar, IcoCaret } from './Icons.jsx';

// ── Type badge ───────────────────────────────────────────────
const TYPE_CLASS = {
  Verbal:       'b-verbal',
  Physical:     'b-physical',
  Cyberbullying:'b-cyber',
  Social:       'b-social',
  Other:        'b-other',
};
export function TypeBadge({ type }) {
  return <span className={`badge ${TYPE_CLASS[type] || 'b-other'}`}>{type}</span>;
}

// ── Status badge ─────────────────────────────────────────────
const STATUS_CLASS = {
  'Pending':     'b-pending',
  'In Progress': 'b-progress',
  'Resolved':    'b-resolved',
};
export function StatusBadge({ status }) {
  return <span className={`badge ${STATUS_CLASS[status] || 'b-pending'}`}>{status}</span>;
}

// ── Empty state ──────────────────────────────────────────────
export function EmptyState({ title, sub }) {
  return (
    <div className="empty">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
        <polyline points="14 2 14 8 20 8"/>
      </svg>
      <h3>{title}</h3>
      <p>{sub}</p>
    </div>
  );
}

// ── Bar chart ────────────────────────────────────────────────
export function BarChart({ rows }) {
  const max = Math.max(...rows.map(r => r.count), 1);
  return (
    <div>
      {rows.map((r, i) => (
        <div key={i} className="bar-row">
          <div className="bar-label">{r.label}</div>
          <div className="bar-track">
            <div className="bar-fill" style={{ width: `${(r.count / max) * 100}%`, background: r.color }} />
          </div>
          <div className="bar-count">{r.count}</div>
        </div>
      ))}
    </div>
  );
}

// ── Report card ──────────────────────────────────────────────
export function ReportCard({ report, onClick }) {
  return (
    <div className="rcard" onClick={() => onClick(report.id)}>
      <div className="rcard-head">
        <div>
          <div className="rcard-id">{report.id}</div>
          <div className="flex gap-6 flex-wrap" style={{ marginTop: 4 }}>
            <TypeBadge type={report.type} />
            <StatusBadge status={report.status} />
          </div>
        </div>
        <IcoCaret />
      </div>
      <div className="rcard-desc">{report.description}</div>
      <div className="rcard-meta">
        <span><IcoPin />{report.location}</span>
        <span><IcoCalendar />{report.date}</span>
      </div>
    </div>
  );
}

// ── Toast ────────────────────────────────────────────────────
export function Toast({ msg, show }) {
  return <div className={`toast${show ? ' show' : ''}`}>{msg}</div>;
}
