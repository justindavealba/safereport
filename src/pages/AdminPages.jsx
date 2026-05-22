import { useState } from 'react';
import { reportDB, notifDB, userDB, awarenessDB, getInitials, fmtDate } from '../data/db.js';
import { Modal }       from '../components/Modal.jsx';
import { TypeBadge, StatusBadge, EmptyState, BarChart } from '../components/UI.jsx';
import { IcoX, IcoInfo, IcoShield, IcoPlus, IcoDown } from '../components/Icons.jsx';

// ── Admin report modal (editable) ────────────────────────────
export function AdminReportModal({ reportId, onClose, onSave }) {
  const r = reportDB.getById(reportId);
  const [status,  setStatus]  = useState(r?.status  || 'Pending');
  const [remarks, setRemarks] = useState(r?.remarks || '');
  if (!r) return null;

  const save = () => {
    const history = [...(r.history || [])];
    if (status !== r.status) {
      history.push({
        from: r.status, to: status,
        by: 'Mr. Dela Cruz',
        date: new Date().toISOString().slice(0, 10),
        note: remarks || 'Status updated.',
      });
      notifDB.add({
        id: 'n' + Date.now(), userId: r.studentId,
        message: `Your report ${reportId} status has been updated to "${status}".`,
        time: 'Just now', timestamp: Date.now(), read: false,
      });
    }
    reportDB.update(reportId, { status, remarks, history });
    onSave();
  };

  return (
    <Modal onClose={onClose}>
      <div className="modal-hdr">
        <div>
          <div className="modal-title">Manage {r.id}</div>
          <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 2 }}>{r.studentName} · {r.grade}</div>
        </div>
        <button className="modal-close" onClick={onClose}><IcoX /></button>
      </div>

      <div className="flex gap-6 flex-wrap mb-12">
        <TypeBadge type={r.type} /><StatusBadge status={r.status} />
      </div>

      <div className="grid-2" style={{ gap: 10, marginBottom: 14 }}>
        <div><div className="f-label">Date</div><div style={{ fontSize: 13 }}>{r.date}</div></div>
        <div><div className="f-label">Location</div><div style={{ fontSize: 13 }}>{r.location}</div></div>
      </div>

      <div style={{ marginBottom: 14 }}>
        <div className="f-label">Description</div>
        <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.7, background: 'var(--bg)', borderRadius: 8, padding: '10px 12px' }}>
          {r.description}
        </div>
      </div>

      {r.photo && (
        <div style={{ marginBottom: 14 }}>
          <div className="f-label">Evidence Photo</div>
          <img src={r.photo} alt="Evidence" style={{ width: '100%', borderRadius: 8, border: '1px solid var(--border)', maxHeight: 200, objectFit: 'cover' }} />
        </div>
      )}

      <hr className="divider" />

      <div className="field">
        <label className="f-label">Update Status</label>
        <select className="f-input" value={status} onChange={e => setStatus(e.target.value)}>
          {['Pending', 'In Progress', 'Resolved'].map(s => <option key={s}>{s}</option>)}
        </select>
      </div>

      <div className="field">
        <label className="f-label">Remarks / Actions Taken</label>
        <textarea className="f-input" placeholder="Describe the action taken or current status…" value={remarks} onChange={e => setRemarks(e.target.value)} />
      </div>

      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
        <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" onClick={save}>Save Changes</button>
      </div>

      {r.history?.length > 0 && (
        <>
          <hr className="divider" />
          <div className="f-label mb-12">Status History</div>
          <div className="timeline">
            {r.history.map((h, i) => (
              <div key={i} className="tl-item">
                <div className="tl-dot tl-dot-done" />
                <div>
                  <div className="tl-title">{h.from} → {h.to}</div>
                  <div className="tl-sub">{h.note} · {h.date}</div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </Modal>
  );
}

// ── Overview ──────────────────────────────────────────────────
export function AdminOverview({ onNavigate, toast }) {
  const [modalId, setModalId] = useState(null);
  const [tick,    setTick]    = useState(0);
  const reports    = reportDB.getAll();
  const total      = reports.length;
  const pending    = reports.filter(r => r.status === 'Pending').length;
  const inProgress = reports.filter(r => r.status === 'In Progress').length;
  const resolved   = reports.filter(r => r.status === 'Resolved').length;

  const typeRows = [
    { label: 'Verbal',       count: reports.filter(r => r.type === 'Verbal').length,       color: '#059669' },
    { label: 'Physical',     count: reports.filter(r => r.type === 'Physical').length,     color: '#10b981' },
    { label: 'Cyberbullying',count: reports.filter(r => r.type === 'Cyberbullying').length,color: '#34d399' },
    { label: 'Social',       count: reports.filter(r => r.type === 'Social').length,       color: '#6ee7b7' },
    { label: 'Other',        count: reports.filter(r => r.type === 'Other').length,        color: '#a7f3d0' },
  ];

  return (
    <>
      <div className="stat-grid">
        <div className="stat-card"><div className="stat-label">Total</div><div className="stat-value">{total}</div></div>
        <div className="stat-card"><div className="stat-label">Pending</div><div className="stat-value" style={{ color: 'var(--amber)' }}>{pending}</div><div className="stat-sub">Needs action</div></div>
        <div className="stat-card"><div className="stat-label">In Progress</div><div className="stat-value" style={{ color: '#10b981' }}>{inProgress}</div></div>
        <div className="stat-card"><div className="stat-label">Resolved</div><div className="stat-value" style={{ color: 'var(--green)' }}>{resolved}</div></div>
      </div>

      <div className="grid-2">
        <div>
          <div className="sec-hdr">
            <div className="sec-title">Recent Reports</div>
            <button className="btn btn-ghost btn-sm" onClick={() => onNavigate('reports')}>View all</button>
          </div>
          {reports.slice(0, 4).map(r => (
            <div key={r.id} className="rcard" onClick={() => setModalId(r.id)}>
              <div className="rcard-head">
                <div>
                  <div className="rcard-id">{r.id} · {r.studentName}</div>
                  <div className="flex gap-6 flex-wrap" style={{ marginTop: 4 }}>
                    <TypeBadge type={r.type} /><StatusBadge status={r.status} />
                  </div>
                </div>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 15, height: 15, color: 'var(--text3)', flexShrink: 0, marginTop: 4 }}><polyline points="9 18 15 12 9 6"/></svg>
              </div>
              <div className="rcard-desc">{r.description}</div>
              <div className="rcard-meta"><span>{r.location}</span><span>{r.date}</span></div>
            </div>
          ))}
        </div>

        <div>
          <div className="sec-hdr"><div className="sec-title">By Incident Type</div></div>
          <div className="card"><BarChart rows={typeRows} /></div>
          <div className="card mt-12">
            <div className="sec-title mb-12">Status Split</div>
            <div style={{ display: 'flex', gap: 20 }}>
              {[['Pending', pending, 'var(--amber)'], ['In Progress', inProgress, '#10b981'], ['Resolved', resolved, 'var(--green)']].map(([l, v, c]) => (
                <div key={l}>
                  <div style={{ fontSize: 22, fontWeight: 700, color: c }}>{v}</div>
                  <div style={{ fontSize: 11, color: 'var(--text3)' }}>{l}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {modalId && (
        <AdminReportModal
          reportId={modalId}
          onClose={() => setModalId(null)}
          onSave={() => { setModalId(null); setTick(t => t + 1); toast('✅ Report updated'); }}
        />
      )}
    </>
  );
}

// ── All Reports ───────────────────────────────────────────────
export function AllReportsPage({ toast }) {
  const [filter,  setFilter]  = useState('all');
  const [modalId, setModalId] = useState(null);
  const [tick,    setTick]    = useState(0);
  const all      = reportDB.getAll();
  const filtered = filter === 'all' ? all : all.filter(r => r.status === filter);

  const exportCSV = () => {
    const rows = [
      ['ID', 'Student', 'Grade', 'Type', 'Location', 'Date', 'Status', 'Remarks'],
      ...all.map(r => [r.id, r.studentName, r.grade, r.type, r.location, r.date, r.status, r.remarks]),
    ];
    const csv  = rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const link = document.createElement('a');
    link.href     = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    link.download = `safereport-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    toast('📄 CSV exported');
  };

  return (
    <>
      <div className="sec-hdr">
        <div>
          <div className="sec-title">All Reports</div>
          <div className="sec-sub">{filtered.length} report{filtered.length !== 1 ? 's' : ''}</div>
        </div>
        <button className="btn btn-primary btn-sm" onClick={exportCSV}>
          <IcoDown /> Export CSV
        </button>
      </div>

      <div className="pill-row">
        {['all', 'Pending', 'In Progress', 'Resolved'].map(f => (
          <button key={f} className={`fpill${filter === f ? ' active' : ''}`} onClick={() => setFilter(f)}>
            {f === 'all' ? 'All' : f}
          </button>
        ))}
      </div>

      {filtered.length === 0
        ? <div className="card"><EmptyState title="No reports found" sub="Try changing the filter above." /></div>
        : (
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div className="tbl-wrap">
              <table>
                <thead>
                  <tr><th>ID</th><th>Student</th><th>Type</th><th>Date</th><th>Status</th><th></th></tr>
                </thead>
                <tbody>
                  {filtered.map(r => (
                    <tr key={r.id} onClick={() => setModalId(r.id)}>
                      <td style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--text3)' }}>{r.id}</td>
                      <td>
                        <div style={{ fontWeight: 600, fontSize: 13 }}>{r.studentName}</div>
                        <div style={{ fontSize: 11, color: 'var(--text3)' }}>{r.grade}</div>
                      </td>
                      <td><TypeBadge type={r.type} /></td>
                      <td style={{ fontSize: 12, color: 'var(--text3)' }}>{r.date}</td>
                      <td><StatusBadge status={r.status} /></td>
                      <td onClick={e => e.stopPropagation()}>
                        <button className="btn btn-ghost btn-sm" onClick={() => setModalId(r.id)}>Manage</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      }

      {modalId && (
        <AdminReportModal
          reportId={modalId}
          onClose={() => setModalId(null)}
          onSave={() => { setModalId(null); setTick(t => t + 1); toast('✅ Report updated'); }}
        />
      )}
    </>
  );
}

// ── Students ──────────────────────────────────────────────────
export function StudentsPage({ toast }) {
  const students = userDB.getStudents();
  const reports  = reportDB.getAll();

  const sendNotification = (student) => {
    const msg = window.prompt(`Send notification to ${student.name}:`, '');
    if (!msg) return;
    notifDB.add({
      id: 'n' + Date.now(), userId: student.id,
      message: msg, time: 'Just now', timestamp: Date.now(), read: false,
    });
    toast(`📩 Notification sent to ${student.name}`);
  };

  return (
    <>
      <div className="sec-hdr">
        <div>
          <div className="sec-title">Student Accounts</div>
          <div className="sec-sub">{students.length} registered</div>
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="tbl-wrap">
          <table>
            <thead>
              <tr><th>Student</th><th>Grade &amp; Section</th><th>Reports</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {students.map(s => {
                const count = reports.filter(r => r.studentId === s.id).length;
                return (
                  <tr key={s.id} style={{ cursor: 'default' }}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 30, height: 30, borderRadius: '50%', background: '#dcfce7', border: '1.5px solid #86efac', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: '#166534', flexShrink: 0 }}>
                          {getInitials(s.name)}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 13 }}>{s.name}</div>
                          <div style={{ fontSize: 11, color: 'var(--text3)' }}>{s.email}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ fontSize: 13, color: 'var(--text2)' }}>{s.grade || '—'}</td>
                    <td>
                      <span style={{ fontWeight: count > 0 ? 600 : 400, color: count > 0 ? 'var(--text)' : 'var(--text3)', fontSize: 13 }}>
                        {count}
                      </span>
                    </td>
                    <td><span className="badge b-resolved">Active</span></td>
                    <td>
                      <button className="btn btn-ghost btn-sm" onClick={() => sendNotification(s)}>Notify</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

// ── Admin Awareness ───────────────────────────────────────────
export function AdminAwarenessPage({ toast }) {
  const [previewId, setPreviewId] = useState(null);
  const items    = awarenessDB.getAll();
  const selected = previewId ? items.find(a => a.id === previewId) : null;

  return (
    <>
      <div className="sec-hdr">
        <div>
          <div className="sec-title">Awareness Content</div>
          <div className="sec-sub">{items.length} resources published</div>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => toast('📎 Upload form ready for live deployment')}>
          <IcoPlus /> Add
        </button>
      </div>

      <div className="alert alert-info">
        <IcoInfo />
        <span>These resources are visible to all students on their Awareness Hub page.</span>
      </div>

      <div className="aw-grid">
        {items.map(a => (
          <div key={a.id} className="aw-card">
            <div className="aw-thumb" style={{ background: a.bg }}>{a.emoji}</div>
            <div className="aw-body">
              <div className="aw-type">{a.type}</div>
              <div className="aw-title">{a.title}</div>
              <div className="aw-desc">{a.desc}</div>
              <div style={{ marginTop: 10, display: 'flex', gap: 6 }}>
                <button className="btn btn-ghost btn-sm" style={{ flex: 1 }} onClick={() => setPreviewId(a.id)}>Preview</button>
                <button className="btn btn-ghost btn-sm" style={{ flex: 1 }} onClick={() => toast('✏️ Edit available in live deployment')}>Edit</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {selected && (
        <Modal onClose={() => setPreviewId(null)}>
          <div className="modal-hdr">
            <div className="modal-title">{selected.title}</div>
            <button className="modal-close" onClick={() => setPreviewId(null)}><IcoX /></button>
          </div>
          <div style={{ fontSize: 48, textAlign: 'center', padding: 20, background: selected.bg, borderRadius: 12, marginBottom: 16 }}>
            {selected.emoji}
          </div>
          <span className="badge b-resolved" style={{ marginBottom: 14 }}>{selected.type}</span>
          <p style={{ fontSize: 14, color: 'var(--text2)', lineHeight: 1.8 }}>{selected.content}</p>
        </Modal>
      )}
    </>
  );
}

// ── Analytics ─────────────────────────────────────────────────
export function AnalyticsPage() {
  const reports  = reportDB.getAll();
  const students = userDB.getStudents();
  const total    = reports.length;
  const resolved = reports.filter(r => r.status === 'Resolved').length;
  const rate     = total ? Math.round((resolved / total) * 100) : 0;

  const months   = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const mCounts  = months.map((_, i) =>
    reports.filter(r => r.date?.startsWith('2025-' + String(i + 1).padStart(2, '0'))).length
  );
  const mMax = Math.max(...mCounts, 1);

  const typeRows = [
    { label: 'Verbal',       count: reports.filter(r => r.type === 'Verbal').length,       color: '#059669' },
    { label: 'Physical',     count: reports.filter(r => r.type === 'Physical').length,     color: '#10b981' },
    { label: 'Cyberbullying',count: reports.filter(r => r.type === 'Cyberbullying').length,color: '#34d399' },
    { label: 'Social',       count: reports.filter(r => r.type === 'Social').length,       color: '#6ee7b7' },
    { label: 'Other',        count: reports.filter(r => r.type === 'Other').length,        color: '#a7f3d0' },
  ];
  const locRows = [
    { label: 'Classroom', count: reports.filter(r => r.location?.toLowerCase().includes('classroom')).length, color: '#059669' },
    { label: 'Cafeteria', count: reports.filter(r => r.location?.toLowerCase().includes('cafeteria')).length, color: '#10b981' },
    { label: 'Corridor',  count: reports.filter(r => r.location?.toLowerCase().includes('corridor')).length,  color: '#34d399' },
    { label: 'Gymnasium', count: reports.filter(r => r.location?.toLowerCase().includes('gymnasium')).length, color: '#10b981' },
    { label: 'Online',    count: reports.filter(r => r.location?.toLowerCase().includes('online')).length,    color: '#6ee7b7' },
  ];

  return (
    <>
      <div className="sec-hdr"><div className="sec-title">Analytics</div></div>

      <div className="stat-grid">
        <div className="stat-card"><div className="stat-label">Total</div><div className="stat-value">{total}</div></div>
        <div className="stat-card"><div className="stat-label">Resolved</div><div className="stat-value" style={{ color: 'var(--green)' }}>{rate}%</div><div className="stat-sub">Resolution rate</div></div>
        <div className="stat-card"><div className="stat-label">Students</div><div className="stat-value">{students.length}</div><div className="stat-sub">Registered</div></div>
        <div className="stat-card"><div className="stat-label">Pending</div><div className="stat-value" style={{ color: 'var(--amber)' }}>{reports.filter(r => r.status === 'Pending').length}</div></div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="sec-title mb-16">By Incident Type</div>
          <BarChart rows={typeRows} />
        </div>
        <div className="card">
          <div className="sec-title mb-16">By Location</div>
          <BarChart rows={locRows} />
        </div>
      </div>

      <div className="card mt-16">
        <div className="sec-title mb-16">Monthly Trend — 2025</div>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, height: 80 }}>
          {mCounts.map((c, i) => (
            <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
              <div style={{ width: '100%', borderRadius: '4px 4px 0 0', background: i === 4 ? '#10b981' : 'var(--border2)', height: `${Math.max((c / mMax) * 100, 5)}%`, minHeight: 4 }} />
              <div style={{ fontSize: 9, color: 'var(--text3)' }}>{months[i]}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="card mt-16">
        <div className="sec-title mb-12">Status Breakdown</div>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          {['Pending', 'In Progress', 'Resolved'].map(s => {
            const cnt = reports.filter(r => r.status === s).length;
            const pct = total ? Math.round((cnt / total) * 100) : 0;
            return (
              <div key={s} style={{ flex: 1, minWidth: 100, background: 'var(--bg)', borderRadius: 10, padding: 14 }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.4px', marginBottom: 6 }}>{s}</div>
                <div style={{ fontSize: 24, fontWeight: 700 }}>{cnt}</div>
                <div style={{ fontSize: 11, color: 'var(--text3)' }}>{pct}% of total</div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
