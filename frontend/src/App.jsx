import React, { useCallback, useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle, Truck, Send, Home, LogOut, Plus, RefreshCw, CheckCircle2,
  MapPin, Users, Clock, X, Search, Trash2, Sun, Moon, Activity, Inbox, AlertCircle, Info, Download
} from 'lucide-react'
import { AuthAPI, UsersAPI, IncidentAPI, ResourceAPI, DispatchAPI, unwrap, apiErrorMessage } from './api'

const DISASTER_TYPES = ['FLOOD', 'EARTHQUAKE', 'FIRE', 'CYCLONE', 'LANDSLIDE', 'INDUSTRIAL_HAZARD']
const SEVERITY_LEVELS = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW']
const INCIDENT_STATUSES = ['REPORTED', 'IN_PROGRESS', 'CONTAINED', 'RESOLVED']
const ZONES = ['Sector Alpha', 'Coastal Zone-3', 'Downtown North', 'Metro Sector-7']
const RESOURCE_TYPES = ['AMBULANCE', 'RESCUE_BOAT', 'HEAVY_DRONE', 'MEDICAL_TEAM', 'FIREFIGHTER_SQUAD', 'HELICOPTER']
const RESOURCE_STATUSES = ['AVAILABLE', 'ALLOCATED', 'MAINTENANCE']
const SIGNUP_ROLES = ['OFFICIAL', 'DISPATCHER', 'RESPONDER']
const MANAGER_ROLES = ['ADMIN', 'OFFICIAL', 'DISPATCHER']
const DELETE_ROLES = ['ADMIN', 'OFFICIAL']
const DONE_MISSION = 'MISSION_COMPLETED'
const DEMO_USERS = ['commander', 'dispatcher1', 'responder1', 'admin']

const SEV_COLOR = { CRITICAL: 'var(--danger)', HIGH: 'var(--warning)', MEDIUM: 'var(--info)', LOW: 'var(--success)' }
const RES_COLOR = { AVAILABLE: 'var(--success)', ALLOCATED: 'var(--warning)', MAINTENANCE: 'var(--text-dim)' }

const labelize = (s) => (s || '').toString().replace(/_/g, ' ')

// The services send LocalDateTime strings in UTC without a zone marker; treat them as UTC.
const parseServerTime = (iso) => new Date(/(Z|[+-]\d{2}:?\d{2})$/.test(iso) ? iso : `${iso}Z`)

const timeAgo = (iso) => {
  if (!iso) return '—'
  const diff = Math.max(0, Date.now() - parseServerTime(iso).getTime())
  if (Number.isNaN(diff)) return '—'
  const m = Math.floor(diff / 60000)
  if (m < 1) return 'just now'
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  return `${Math.floor(h / 24)}d ago`
}

const sevClass = (l) => ({ CRITICAL: 'badge-critical', HIGH: 'badge-high', MEDIUM: 'badge-medium', LOW: 'badge-low' }[l] || 'badge-neutral')
const incStatusClass = (s) => ({ REPORTED: 'badge-neutral', IN_PROGRESS: 'badge-warning', CONTAINED: 'badge-info', RESOLVED: 'badge-success' }[s] || 'badge-neutral')
const resStatusClass = (s) => ({ AVAILABLE: 'badge-success', ALLOCATED: 'badge-warning', MAINTENANCE: 'badge-neutral' }[s] || 'badge-neutral')
const missionStatusClass = (s) => ({ DISPATCHED: 'badge-warning', EN_ROUTE: 'badge-warning', ON_SITE: 'badge-info', MISSION_COMPLETED: 'badge-success' }[s] || 'badge-neutral')
const missionStatus = (m) => m.status || m.missionStatus
const isActive = (m) => missionStatus(m) !== DONE_MISSION

/* ---------------- Shared UI ---------------- */

function Toasts({ toasts }) {
  const Icon = { success: CheckCircle2, error: AlertCircle, info: Info }
  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.map((t) => {
        const I = Icon[t.type] || Info
        return <div key={t.id} className={`toast toast-${t.type}`}><I size={17} /> <span>{t.msg}</span></div>
      })}
    </div>
  )
}

function useToasts() {
  const [toasts, setToasts] = useState([])
  const notify = useCallback((msg, type = 'info') => {
    const id = Date.now() + Math.random()
    setToasts((t) => [...t.slice(-2), { id, msg, type }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3800)
  }, [])
  return [toasts, notify]
}

function Modal({ title, onClose, children, small }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className={`modal ${small ? 'sm' : ''}`} role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><X size={16} /></button>
        </div>
        {children}
      </div>
    </div>
  )
}

function ConfirmDialog({ title, message, confirmLabel = 'Delete', busy, onConfirm, onClose }) {
  return (
    <Modal title={title} onClose={onClose} small>
      <p className="confirm-body">{message}</p>
      <div className="confirm-actions">
        <button className="btn btn-secondary" onClick={onClose} disabled={busy}>Cancel</button>
        <button className="btn btn-danger" onClick={onConfirm} disabled={busy}>
          {busy ? <span className="spinner" /> : <Trash2 size={15} />} {confirmLabel}
        </button>
      </div>
    </Modal>
  )
}

function Empty({ icon: Icon = Inbox, title, hint }) {
  return (
    <div className="empty-state">
      <span className="empty-icon"><Icon size={28} /></span>
      <b>{title}</b>
      {hint}
    </div>
  )
}

function Skeletons({ n = 3 }) {
  return <div className="item-list">{Array.from({ length: n }, (_, i) => <div className="skeleton" key={i} />)}</div>
}

function StatCard({ label, value, icon: Icon, tone }) {
  return (
    <div className="stat">
      <div className={`stat-icon tone-${tone}`}><Icon size={19} /></div>
      <div>
        <div className="label">{label}</div>
        <div className="value">{value}</div>
      </div>
    </div>
  )
}

function Breakdown({ title, rows, colors }) {
  const total = rows.reduce((a, [, n]) => a + n, 0)
  return (
    <div className="card">
      <h2 className="card-title">{title}</h2>
      <div className="stack-bar" role="img" aria-label={title}>
        {total > 0 && rows.map(([k, n]) => n > 0 && <span key={k} style={{ width: `${(n / total) * 100}%`, background: colors[k] }} />)}
      </div>
      <div className="legend">
        {rows.map(([k, n]) => <span key={k}><i style={{ background: colors[k] }} />{labelize(k)} <b>{n}</b></span>)}
      </div>
    </div>
  )
}

/* ---------------- Auth ---------------- */

function LoginScreen({ onSuccess, notify, theme, onTheme }) {
  const [mode, setMode] = useState('signin')
  const [busy, setBusy] = useState(false)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [role, setRole] = useState('RESPONDER')
  const [department, setDepartment] = useState('')
  const [badgeNumber, setBadgeNumber] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      if (mode === 'signup') {
        await AuthAPI.register({ username, password, fullName, role, department, badgeNumber })
        notify('Account created. You can sign in now.', 'success')
        setMode('signin')
        setPassword('')
      } else {
        const res = await AuthAPI.login(username, password)
        const payload = unwrap(res) || {}
        const token = payload.jwt || payload.token || payload.accessToken
        if (!token) throw new Error('Login succeeded but no token was returned.')
        const u = payload.user || {}
        onSuccess(token, { username: u.username || username, fullName: u.fullName || u.username || username, role: u.role || 'RESPONDER' })
      }
    } catch (err) {
      notify(apiErrorMessage(err), 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="auth-logo">
          <h1>Aegis Mesh</h1>
          <p>Emergency Incident Response &amp; Rescue Resource Allocation System</p>
        </div>

        <div className="auth-toggle">
          <button type="button" className={mode === 'signin' ? 'active' : ''} onClick={() => setMode('signin')}>Sign In</button>
          <button type="button" className={mode === 'signup' ? 'active' : ''} onClick={() => setMode('signup')}>Register</button>
        </div>

        <form onSubmit={submit}>
          <div className="field">
            <label htmlFor="u">Username</label>
            <input id="u" className="control" required autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="e.g. commander" />
          </div>
          <div className="field">
            <label htmlFor="p">Password</label>
            <input id="p" className="control" type="password" required autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
          </div>

          {mode === 'signup' && (
            <>
              <div className="field">
                <label>Full Name</label>
                <input className="control" required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="e.g. Sarah Connor" />
              </div>
              <div className="field-row">
                <div className="field">
                  <label>Role</label>
                  <select className="control" value={role} onChange={(e) => setRole(e.target.value)}>
                    {SIGNUP_ROLES.map((r) => <option key={r} value={r}>{labelize(r)}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label>Badge No.</label>
                  <input className="control" value={badgeNumber} onChange={(e) => setBadgeNumber(e.target.value)} placeholder="Optional" />
                </div>
              </div>
              <div className="field">
                <label>Department</label>
                <input className="control" value={department} onChange={(e) => setDepartment(e.target.value)} placeholder="Optional" />
              </div>
            </>
          )}

          <button className="btn btn-primary btn-block" disabled={busy} type="submit">
            {busy && <span className="spinner" />}
            {mode === 'signin' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        {mode === 'signin' && (
          <div className="demo-box">
            Demo accounts (password: <b>aegis123</b>)
            <div className="roles">
              {DEMO_USERS.map((u) => <button key={u} type="button" onClick={() => { setUsername(u); setPassword('aegis123') }}>{u}</button>)}
            </div>
          </div>
        )}
        <div style={{ textAlign: 'center', marginTop: 14 }}>
          <button className="icon-btn" onClick={onTheme} aria-label="Toggle theme" style={{ display: 'inline-flex' }}>
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
          </button>
        </div>
      </div>
    </div>
  )
}

/* ---------------- Forms ---------------- */

function useSubmit(action, notify, okMsg, onDone) {
  const [busy, setBusy] = useState(false)
  const run = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      await action()
      notify(okMsg, 'success')
      onDone()
    } catch (err) {
      notify(apiErrorMessage(err), 'error')
    } finally {
      setBusy(false)
    }
  }
  return [busy, run]
}

function IncidentForm({ onClose, onSaved, notify }) {
  const [form, setForm] = useState({ title: '', disasterType: 'FLOOD', severityLevel: 'HIGH', zoneLocation: ZONES[0], casualtyEstimate: 0, description: '' })
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  const [busy, submit] = useSubmit(() => IncidentAPI.create(form), notify, 'Incident reported.', onSaved)

  return (
    <Modal title="Report Incident" onClose={onClose}>
      <form onSubmit={submit}>
        <div className="field">
          <label>Title</label>
          <input className="control" required value={form.title} onChange={set('title')} placeholder="e.g. Flash flood — coastal embankment" />
        </div>
        <div className="field-row">
          <div className="field">
            <label>Disaster type</label>
            <select className="control" value={form.disasterType} onChange={set('disasterType')}>
              {DISASTER_TYPES.map((t) => <option key={t} value={t}>{labelize(t)}</option>)}
            </select>
          </div>
          <div className="field">
            <label>Severity</label>
            <select className="control" value={form.severityLevel} onChange={set('severityLevel')}>
              {SEVERITY_LEVELS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>
        <div className="field-row">
          <div className="field">
            <label>Zone</label>
            <select className="control" value={form.zoneLocation} onChange={set('zoneLocation')}>
              {ZONES.map((z) => <option key={z} value={z}>{z}</option>)}
            </select>
          </div>
          <div className="field">
            <label>Casualty estimate</label>
            <input className="control" type="number" min="0" inputMode="numeric" value={form.casualtyEstimate} onChange={(e) => setForm({ ...form, casualtyEstimate: parseInt(e.target.value) || 0 })} />
          </div>
        </div>
        <div className="field">
          <label>Description</label>
          <textarea className="control" required value={form.description} onChange={set('description')} placeholder="What is happening, who is affected, what is needed" />
        </div>
        <button className="btn btn-primary btn-block" disabled={busy} type="submit">
          {busy ? <span className="spinner" /> : <Plus size={15} />} Report incident
        </button>
      </form>
    </Modal>
  )
}

function ResourceForm({ onClose, onSaved, notify }) {
  const [form, setForm] = useState({ resourceName: '', resourceType: 'AMBULANCE', deploymentZone: ZONES[0], status: 'AVAILABLE', capacity: 1, contactSquad: '' })
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  const [busy, submit] = useSubmit(() => ResourceAPI.create(form), notify, 'Resource registered.', onSaved)

  return (
    <Modal title="Register Resource" onClose={onClose}>
      <form onSubmit={submit}>
        <div className="field">
          <label>Resource name</label>
          <input className="control" required value={form.resourceName} onChange={set('resourceName')} placeholder="e.g. Medevac Ambulance Fleet-2" />
        </div>
        <div className="field-row">
          <div className="field">
            <label>Type</label>
            <select className="control" value={form.resourceType} onChange={set('resourceType')}>
              {RESOURCE_TYPES.map((t) => <option key={t} value={t}>{labelize(t)}</option>)}
            </select>
          </div>
          <div className="field">
            <label>Capacity</label>
            <input className="control" type="number" min="1" inputMode="numeric" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: parseInt(e.target.value) || 1 })} />
          </div>
        </div>
        <div className="field">
          <label>Deployment zone</label>
          <select className="control" value={form.deploymentZone} onChange={set('deploymentZone')}>
            {ZONES.map((z) => <option key={z} value={z}>{z}</option>)}
          </select>
        </div>
        <div className="field">
          <label>Contact / squad</label>
          <input className="control" required value={form.contactSquad} onChange={set('contactSquad')} placeholder="e.g. Paramedic Team 1 (VHF-09)" />
        </div>
        <button className="btn btn-primary btn-block" disabled={busy} type="submit">
          {busy ? <span className="spinner" /> : <Plus size={15} />} Register resource
        </button>
      </form>
    </Modal>
  )
}

function DispatchForm({ incidents, resources, onClose, onSaved, notify }) {
  const openIncidents = incidents.filter((i) => i.status !== 'RESOLVED')
  const available = resources.filter((r) => r.status === 'AVAILABLE')
  const [form, setForm] = useState({ incidentId: openIncidents[0]?.id || '', resourceId: available[0]?.id || '', responderTeamId: '', remarks: '' })
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  const [busy, submit] = useSubmit(
    () => DispatchAPI.create({ ...form, incidentId: Number(form.incidentId), resourceId: Number(form.resourceId) }),
    notify, 'Dispatch mission created.', onSaved
  )

  return (
    <Modal title="New Dispatch" onClose={onClose}>
      {openIncidents.length === 0 || available.length === 0 ? (
        <Empty icon={Inbox} title="Nothing to dispatch"
          hint={`${openIncidents.length === 0 ? 'There are no open incidents. ' : ''}${available.length === 0 ? 'No resources are available.' : ''}`} />
      ) : (
        <form onSubmit={submit}>
          <div className="field">
            <label>Incident</label>
            <select className="control" value={form.incidentId} onChange={set('incidentId')}>
              {openIncidents.map((i) => <option key={i.id} value={i.id}>{i.title} ({i.zoneLocation})</option>)}
            </select>
          </div>
          <div className="field">
            <label>Resource</label>
            <select className="control" value={form.resourceId} onChange={set('resourceId')}>
              {available.map((r) => <option key={r.id} value={r.id}>{r.resourceName} ({labelize(r.resourceType)})</option>)}
            </select>
          </div>
          <div className="field">
            <label>Responder team ID</label>
            <input className="control" required value={form.responderTeamId} onChange={set('responderTeamId')} placeholder="e.g. RESCUE-SQUAD-1" />
          </div>
          <div className="field">
            <label>Remarks</label>
            <textarea className="control" value={form.remarks} onChange={set('remarks')} placeholder="Optional dispatch notes" />
          </div>
          <button className="btn btn-primary btn-block" disabled={busy} type="submit">
            {busy ? <span className="spinner" /> : <Send size={15} />} Dispatch
          </button>
        </form>
      )}
    </Modal>
  )
}

/* ---------------- Pages ---------------- */

function DashboardPage({ incidents, resources, missions, goto, loading }) {
  const open = incidents.filter((i) => i.status !== 'RESOLVED')
  const critical = open.filter((i) => i.severityLevel === 'CRITICAL').length
  const available = resources.filter((r) => r.status === 'AVAILABLE').length
  const active = missions.filter(isActive)
  const recent = [...open].sort((a, b) => new Date(b.reportedAt) - new Date(a.reportedAt)).slice(0, 5)
  const sevRows = SEVERITY_LEVELS.map((s) => [s, open.filter((i) => i.severityLevel === s).length])
  const resRows = RESOURCE_STATUSES.map((s) => [s, resources.filter((r) => r.status === s).length])

  return (
    <>
      <div className="page-head"><div><h1>Overview</h1><p>Live status of incidents, resources and missions</p></div></div>
      <div className="grid cols-4" style={{ marginBottom: 12 }}>
        <StatCard label="Open incidents" value={open.length} icon={AlertTriangle} tone="accent" />
        <StatCard label="Critical now" value={critical} icon={Activity} tone="danger" />
        <StatCard label="Resources ready" value={available} icon={Truck} tone="success" />
        <StatCard label="Active missions" value={active.length} icon={Send} tone="warning" />
      </div>

      <div className="grid pair" style={{ marginBottom: 12 }}>
        <Breakdown title="Open incidents by severity" rows={sevRows} colors={SEV_COLOR} />
        <Breakdown title="Resource readiness" rows={resRows} colors={RES_COLOR} />
      </div>

      <div className="grid split">
        <div className="card">
          <h2 className="card-title">Latest open incidents <button className="link" onClick={() => goto('incidents')}>View all</button></h2>
          {loading ? <Skeletons n={2} /> : recent.length === 0 ? <Empty title="All clear" hint="No open incidents right now." /> : (
            <div className="item-list">
              {recent.map((i) => (
                <div className="item compact" key={i.id} data-sev={i.severityLevel}>
                  <div className="item-top">
                    <div className="item-title">{i.title}</div>
                    <span className={`badge ${sevClass(i.severityLevel)}`}>{i.severityLevel}</span>
                  </div>
                  <div className="item-meta">
                    <span><MapPin size={12} /> {i.zoneLocation}</span>
                    <span><Clock size={12} /> {timeAgo(i.reportedAt)}</span>
                    <span className={`badge ${incStatusClass(i.status)}`}>{labelize(i.status)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="card">
          <h2 className="card-title">Active missions <button className="link" onClick={() => goto('missions')}>View all</button></h2>
          {loading ? <Skeletons n={1} /> : active.length === 0 ? <Empty icon={Send} title="No active missions" /> : (
            <div className="item-list">
              {active.slice(0, 4).map((m) => (
                <div className="item compact" key={m.id} data-tone="warning">
                  <div className="item-title">{m.incidentTitle || `Incident #${m.incidentId}`}</div>
                  <div className="item-meta">
                    <span><Truck size={12} /> {m.resourceName || `Resource #${m.resourceId}`}</span>
                    <span><Clock size={12} /> {timeAgo(m.dispatchedAt)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  )
}

function IncidentsPage({ incidents, canManage, canDelete, onCreate, onUpdateStatus, onDelete, loading }) {
  const [q, setQ] = useState('')
  const [zone, setZone] = useState('ALL')
  const [sev, setSev] = useState('ALL')
  const [status, setStatus] = useState('ALL')

  const list = useMemo(() => {
    const term = q.trim().toLowerCase()
    return incidents
      .filter((i) => (zone === 'ALL' || i.zoneLocation === zone) && (sev === 'ALL' || i.severityLevel === sev) && (status === 'ALL' || i.status === status))
      .filter((i) => !term || `${i.title} ${i.description} ${i.zoneLocation} ${i.disasterType}`.toLowerCase().includes(term))
      .sort((a, b) => new Date(b.reportedAt) - new Date(a.reportedAt))
  }, [incidents, q, zone, sev, status])

  return (
    <>
      <div className="page-head">
        <div><h1>Incidents</h1><p>Disaster reports, triage and casualty tracking</p></div>
        <button className="btn btn-primary" onClick={onCreate}><Plus size={16} /> Report incident</button>
      </div>

      <div className="toolbar">
        <div className="search">
          <Search size={15} />
          <input className="control" type="search" placeholder="Search incidents…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search incidents" />
        </div>
        <div className="toolbar-row">
          <select className="control" value={zone} onChange={(e) => setZone(e.target.value)} aria-label="Zone">
            <option value="ALL">All zones</option>{ZONES.map((z) => <option key={z}>{z}</option>)}
          </select>
          <select className="control" value={sev} onChange={(e) => setSev(e.target.value)} aria-label="Severity">
            <option value="ALL">Severity</option>{SEVERITY_LEVELS.map((s) => <option key={s}>{s}</option>)}
          </select>
          <select className="control" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status">
            <option value="ALL">Status</option>{INCIDENT_STATUSES.map((s) => <option key={s} value={s}>{labelize(s)}</option>)}
          </select>
        </div>
      </div>
      {!loading && <div className="result-count">Showing {list.length} of {incidents.length}</div>}

      {loading ? <Skeletons /> : list.length === 0 ? (
        <Empty title="No incidents found" hint="Try clearing the filters or report a new incident." />
      ) : (
        <div className="item-list">
          {list.map((i) => (
            <div className="item" key={i.id} data-sev={i.severityLevel}>
              <div className="item-top">
                <div>
                  <div className="item-title">{i.title}</div>
                  <div className="item-sub">#{i.id} · {labelize(i.disasterType)}</div>
                </div>
                <span className={`badge ${sevClass(i.severityLevel)}`}>{i.severityLevel}</span>
              </div>
              <div className="item-meta">
                <span><MapPin size={12} /> {i.zoneLocation}</span>
                <span><Users size={12} /> {i.casualtyEstimate ?? 0} casualties</span>
                <span><Clock size={12} /> {timeAgo(i.reportedAt)}</span>
              </div>
              <div className="item-desc">{i.description}</div>
              <div className="item-actions">
                <span className={`badge ${incStatusClass(i.status)}`}>{labelize(i.status)}</span>
                {canManage && i.status !== 'RESOLVED' && (
                  <select className="control inline" value="" aria-label="Update status"
                    onChange={(e) => e.target.value && onUpdateStatus(i.id, e.target.value)}>
                    <option value="">Update status…</option>
                    {INCIDENT_STATUSES.filter((s) => s !== i.status).map((s) => <option key={s} value={s}>{labelize(s)}</option>)}
                  </select>
                )}
                <span className="spacer" />
                {canDelete && <button className="btn btn-danger-ghost btn-sm" onClick={() => onDelete(i)}><Trash2 size={14} /> Delete</button>}
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  )
}

function ResourcesPage({ resources, canManage, canDelete, onCreate, onRelease, onDelete, loading }) {
  const [filter, setFilter] = useState('ALL')
  const counts = useMemo(() => Object.fromEntries(RESOURCE_STATUSES.map((s) => [s, resources.filter((r) => r.status === s).length])), [resources])
  const list = useMemo(
    () => resources.filter((r) => filter === 'ALL' || r.status === filter).sort((a, b) => (a.resourceName || '').localeCompare(b.resourceName || '')),
    [resources, filter]
  )

  return (
    <>
      <div className="page-head">
        <div><h1>Resources</h1><p>Ambulances, rescue gear and field teams</p></div>
        {canManage && <button className="btn btn-primary" onClick={onCreate}><Plus size={16} /> Register resource</button>}
      </div>

      <div className="chips" role="tablist">
        <button className={`chip ${filter === 'ALL' ? 'active' : ''}`} onClick={() => setFilter('ALL')}>All · {resources.length}</button>
        {RESOURCE_STATUSES.map((s) => (
          <button key={s} className={`chip ${filter === s ? 'active' : ''}`} onClick={() => setFilter(s)}>{labelize(s)} · {counts[s]}</button>
        ))}
      </div>

      {loading ? <Skeletons /> : list.length === 0 ? <Empty icon={Truck} title="No resources here" hint="Nothing matches this filter." /> : (
        <div className="grid cols-2">
          {list.map((r) => (
            <div className="item" key={r.id} data-tone={r.status === 'AVAILABLE' ? 'success' : r.status === 'ALLOCATED' ? 'warning' : 'muted'}>
              <div className="item-top">
                <div>
                  <div className="item-title">{r.resourceName}</div>
                  <div className="item-sub">{labelize(r.resourceType)}</div>
                </div>
                <span className={`badge ${resStatusClass(r.status)}`}>{labelize(r.status)}</span>
              </div>
              <div className="item-meta">
                <span><MapPin size={12} /> {r.deploymentZone}</span>
                <span><Users size={12} /> Capacity {r.capacity}</span>
              </div>
              <div className="item-desc">{r.contactSquad}</div>
              {((canManage && r.status === 'ALLOCATED') || canDelete) && (
                <div className="item-actions">
                  {canManage && r.status === 'ALLOCATED' && (
                    <button className="btn btn-secondary btn-sm" onClick={() => onRelease(r.id)}><CheckCircle2 size={14} /> Release</button>
                  )}
                  <span className="spacer" />
                  {canDelete && <button className="btn btn-danger-ghost btn-sm" onClick={() => onDelete(r)}><Trash2 size={14} /> Delete</button>}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </>
  )
}

function MissionsPage({ missions, canManage, canDelete, onCreate, onComplete, onDelete, loading }) {
  const [filter, setFilter] = useState('ACTIVE')
  const list = useMemo(
    () => missions
      .filter((m) => filter === 'ALL' || (filter === 'ACTIVE' ? isActive(m) : !isActive(m)))
      .sort((a, b) => new Date(b.dispatchedAt) - new Date(a.dispatchedAt)),
    [missions, filter]
  )
  const activeCount = missions.filter(isActive).length

  return (
    <>
      <div className="page-head">
        <div><h1>Dispatch</h1><p>Field deployment and response tracking</p></div>
        {canManage && <button className="btn btn-primary" onClick={onCreate}><Send size={15} /> New dispatch</button>}
      </div>

      <div className="chips">
        <button className={`chip ${filter === 'ACTIVE' ? 'active' : ''}`} onClick={() => setFilter('ACTIVE')}>Active · {activeCount}</button>
        <button className={`chip ${filter === 'DONE' ? 'active' : ''}`} onClick={() => setFilter('DONE')}>Completed · {missions.length - activeCount}</button>
        <button className={`chip ${filter === 'ALL' ? 'active' : ''}`} onClick={() => setFilter('ALL')}>All · {missions.length}</button>
      </div>

      {loading ? <Skeletons /> : list.length === 0 ? <Empty icon={Send} title="No missions here" hint="Create a dispatch to deploy a resource." /> : (
        <div className="item-list">
          {list.map((m) => {
            const status = missionStatus(m)
            return (
              <div className="item" key={m.id} data-tone={isActive(m) ? 'warning' : 'success'}>
                <div className="item-top">
                  <div>
                    <div className="item-title">{m.incidentTitle || `Incident #${m.incidentId}`}</div>
                    <div className="item-sub">Mission #{m.id}{m.dispatchedBy ? ` · by ${m.dispatchedBy}` : ''}</div>
                  </div>
                  <span className={`badge ${missionStatusClass(status)}`}>{labelize(status)}</span>
                </div>
                <div className="item-meta">
                  <span><Truck size={12} /> {m.resourceName || `Resource #${m.resourceId}`}</span>
                  {(m.incidentZone || m.zoneLocation) && <span><MapPin size={12} /> {m.incidentZone || m.zoneLocation}</span>}
                  {m.responderTeamId && <span><Users size={12} /> {m.responderTeamId}</span>}
                  <span><Clock size={12} /> {timeAgo(m.dispatchedAt)}</span>
                </div>
                {m.remarks && <div className="item-desc">{m.remarks}</div>}
                {canManage && (isActive(m) || canDelete) && (
                  <div className="item-actions">
                    {isActive(m) && <button className="btn btn-success btn-sm" onClick={() => onComplete(m.id)}><CheckCircle2 size={14} /> Mark complete</button>}
                    <span className="spacer" />
                    {canDelete && !isActive(m) && <button className="btn btn-danger-ghost btn-sm" onClick={() => onDelete(m)}><Trash2 size={14} /> Delete</button>}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </>
  )
}

/* ---------------- Role screens ---------------- */

function FieldPage({ user, incidents, missions, onReport, loading }) {
  const mine = incidents.filter((i) => (i.reportedBy || '').startsWith(user.fullName)).sort(byNewest).slice(0, 6)
  const critical = incidents.filter((i) => i.severityLevel === 'CRITICAL' && i.status !== 'RESOLVED').length
  const active = missions.filter(isActive)

  return (
    <>
      <div className="page-head">
        <div><h1>Field</h1><p>Welcome, {user.fullName}. Report what you see; dispatch will assign resources.</p></div>
      </div>
      <button className="btn btn-primary btn-block btn-big" onClick={onReport}><Plus size={18} /> Report an incident</button>

      <div className="grid pair" style={{ margin: '12px 0' }}>
        <StatCard label="Active missions" value={active.length} icon={Send} tone="warning" />
        <StatCard label="Critical incidents open" value={critical} icon={Activity} tone="danger" />
      </div>

      <div className="grid pair">
        <div className="card">
          <h2 className="card-title">My recent reports</h2>
          {loading ? <Skeletons n={2} /> : mine.length === 0 ? <Empty title="No reports yet" hint="Incidents you report will show up here." /> : (
            <div className="item-list">
              {mine.map((i) => (
                <div className="item compact" key={i.id} data-sev={i.severityLevel}>
                  <div className="item-top">
                    <div className="item-title">{i.title}</div>
                    <span className={`badge ${incStatusClass(i.status)}`}>{labelize(i.status)}</span>
                  </div>
                  <div className="item-meta"><span><MapPin size={12} /> {i.zoneLocation}</span><span><Clock size={12} /> {timeAgo(i.reportedAt)}</span></div>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="card">
          <h2 className="card-title">Active missions</h2>
          {loading ? <Skeletons n={1} /> : active.length === 0 ? <Empty icon={Send} title="No active missions" /> : (
            <div className="item-list">
              {active.map((m) => (
                <div className="item compact" key={m.id} data-tone="warning">
                  <div className="item-title">{m.incidentTitle || `Incident #${m.incidentId}`}</div>
                  <div className="item-meta">
                    <span><Truck size={12} /> {m.resourceName || `Resource #${m.resourceId}`}</span>
                    {m.responderTeamId && <span><Users size={12} /> {m.responderTeamId}</span>}
                    <span><Clock size={12} /> {timeAgo(m.dispatchedAt)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
          <p className="muted" style={{ fontSize: 12, margin: '12px 0 0' }}>Dispatchers close out missions once the work is done.</p>
        </div>
      </div>
    </>
  )
}

const SEV_RANK = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 }

function BoardPage({ incidents, resources, missions, notify, onChanged, onComplete, loading }) {
  const [selI, setSelI] = useState(null)
  const [selR, setSelR] = useState(null)
  const [team, setTeam] = useState('')
  const [busy, setBusy] = useState(false)

  const covered = new Set(missions.filter(isActive).map((m) => m.incidentId))
  const needs = incidents
    .filter((i) => i.status !== 'RESOLVED' && !covered.has(i.id))
    .sort((a, b) => (SEV_RANK[a.severityLevel] - SEV_RANK[b.severityLevel]) || byNewest(a, b))
  const incident = incidents.find((i) => i.id === selI)
  const resource = resources.find((r) => r.id === selR)
  const available = resources
    .filter((r) => r.status === 'AVAILABLE')
    .sort((a, b) => (incident ? (b.deploymentZone === incident.zoneLocation) - (a.deploymentZone === incident.zoneLocation) : 0) || (a.resourceName || '').localeCompare(b.resourceName || ''))
  const active = missions.filter(isActive)

  const clear = () => { setSelI(null); setSelR(null); setTeam('') }

  const dispatch = async () => {
    setBusy(true)
    try {
      await DispatchAPI.create({ incidentId: selI, resourceId: selR, responderTeamId: team.trim(), remarks: '' })
      notify('Dispatch mission created.', 'success')
      clear()
      onChanged()
    } catch (err) {
      notify(apiErrorMessage(err), 'error')
    } finally {
      setBusy(false)
    }
  }

  const pick = (current, id, set) => set(current === id ? null : id)

  return (
    <>
      <div className="page-head">
        <div><h1>Dispatch board</h1><p>Pick an incident, then a resource, then dispatch.</p></div>
      </div>

      <div className="grid pair" style={{ alignItems: 'start' }}>
        <div className="card">
          <h2 className="card-title">1 · Incidents needing a response <span className="badge badge-neutral">{needs.length}</span></h2>
          {loading ? <Skeletons n={2} /> : needs.length === 0 ? <Empty title="All covered" hint="Every open incident has an active mission." /> : (
            <div className="item-list">
              {needs.map((i) => (
                <button type="button" key={i.id} aria-pressed={selI === i.id} aria-label={`Incident: ${i.title}, ${i.severityLevel}`}
                  className={`item compact selectable ${selI === i.id ? 'selected' : ''}`} data-sev={i.severityLevel}
                  onClick={() => pick(selI, i.id, setSelI)}>
                  <div className="item-top">
                    <div className="item-title">{i.title}</div>
                    <span className={`badge ${sevClass(i.severityLevel)}`}>{i.severityLevel}</span>
                  </div>
                  <div className="item-meta">
                    <span><MapPin size={12} /> {i.zoneLocation}</span>
                    <span><Users size={12} /> {i.casualtyEstimate ?? 0}</span>
                    <span><Clock size={12} /> {timeAgo(i.reportedAt)}</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h2 className="card-title">2 · Available resources <span className="badge badge-neutral">{available.length}</span></h2>
          {loading ? <Skeletons n={2} /> : available.length === 0 ? <Empty icon={Truck} title="None available" hint="Release a resource or register a new one." /> : (
            <div className="item-list">
              {available.map((r) => (
                <button type="button" key={r.id} aria-pressed={selR === r.id} aria-label={`Resource: ${r.resourceName}`}
                  className={`item compact selectable ${selR === r.id ? 'selected' : ''}`} data-tone="success"
                  onClick={() => pick(selR, r.id, setSelR)}>
                  <div className="item-top">
                    <div className="item-title">{r.resourceName}</div>
                    {incident && r.deploymentZone === incident.zoneLocation && <span className="badge badge-success">Same zone</span>}
                  </div>
                  <div className="item-meta">
                    <span><Truck size={12} /> {labelize(r.resourceType)}</span>
                    <span><MapPin size={12} /> {r.deploymentZone}</span>
                    <span><Users size={12} /> {r.capacity}</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <h2 className="card-title">Active missions <span className="badge badge-neutral">{active.length}</span></h2>
        {loading ? <Skeletons n={1} /> : active.length === 0 ? <Empty icon={Send} title="No active missions" /> : (
          <div className="grid cols-2">
            {active.map((m) => (
              <div className="item compact" key={m.id} data-tone="warning">
                <div className="item-top">
                  <div className="item-title">{m.incidentTitle || `Incident #${m.incidentId}`}</div>
                  <span className={`badge ${missionStatusClass(missionStatus(m))}`}>{labelize(missionStatus(m))}</span>
                </div>
                <div className="item-meta">
                  <span><Truck size={12} /> {m.resourceName || `Resource #${m.resourceId}`}</span>
                  {m.responderTeamId && <span><Users size={12} /> {m.responderTeamId}</span>}
                  <span><Clock size={12} /> {timeAgo(m.dispatchedAt)}</span>
                </div>
                <div className="item-actions">
                  <button className="btn btn-success btn-sm" onClick={() => onComplete(m.id)}><CheckCircle2 size={14} /> Mark complete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {incident && resource && (
        <div className="action-bar" role="region" aria-label="Confirm dispatch">
          <div className="action-text"><b>{resource.resourceName}</b> → <b>{incident.title}</b></div>
          <input className="control" placeholder="Team ID, e.g. RESCUE-1" value={team} onChange={(e) => setTeam(e.target.value)} aria-label="Responder team ID" />
          <div className="action-buttons">
            <button className="btn btn-ghost" onClick={clear} disabled={busy}>Clear</button>
            <button className="btn btn-primary" onClick={dispatch} disabled={busy || !team.trim()}>
              {busy ? <span className="spinner" /> : <Send size={15} />} Dispatch
            </button>
          </div>
        </div>
      )}
    </>
  )
}

function UsersPage({ users, me, loading, onRole, onDelete }) {
  const [q, setQ] = useState('')
  const list = users.filter((u) => !q.trim() || `${u.fullName} ${u.username} ${u.department || ''}`.toLowerCase().includes(q.trim().toLowerCase()))

  return (
    <>
      <div className="page-head">
        <div><h1>Users</h1><p>Manage who can access the system and what they can do</p></div>
      </div>
      <div className="toolbar" style={{ gridTemplateColumns: '1fr' }}>
        <div className="search">
          <Search size={15} />
          <input className="control" type="search" placeholder="Search users…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search users" />
        </div>
      </div>
      {loading ? <Skeletons /> : list.length === 0 ? <Empty icon={Users} title="No users found" /> : (
        <div className="grid cols-2">
          {list.map((u) => {
            const self = u.username === me.username
            return (
              <div className="item" key={u.id}>
                <div className="item-top">
                  <div>
                    <div className="item-title">{u.fullName}{self && <span className="muted"> (you)</span>}</div>
                    <div className="item-sub">@{u.username}</div>
                  </div>
                  <span className="badge badge-accent">{labelize(u.role)}</span>
                </div>
                <div className="item-meta">
                  {u.department && <span>{u.department}</span>}
                  {u.badgeNumber && <span>Badge {u.badgeNumber}</span>}
                </div>
                <div className="item-actions">
                  {self ? <span className="muted" style={{ fontSize: 12 }}>You can't change your own account</span> : (
                    <>
                      <select className="control inline" value={u.role} aria-label={`Role for ${u.username}`} onChange={(e) => onRole(u, e.target.value)}>
                        {ROLES.map((r) => <option key={r} value={r}>{labelize(r)}</option>)}
                      </select>
                      <span className="spacer" />
                      <button className="btn btn-danger-ghost btn-sm" onClick={() => onDelete(u)}><Trash2 size={14} /> Delete</button>
                    </>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </>
  )
}

/* ---------------- Shell ---------------- */

const TABS = {
  dashboard: { key: 'dashboard', label: 'Overview', icon: Home },
  field: { key: 'field', label: 'Field', icon: Home },
  board: { key: 'board', label: 'Board', icon: Activity },
  incidents: { key: 'incidents', label: 'Incidents', icon: AlertTriangle },
  resources: { key: 'resources', label: 'Resources', icon: Truck },
  missions: { key: 'missions', label: 'Dispatch', icon: Send },
  users: { key: 'users', label: 'Users', icon: Users }
}

const navFor = (role) => ({
  RESPONDER: [TABS.field, TABS.incidents, TABS.resources],
  DISPATCHER: [TABS.board, TABS.incidents, TABS.resources, TABS.missions],
  ADMIN: [TABS.dashboard, TABS.incidents, TABS.resources, TABS.missions, TABS.users]
}[role] || [TABS.dashboard, TABS.incidents, TABS.resources, TABS.missions])

const byNewest = (a, b) => new Date(b.reportedAt) - new Date(a.reportedAt)
const ROLES = ['ADMIN', 'OFFICIAL', 'DISPATCHER', 'RESPONDER']

function AppShell({ user, onLogout, notify, theme, onTheme, onInstall }) {
  const nav = useMemo(() => navFor(user.role), [user.role])
  const [activeTab, setActiveTab] = useState(() => {
    const t = new URLSearchParams(window.location.search).get('tab')
    return nav.some((n) => n.key === t) ? t : nav[0].key
  })
  const [users, setUsers] = useState([])
  const [usersLoading, setUsersLoading] = useState(false)
  const [incidents, setIncidents] = useState([])
  const [resources, setResources] = useState([])
  const [missions, setMissions] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [modal, setModal] = useState(null)
  const [confirm, setConfirm] = useState(null)
  const [confirmBusy, setConfirmBusy] = useState(false)

  const canManage = MANAGER_ROLES.includes(user.role)
  const canDelete = DELETE_ROLES.includes(user.role)

  const loadAll = useCallback(async () => {
    setRefreshing(true)
    const results = await Promise.allSettled([IncidentAPI.list(), ResourceAPI.list(), DispatchAPI.list()])
    const [inc, res, mis] = results
    if (inc.status === 'fulfilled') setIncidents(unwrap(inc.value) || [])
    if (res.status === 'fulfilled') setResources(unwrap(res.value) || [])
    if (mis.status === 'fulfilled') setMissions(unwrap(mis.value) || [])
    const failed = results.find((r) => r.status === 'rejected')
    if (failed?.reason?.response?.status === 401) {
      notify('Session expired. Please sign in again.', 'error')
      onLogout()
    } else if (failed) {
      notify('Some data could not be loaded. Check that the services are running.', 'error')
    }
    setLoading(false)
    setRefreshing(false)
  }, [notify, onLogout])

  useEffect(() => { loadAll() }, [loadAll])

  const loadUsers = useCallback(async () => {
    setUsersLoading(true)
    try {
      setUsers(unwrap(await UsersAPI.list()) || [])
    } catch (err) {
      notify(apiErrorMessage(err), 'error')
    } finally {
      setUsersLoading(false)
    }
  }, [notify])

  useEffect(() => { if (activeTab === 'users') loadUsers() }, [activeTab, loadUsers])

  const changeRole = async (u, role) => {
    try {
      await UsersAPI.setRole(u.id, role)
      notify(`${u.fullName} is now ${labelize(role)}.`, 'success')
    } catch (err) {
      notify(apiErrorMessage(err), 'error')
    }
    loadUsers()
  }

  const act = async (fn, okMsg) => {
    try {
      await fn()
      notify(okMsg, 'success')
      loadAll()
    } catch (err) {
      notify(apiErrorMessage(err), 'error')
    }
  }

  const askDelete = (kind, item) => {
    const cfg = {
      incident: { title: 'Delete incident?', message: `“${item.title}” will be permanently removed.`, run: () => IncidentAPI.remove(item.id) },
      resource: { title: 'Delete resource?', message: `“${item.resourceName}” will be permanently removed.`, run: () => ResourceAPI.remove(item.id) },
      mission: { title: 'Delete mission?', message: `Mission #${item.id} (${item.incidentTitle || 'completed'}) will be permanently removed.`, run: () => DispatchAPI.remove(item.id) },
      user: { title: 'Delete user?', message: `${item.fullName} (@${item.username}) will lose access to the system.`, run: () => UsersAPI.remove(item.id) }
    }[kind]
    setConfirm({ ...cfg, ok: `${kind[0].toUpperCase()}${kind.slice(1)} deleted.` })
  }

  const runConfirm = async () => {
    setConfirmBusy(true)
    try {
      await confirm.run()
      notify(confirm.ok, 'success')
      setConfirm(null)
      loadAll()
      if (activeTab === 'users') loadUsers()
    } catch (err) {
      notify(apiErrorMessage(err), 'error')
      setConfirm(null)
    } finally {
      setConfirmBusy(false)
    }
  }

  const closeModalAndReload = () => { setModal(null); loadAll() }
  const criticalOpen = incidents.filter((i) => i.severityLevel === 'CRITICAL' && i.status !== 'RESOLVED').length

  const NavButtons = ({ bar }) => nav.map(({ key, label, icon: Icon }) => (
    <button key={key} className={`nav-item ${activeTab === key ? 'active' : ''}`} onClick={() => setActiveTab(key)} aria-current={activeTab === key ? 'page' : undefined}>
      <Icon size={bar ? 20 : 16} /> {label}
      {key === 'incidents' && criticalOpen > 0 && <span className="nav-count">{criticalOpen}</span>}
    </button>
  ))

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand">
          <div className="brand-text">
            <div className="name">Aegis Mesh</div>
            <div className="sub">Emergency Response Command</div>
          </div>
        </div>
        <div className="header-actions">
          <div className="user-meta">
            <div className="uname">{user.fullName}</div>
            <span className="badge badge-accent">{labelize(user.role)}</span>
          </div>
          {onInstall && <button className="icon-btn" onClick={onInstall} title="Install app" aria-label="Install app"><Download size={15} /></button>}
          <button className={`icon-btn ${refreshing ? 'spin' : ''}`} onClick={loadAll} title="Refresh" aria-label="Refresh"><RefreshCw size={15} /></button>
          <button className="icon-btn" onClick={onTheme} title="Toggle theme" aria-label="Toggle theme">{theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}</button>
          <button className="icon-btn" onClick={onLogout} title="Log out" aria-label="Log out"><LogOut size={15} /></button>
        </div>
      </header>

      <nav className="nav-bar"><NavButtons /></nav>

      <main className="main">
        {activeTab === 'dashboard' && <DashboardPage incidents={incidents} resources={resources} missions={missions} goto={setActiveTab} loading={loading} />}
        {activeTab === 'field' && <FieldPage user={user} incidents={incidents} missions={missions} loading={loading} onReport={() => setModal('incident')} />}
        {activeTab === 'board' && (
          <BoardPage incidents={incidents} resources={resources} missions={missions} loading={loading} notify={notify}
            onChanged={loadAll}
            onComplete={(id) => act(() => DispatchAPI.complete(id), 'Mission completed and resource released.')} />
        )}
        {activeTab === 'users' && <UsersPage users={users} me={user} loading={usersLoading} onRole={changeRole} onDelete={(u) => askDelete('user', u)} />}
        {activeTab === 'incidents' && (
          <IncidentsPage incidents={incidents} loading={loading} canManage={canManage} canDelete={canDelete}
            onCreate={() => setModal('incident')}
            onUpdateStatus={(id, s) => act(() => IncidentAPI.updateStatus(id, s), `Status updated to ${labelize(s)}.`)}
            onDelete={(i) => askDelete('incident', i)} />
        )}
        {activeTab === 'resources' && (
          <ResourcesPage resources={resources} loading={loading} canManage={canManage} canDelete={canDelete}
            onCreate={() => setModal('resource')}
            onRelease={(id) => act(() => ResourceAPI.release(id), 'Resource released.')}
            onDelete={(r) => askDelete('resource', r)} />
        )}
        {activeTab === 'missions' && (
          <MissionsPage missions={missions} loading={loading} canManage={canManage} canDelete={canDelete}
            onCreate={() => setModal('dispatch')}
            onComplete={(id) => act(() => DispatchAPI.complete(id), 'Mission completed and resource released.')}
            onDelete={(m) => askDelete('mission', m)} />
        )}
      </main>

      <nav className="tab-bar"><NavButtons bar /></nav>

      {modal === 'incident' && <IncidentForm notify={notify} onClose={() => setModal(null)} onSaved={closeModalAndReload} />}
      {modal === 'resource' && <ResourceForm notify={notify} onClose={() => setModal(null)} onSaved={closeModalAndReload} />}
      {modal === 'dispatch' && <DispatchForm incidents={incidents} resources={resources} notify={notify} onClose={() => setModal(null)} onSaved={closeModalAndReload} />}
      {confirm && <ConfirmDialog title={confirm.title} message={confirm.message} busy={confirmBusy} onConfirm={runConfirm} onClose={() => !confirmBusy && setConfirm(null)} />}
    </div>
  )
}

/* ---------------- Root ---------------- */

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('eir_token') || '')
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('eir_user') || 'null') } catch { return null }
  })
  const [toasts, notify] = useToasts()
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('eir_theme') || (window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark')
    } catch { return 'dark' }
  })

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem('eir_theme', theme) } catch { /* storage unavailable */ }
  }, [theme])

  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))

  const [installEvent, setInstallEvent] = useState(null)
  useEffect(() => {
    const onPrompt = (e) => { e.preventDefault(); setInstallEvent(e) }
    const onInstalled = () => setInstallEvent(null)
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])
  const install = async () => {
    if (!installEvent) return
    installEvent.prompt()
    await installEvent.userChoice
    setInstallEvent(null)
  }

  const handleAuthSuccess = (tok, userInfo) => {
    localStorage.setItem('eir_token', tok)
    localStorage.setItem('eir_user', JSON.stringify(userInfo))
    setToken(tok)
    setUser(userInfo)
  }

  const handleLogout = useCallback(() => {
    localStorage.removeItem('eir_token')
    localStorage.removeItem('eir_user')
    setToken('')
    setUser(null)
  }, [])

  return (
    <>
      <Toasts toasts={toasts} />
      {!token || !user
        ? <LoginScreen onSuccess={handleAuthSuccess} notify={notify} theme={theme} onTheme={toggleTheme} />
        : <AppShell user={user} onLogout={handleLogout} notify={notify} theme={theme} onTheme={toggleTheme} onInstall={installEvent ? install : null} />}
    </>
  )
}
