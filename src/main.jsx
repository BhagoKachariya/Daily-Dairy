import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { CalendarDays, Clock3, Coffee, Timer, TrendingUp, Trash2, BriefcaseBusiness, ChevronLeft, ChevronRight, Download } from 'lucide-react';
import * as XLSX from 'xlsx';
import './style.css';

const TARGET_DEFAULT = 510 * 60;
const BREAKS_DEFAULT = 45 * 60;
const fmt = n => { n = Math.max(0, n); const h = Math.floor(n / 3600); const m = Math.floor((n % 3600) / 60); const s = Math.floor(n % 60); return `${h}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`; };
const toSec = t => { if (!t) return null; const [h, m, s = '0'] = t.split(':').map(Number); return h * 3600 + m * 60 + s; };
const duration = (a, b) => { if (a == null || b == null) return 0; return (b - a + 86400) % 86400; };
const today = () => new Date().toLocaleDateString('en-CA');
const nowTime = () => { const d = new Date(); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`; };
const prettyDate = d => new Date(`${d}T12:00:00`).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
const hhmm = s => { if (!s) return '-'; const h = Math.floor(s / 3600) % 24; const m = Math.floor((s % 3600) / 60); return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`; };

function App() {
  const [records, setRecords] = useState(() => JSON.parse(localStorage.getItem('office-hours-records') || '[]'));
  const [inTime, setInTime] = useState('09:30:00');
  const [outTime, setOutTime] = useState(nowTime());
  const [note, setNote] = useState('');
  const [month, setMonth] = useState(today().slice(0, 7));
  const [settings, setSettings] = useState(() => {
    const s = JSON.parse(localStorage.getItem('office-hours-settings') || '{}');
    return {
      targetHours: s.targetHours ?? 8,
      targetMinutes: s.targetMinutes ?? 30,
      breakMinutes: s.breakMinutes ?? 45,
    };
  });

  useEffect(() => localStorage.setItem('office-hours-records', JSON.stringify(records)), [records]);
  useEffect(() => localStorage.setItem('office-hours-settings', JSON.stringify(settings)), [settings]);
  useEffect(() => { const t = setInterval(() => setOutTime(nowTime()), 1000); return () => clearInterval(t); }, []);

  const TARGET = (settings.targetHours * 60 + settings.targetMinutes) * 60;
  const BREAKS = settings.breakMinutes * 60;
  const elapsed = duration(toSec(inTime), toSec(outTime));
  const worked = Math.max(0, elapsed - BREAKS);
  const remaining = Math.max(0, TARGET - worked);
  const extra = Math.max(0, worked - TARGET);
  const selected = records.find(r => r.date === today());
  const dayProgress = Math.min(100, Math.round(worked / TARGET * 100));

  const save = () => {
    if (!inTime || !outTime) { alert('Please enter both clock-in and clock-out times.'); return; }
    const net = Math.max(0, duration(toSec(inTime), toSec(outTime)) - BREAKS);
    const item = { date: today(), inTime, outTime, worked: net, elapsed: duration(toSec(inTime), toSec(outTime)), note };
    setRecords(prev => [...prev.filter(r => r.date !== today()), item].sort((a, b) => b.date.localeCompare(a.date)));
    setNote('');
  };

  const exportToExcel = () => {
    if (records.length === 0) {
      alert('No records to export.');
      return;
    }
    const wsData = [
      ['Date', 'Clock In', 'Clock Out', 'Office Duration', 'Break Deduction (min)', 'Net Working Time', 'Note', 'Target Met'],
      ...records.sort((a, b) => a.date.localeCompare(b.date)).map(r => [
        prettyDate(r.date),
        r.inTime,
        r.outTime,
        fmt(r.elapsed),
        settings.breakMinutes,
        fmt(r.worked),
        r.note || '',
        r.worked >= TARGET ? 'Yes' : 'No'
      ])
    ];
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(wsData);
    XLSX.utils.book_append_sheet(wb, ws, 'Office Hours');
    XLSX.writeFile(wb, `office-hours-${month}.xlsx`);
  };

  const latest = records.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  const monthRows = records.filter(r => r.date.startsWith(month)).sort((a, b) => b.date.localeCompare(a.date));
  const monthTotal = monthRows.reduce((s, r) => s + r.worked, 0);
  const avg = monthRows.length ? Math.round(monthTotal / monthRows.length) : 0;
  const daysInMonth = new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0).getDate();
  const monthName = new Date(`${month}-02T12:00:00`).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><BriefcaseBusiness size={20} /></div>
          <div><b>Office Hours</b><small>PERSONAL TIME TRACKER</small></div>
        </div>
        <div className="side-note">
          <div className="note-icon"><Coffee size={17} /></div>
          <b>Breaks are fixed</b>
          <p>30 min lunch + 15 min tea break are automatically deducted from your office duration.</p>
        </div>
        <div className="sidebar-foot">Made for a more balanced workday <span>✦</span></div>
      </aside>
      <main className="main">
        <header className="topbar">
          <div>
            <div className="eyebrow">OFFICE HOURS</div>
            <h1>Daily overview</h1>
          </div>
          <div className="today-chip"><CalendarDays size={16} /> {prettyDate(today())}</div>
        </header>

        <div className="two-col">
          <div className="col-left">
            <section className="hero">
              <div className="hero-col">
                <div className="hero-kicker">NET WORKING TIME</div>
                <strong className="hero-big">{fmt(worked)}</strong>
                <div className="hero-note">After {settings.breakMinutes} min break deduction</div>
              </div>
              <div className="hero-col center">
                <div className="hero-kicker">DAILY WORK TARGET</div>
                <div className="hero-ring" style={{ '--progress': `${dayProgress}%` }}>
                  <div><strong>{dayProgress}%</strong><small>completed</small></div>
                </div>
                <span className="hero-label">{settings.targetHours}h {String(settings.targetMinutes).padStart(2,'0')}m / day</span>
                <p className="hero-sub">Track your hours. Know exactly when your workday is complete.</p>
              </div>
              <div className="hero-col">
                <div className="hero-kicker">TIME REMAINING</div>
                <strong className="hero-big">{remaining === 0 ? `+ ${fmt(extra)} extra` : fmt(remaining)}</strong>
                <div className="hero-note">{remaining === 0 ? 'Daily target completed' : `To complete ${settings.targetHours}h ${String(settings.targetMinutes).padStart(2,'0')}m target`}</div>
              </div>
            </section>
            <section className="stats">
              <div className="stat-card"><div className="stat-top"><span>Break time</span><Coffee size={17} /></div><strong>{settings.breakMinutes} min</strong><small>Auto-deducted from duration</small></div>
              <div className="stat-card stat-card--checkout"><div className="stat-top"><span>Check-out at</span><Clock3 size={17} /></div><strong>{hhmm(toSec(inTime) + TARGET + BREAKS)}</strong><small>To complete target</small></div>
            </section>
            <section className="panel">
              <div className="panel-heading">
                <div><h2>Settings</h2><p>Adjust your daily work target and break time.</p></div>
              </div>
              <div className="form-grid">
                <label><span>Target hours</span><input type="number" min="1" max="24" value={settings.targetHours} onChange={e=>setSettings({...settings,targetHours:Math.max(1,Math.min(24,parseInt(e.target.value)||1))})} /></label>
                <label><span>Target minutes</span><input type="number" min="0" max="59" value={settings.targetMinutes} onChange={e=>setSettings({...settings,targetMinutes:Math.max(0,Math.min(59,parseInt(e.target.value)||0))})} /></label>
                <label><span>Break minutes</span><input type="number" min="0" max="120" value={settings.breakMinutes} onChange={e=>setSettings({...settings,breakMinutes:Math.max(0,Math.min(120,parseInt(e.target.value)||0))})} /></label>
              </div>
              <div className="break-strip">
                <div><span>Daily target</span><strong>{settings.targetHours}h {String(settings.targetMinutes).padStart(2,'0')}m</strong><small>Per workday</small></div>
                <div><span>Break deduction</span><strong>{settings.breakMinutes} min</strong><small>Auto-deducted</small></div>
              </div>
            </section>
            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h2>Log your office hours</h2>
                  <p>Add your clock-in and clock-out time for the day.</p>
                </div>
                <span className="auto-tag">BREAKS AUTO-DEDUCTED</span>
              </div>
              <div className="form-grid">
                <label><span>Date</span><input type="date" value={today()} readOnly /></label>
                <label><span>Clock in time</span><input type="time" value={inTime} onChange={e => setInTime(e.target.value)} step="1" /></label>
                <label><span>Clock out time</span><input type="time" value={outTime} onChange={e => setOutTime(e.target.value)} step="1" /></label>
              </div>
              <div className="form-grid" style={{gridTemplateColumns:'1fr'}}>
                <label><span>Note (optional)</span><textarea value={note} onChange={e => setNote(e.target.value)} placeholder="Add a note for this day..." /></label>
              </div>
              <div className="calculation">
                <div><span>Office duration</span><b>{fmt(elapsed)}</b></div>
                <div><span>Break deduction</span><b>− {settings.breakMinutes} min</b></div>
                <div className="net"><span>Net working time</span><b>{fmt(worked)}</b></div>
                <div className="remaining-line"><span>{remaining === 0 ? 'Daily target achieved' : 'Still needed to reach target'}</span><b>{remaining === 0 ? `+ ${fmt(extra)} extra` : fmt(remaining)}</b></div>
              </div>
              <button className="save-btn" onClick={save}>{selected ? 'Update today' : 'Save today'}</button>
            </section>
          </div>
          <div className="col-right">
            <section className="panel recent">
              <div className="panel-heading">
                <div>
                  <h2>Recent days</h2>
                  <p>Your latest saved attendance records.</p>
                </div>
              </div>
               {latest.length ? (
                <div className="table-wrap">
                  <table>
                    <thead>
                    <tr><th>Date</th><th>Clock in</th><th>Check-out at</th><th>Clock out</th><th>Net hours</th><th>Note</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {latest.map(r => (
                      <tr key={r.date}>
                        <td>{prettyDate(r.date)}</td>
                        <td>{r.inTime}</td>
                        <td><b>{hhmm(toSec(r.inTime) + TARGET + BREAKS)}</b></td>
                        <td>{r.outTime}</td>
                        <td><b>{fmt(r.worked)}</b></td>
                        <td style={{maxWidth:'180px',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}} title={r.note || ''}>{r.note || '-'}</td>
                            <td><span className={`status ${r.worked >= TARGET ? 'done' : 'short'}`}>{r.worked >= TARGET ? 'Completed' : 'Short by ' + fmt(TARGET - r.worked)}</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                </div>
              ) : (
                <div className="empty">No records yet. Save your first workday above.</div>
              )}
            </section>
            <section className="panel report">
              <div className="report-head">
                <div>
                  <div className="eyebrow">MONTHLY SUMMARY</div>
                  <h2>{monthName}</h2>
                  <p>Review your attendance and working hours day by day.</p>
                </div>
                <div className="month-picker">
                  <button onClick={() => { const d = new Date(`${month}-02T12:00:00`); d.setMonth(d.getMonth() - 1); setMonth(d.toISOString().slice(0, 7)); }}><ChevronLeft /></button>
                  <input type="month" value={month} onChange={e => setMonth(e.target.value)} />
                  <button onClick={() => { const d = new Date(`${month}-02T12:00:00`); d.setMonth(d.getMonth() + 1); setMonth(d.toISOString().slice(0, 7)); }}><ChevronRight /></button>
                  <button className="export-btn" onClick={exportToExcel} title="Export to Excel"><Download size={16} /></button>
                </div>
              </div>
              <section className="stats">
                <div className="stat-card"><div className="stat-top"><span>Days recorded</span><CalendarDays size={17} /></div><strong>{monthRows.length}</strong><small>Attendance entries</small></div>
                <div className="stat-card"><div className="stat-top"><span>Total net hours</span><Clock3 size={17} /></div><strong>{fmt(monthTotal)}</strong><small>Across recorded days</small></div>
                <div className="stat-card"><div className="stat-top"><span>Daily average</span><TrendingUp size={17} /></div><strong>{fmt(avg)}</strong><small>Target: {settings.targetHours}h {String(settings.targetMinutes).padStart(2,'0')}m per day</small></div>
              </section>
              <section className="stats">
                <div className="stat-card"><div className="stat-top"><span>Days in month</span><CalendarDays size={17} /></div><strong>{daysInMonth}</strong><small>Total calendar days</small></div>
                <div className="stat-card"><div className="stat-top"><span>Completion rate</span><TrendingUp size={17} /></div><strong>{monthRows.length === 0 ? '0%' : Math.round((monthRows.length / daysInMonth) * 100)}%</strong><small>Of ${daysInMonth} days</small></div>
              </section>
            </section>
          </div>
        </div>

        <footer className="footer">
          Your records are saved locally in this browser. <span>Office Hours Tracker · v1.0</span>
        </footer>
      </main>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
