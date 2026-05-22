import { useState, useRef } from 'react';
import { reportDB, notifDB, awarenessDB, fmtDate } from '../data/db.js';
import { Modal }                                    from '../components/Modal.jsx';
import { TypeBadge, StatusBadge, ReportCard, EmptyState, BarChart } from '../components/UI.jsx';
import { IcoShield, IcoPlus, IcoSend, IcoInfo, IcoX, IcoImage } from '../components/Icons.jsx';

// ── Report detail modal (student view — read only) ────────────
export function StudentReportModal({ reportId, onClose }) {
  const r = reportDB.getById(reportId);
  if (!r) return null;
  return (
    <Modal onClose={onClose}>
      <div className="modal-hdr">
        <div>
          <div className="modal-title">Report {r.id}</div>
          <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 2 }}>
            Submitted {fmtDate(r.submittedAt)}
          </div>
        </div>
        <button className="modal-close" onClick={onClose}><IcoX /></button>
      </div>

      <div className="flex gap-6 flex-wrap mb-12">
        <TypeBadge type={r.type} />
        <StatusBadge status={r.status} />
      </div>

      <div className="grid-2" style={{ gap: 12, marginBottom: 14 }}>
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
          <img src={r.photo} alt="Evidence" style={{ width: '100%', borderRadius: 8, border: '1px solid var(--border)', maxHeight: 220, objectFit: 'cover' }} />
        </div>
      )}

      {r.remarks && (
        <div className="alert alert-success">
          <IcoInfo />
          <span><strong>Admin note:</strong> {r.remarks}</span>
        </div>
      )}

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
            <div className="tl-item">
              <div className="tl-dot tl-dot-pending" />
              <div>
                <div className="tl-title">Report submitted</div>
                <div className="tl-sub">{fmtDate(r.submittedAt)}</div>
              </div>
            </div>
          </div>
        </>
      )}
    </Modal>
  );
}

// ── Dashboard ────────────────────────────────────────────────
export function StudentDashboard({ user, onNavigate }) {
  const [modalId, setModalId] = useState(null);
  const myReports  = reportDB.getAll().filter(r => r.studentId === user.id);
  const pending    = myReports.filter(r => r.status === 'Pending').length;
  const inProgress = myReports.filter(r => r.status === 'In Progress').length;
  const resolved   = myReports.filter(r => r.status === 'Resolved').length;
  const awareness  = awarenessDB.getAll();

  return (
    <>
      <div className="alert alert-success">
        <IcoShield />
        <span>
          Your reports are <strong>strictly confidential</strong>.
          Only the Prefect of Discipline can view your submissions.
        </span>
      </div>

      <div className="stat-grid">
        <div className="stat-card"><div className="stat-label">Total</div><div className="stat-value">{myReports.length}</div><div className="stat-sub">Reports filed</div></div>
        <div className="stat-card"><div className="stat-label">Pending</div><div className="stat-value" style={{ color: 'var(--amber)' }}>{pending}</div><div className="stat-sub">Awaiting action</div></div>
        <div className="stat-card"><div className="stat-label">Active</div><div className="stat-value" style={{ color: '#10b981' }}>{inProgress}</div><div className="stat-sub">In progress</div></div>
        <div className="stat-card"><div className="stat-label">Resolved</div><div className="stat-value" style={{ color: 'var(--green)' }}>{resolved}</div><div className="stat-sub">Completed</div></div>
      </div>

      <div className="grid-2">
        <div>
          <div className="sec-hdr"><div className="sec-title">Recent Reports</div></div>
          {myReports.length === 0
            ? <div className="card"><EmptyState title="No reports yet" sub="Submit your first report below." /></div>
            : myReports.slice(0, 3).map(r => <ReportCard key={r.id} report={r} onClick={setModalId} />)
          }
          <button className="btn btn-secondary btn-full mt-8" onClick={() => onNavigate('submit')}>
            <IcoPlus /> File a New Report
          </button>
        </div>

        <div>
          <div className="sec-hdr"><div className="sec-title">Quick Resources</div></div>
          {awareness.slice(0, 4).map(a => (
            <div
              key={a.id}
              style={{ display: 'flex', gap: 12, padding: '11px 0', borderBottom: '1px solid var(--border)', cursor: 'pointer' }}
              onClick={() => onNavigate('awareness')}
            >
              <div style={{ fontSize: 20, lineHeight: 1, flexShrink: 0, marginTop: 1 }}>{a.emoji}</div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 2 }}>{a.title}</div>
                <div style={{ fontSize: 12, color: 'var(--text3)', lineHeight: 1.4 }}>{a.desc.slice(0, 60)}…</div>
              </div>
            </div>
          ))}
          <button className="btn btn-secondary btn-full mt-8" onClick={() => onNavigate('awareness')}>
            View all resources
          </button>
        </div>
      </div>

      {modalId && <StudentReportModal reportId={modalId} onClose={() => setModalId(null)} />}
    </>
  );
}

// ── Submit Report ────────────────────────────────────────────
export function SubmitReportPage({ user, onSuccess, toast }) {
  const [form, setForm] = useState({
    type: '', date: new Date().toISOString().slice(0, 10),
    location: '', persons: '', description: '',
  });
  const [photo, setPhoto] = useState(null);
  const [error, setError] = useState('');
  const fileRef = useRef();

  const setField = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast('Photo must be under 5 MB'); return; }
    const reader = new FileReader();
    reader.onload = ev => setPhoto(ev.target.result);
    reader.readAsDataURL(file);
  };

  const removePhoto = () => {
    setPhoto(null);
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleSubmit = () => {
    if (!form.type || !form.date || !form.location.trim() || !form.description.trim()) {
      setError('Please fill in all required fields.'); return;
    }
    const id = reportDB.nextId();
    reportDB.add({
      id,
      studentId:   user.id,
      studentName: user.name,
      grade:       user.grade ? user.grade.split(' — ')[0] : '',
      type:        form.type,
      location:    form.location.trim(),
      description: form.description.trim(),
      persons:     form.persons.trim(),
      date:        form.date,
      status:      'Pending',
      photo,
      remarks:     '',
      history:     [],
      submittedAt: new Date().toISOString(),
    });
    notifDB.add({ id: 'n' + Date.now(), userId: user.id,  message: `Your report ${id} has been submitted and is pending review.`, time: 'Just now', timestamp: Date.now(), read: false });
    notifDB.add({ id: 'na'+ Date.now(), userId: 'a1',     message: `New report ${id} submitted by ${user.name}.`,                time: 'Just now', timestamp: Date.now(), read: false });
    toast('✅ Report submitted successfully');
    setTimeout(() => onSuccess(), 700);
  };

  return (
    <div style={{ maxWidth: 580, margin: '0 auto' }}>
      <div className="alert alert-warning">
        <IcoShield />
        <span>Your report is <strong>confidential</strong>. Only the Prefect of Discipline will see this.</span>
      </div>

      <div className="card">
        <div className="sec-title mb-16">New Incident Report</div>

        {error && (
          <div className="alert alert-danger">
            <IcoInfo /><span>{error}</span>
          </div>
        )}

        <div className="f-row">
          <div className="field">
            <label className="f-label">Incident Type <span style={{ color: 'var(--red)' }}>*</span></label>
            <select className="f-input" value={form.type} onChange={e => { setField('type', e.target.value); setError(''); }}>
              <option value="">Select type…</option>
              {['Verbal', 'Physical', 'Cyberbullying', 'Social', 'Other'].map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div className="field">
            <label className="f-label">Date of Incident <span style={{ color: 'var(--red)' }}>*</span></label>
            <input className="f-input" type="date" max={new Date().toISOString().slice(0, 10)} value={form.date} onChange={e => setField('date', e.target.value)} />
          </div>
        </div>

        <div className="field">
          <label className="f-label">Location <span style={{ color: 'var(--red)' }}>*</span></label>
          <input className="f-input" type="text" placeholder="e.g., Classroom 10-A, Cafeteria, Corridor, Online…" value={form.location} onChange={e => { setField('location', e.target.value); setError(''); }} />
        </div>

        <div className="field">
          <label className="f-label">Persons Involved <span style={{ color: 'var(--text3)' }}>(optional)</span></label>
          <input className="f-input" type="text" placeholder="Names of students involved" value={form.persons} onChange={e => setField('persons', e.target.value)} />
          <div className="f-hint">This helps us investigate more effectively.</div>
        </div>

        <div className="field">
          <label className="f-label">Description <span style={{ color: 'var(--red)' }}>*</span></label>
          <textarea className="f-input" placeholder="Describe what happened in as much detail as possible. Include what was said or done, when it started, and how it affected you…" value={form.description} onChange={e => { setField('description', e.target.value); setError(''); }} />
          <div className="f-hint">The more detail you provide, the better we can help.</div>
        </div>

        <div className="field">
          <label className="f-label">Photo Evidence <span style={{ color: 'var(--text3)' }}>(optional)</span></label>
          {photo ? (
            <div className="upload-preview">
              <img src={photo} alt="Preview" />
              <button className="upload-remove" onClick={removePhoto}><IcoX /></button>
            </div>
          ) : (
            <div className="upload-zone" onClick={() => fileRef.current?.click()}>
              <IcoImage />
              <p>Tap to upload a photo</p>
              <span>JPG, PNG — max 5 MB</span>
            </div>
          )}
          <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handlePhoto} />
        </div>

        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
          <button className="btn btn-ghost" onClick={() => onSuccess(true)}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit}>
            <IcoSend /> Submit Report
          </button>
        </div>
      </div>
    </div>
  );
}

// ── My Reports ────────────────────────────────────────────────
export function MyReportsPage({ user }) {
  const [modalId, setModalId] = useState(null);
  const myReports = reportDB.getAll().filter(r => r.studentId === user.id);

  return (
    <>
      <div className="sec-hdr">
        <div>
          <div className="sec-title">My Reports</div>
          <div className="sec-sub">{myReports.length} submission{myReports.length !== 1 ? 's' : ''}</div>
        </div>
      </div>

      {myReports.length === 0
        ? <div className="card"><EmptyState title="No reports yet" sub="Submit your first report to get started." /></div>
        : myReports.map(r => <ReportCard key={r.id} report={r} onClick={setModalId} />)
      }

      {modalId && <StudentReportModal reportId={modalId} onClose={() => setModalId(null)} />}
    </>
  );
}

// ── Awareness Hub ─────────────────────────────────────────────
export function AwarenessPage() {
  const [selectedId, setSelectedId] = useState(null);
  const items    = awarenessDB.getAll();
  const selected = selectedId ? items.find(a => a.id === selectedId) : null;

  return (
    <>
      <div className="sec-hdr">
        <div>
          <div className="sec-title">Awareness Hub</div>
          <div className="sec-sub">Anti-bullying resources and guides</div>
        </div>
      </div>

      <div className="alert alert-success">
        <IcoShield />
        <span><strong>Did you know?</strong> Reporting bullying is an act of courage that helps protect your entire school community.</span>
      </div>

      <div className="aw-grid">
        {items.map(a => (
          <div key={a.id} className="aw-card" onClick={() => setSelectedId(a.id)}>
            <div className="aw-thumb" style={{ background: a.bg }}>{a.emoji}</div>
            <div className="aw-body">
              <div className="aw-type">{a.type}</div>
              <div className="aw-title">{a.title}</div>
              <div className="aw-desc">{a.desc}</div>
            </div>
          </div>
        ))}
      </div>

      {selected && (
        <Modal onClose={() => setSelectedId(null)}>
          <div className="modal-hdr">
            <div className="modal-title">{selected.title}</div>
            <button className="modal-close" onClick={() => setSelectedId(null)}><IcoX /></button>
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
