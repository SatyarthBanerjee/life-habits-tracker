import { useEffect, useMemo, useState } from 'react'

const STORAGE_KEY = 'life-habits-tracker-v1'

const HABITS = [
  { id: 'applications', label: 'Job applications', detail: 'Apply to 15–20 tailored roles', icon: '💼' },
  { id: 'dsa', label: 'DSA practice', detail: '1–2 problems, write the approach', icon: '🧩' },
  { id: 'devops', label: 'Docker / Kubernetes / Helm', detail: 'Hands-on lesson on your own app', icon: '🐳' },
  { id: 'project', label: 'Portfolio project', detail: 'Ship one visible improvement', icon: '🚀' },
  { id: 'workout', label: 'Workout', detail: 'Move, lift, walk — just do it', icon: '🏋️' },
  { id: 'sleep', label: 'Sleep on time', detail: 'Wind down, phone away', icon: '🌙' },
  { id: 'noPhone', label: 'No phone first hour', detail: 'Start the day on your terms', icon: '📵' },
]

const ROADMAP_SEED = [
  'Rewrite resume as a clean one-pager (done)',
  'Set target: ₹8 LPA, Kolkata or remote only',
  'Apply to first 5 shortlisted roles',
  'Message ex-Ericsson / TransTrack colleagues for referrals',
  'Update LinkedIn + Naukri + Wellfound profiles',
  'Daily sprint: 15–20 tailored applications',
  'Track every application and follow up in 5–7 days',
  'DSA daily: arrays, strings, hashmaps first',
  'DSA: trees, graphs, DP basics',
  'System design basics: caching, queues, scaling',
  'Docker: containerise JobTaskManagerServer',
  'docker-compose with MongoDB',
  'Kubernetes: Pods, Deployments, Services',
  'Kubernetes: ConfigMaps, Secrets, Ingress',
  'Helm: chart your app, dev/prod values',
  'Deploy one portfolio project live with a good README',
  'Mock interviews: 2 per week',
  'Prepare STAR stories from Ericsson + TransTrack',
  'Negotiation prep: anchor at ₹8 LPA, know your walk-away',
  'Freelance lane: pitch 5 local businesses for websites/reels',
  'Land first freelance client (bridge income)',
  'Video editing gigs as backup income',
  'First offer: compare, negotiate, decide',
  'Emergency fund: 3–6 months of expenses',
  'Start monthly index-fund SIP once salary lands',
  'Scale side income alongside the job',
  'Review monthly: income, savings rate, next raise target',
]

const JOBS_SEED = [
  {
    id: 'job-earlyjobs',
    company: 'EarlyJobs Tech Partners',
    role: 'Full Stack Developer',
    salary: '₹35–75k/month',
    location: 'Remote (Kolkata team)',
    status: 'Drafted',
    dateApplied: '',
    followUp: '',
    notes: '2–4 yrs, React/Node/MongoDB. Draft ready.',
  },
  {
    id: 'job-latamrecruit',
    company: 'LatamRecruit',
    role: 'Mid Full-Stack Developer (MERN)',
    salary: '₹8–15 LPA',
    location: 'Remote (India)',
    status: 'Drafted',
    dateApplied: '',
    followUp: '',
    notes: 'Asks 3+ yrs; strong projects count. Draft ready.',
  },
  {
    id: 'job-clouwood',
    company: 'Clouwood Studio',
    role: 'Full Stack Developer (React/Node/TypeScript)',
    salary: '₹65k+/month',
    location: 'Remote (India)',
    status: 'Drafted',
    dateApplied: '',
    followUp: '',
    notes: 'Paid 1–2 week trial; only for people not currently working. Draft ready.',
  },
]

const STATUSES = ['Drafted', 'Applied', 'Screening', 'Interview', 'Offer', 'Rejected']

function todayKey() {
  return new Date().toISOString().slice(0, 10)
}

function defaultState() {
  return {
    habitLogs: {}, // { 'YYYY-MM-DD': { habitId: true } }
    roadmap: ROADMAP_SEED.map((text, i) => ({ id: `step-${i}`, text, done: i < 2 })),
    jobs: JOBS_SEED,
    money: [], // { id, label, amount, type: 'income'|'expense'|'saving', date }
    checkins: {}, // { 'YYYY-MM-DD': { mood, energy, note } }
  }
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultState()
    const parsed = JSON.parse(raw)
    return { ...defaultState(), ...parsed }
  } catch {
    return defaultState()
  }
}

const inr = (n) =>
  '₹' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })

export default function App() {
  const [tab, setTab] = useState('today')
  const [state, setState] = useState(loadState)
  const today = todayKey()

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // storage full/blocked — app still works in-memory
    }
  }, [state])

  const todayHabits = state.habitLogs[today] || {}
  const doneCount = HABITS.filter((h) => todayHabits[h.id]).length
  const habitPct = Math.round((doneCount / HABITS.length) * 100)

  const streak = useMemo(() => {
    let count = 0
    const d = new Date()
    // today counts if at least half the habits are done; otherwise start from yesterday
    const dayDone = (key) => {
      const log = state.habitLogs[key] || {}
      return HABITS.filter((h) => log[h.id]).length >= Math.ceil(HABITS.length / 2)
    }
    if (!dayDone(todayKey())) d.setDate(d.getDate() - 1)
    while (dayDone(d.toISOString().slice(0, 10))) {
      count += 1
      d.setDate(d.getDate() - 1)
    }
    return count
  }, [state.habitLogs])

  const appliedToday = state.jobs.filter((j) => j.dateApplied === today).length
  const roadmapDone = state.roadmap.filter((s) => s.done).length

  const moneyTotals = useMemo(() => {
    const t = { income: 0, expense: 0, saving: 0 }
    for (const m of state.money) t[m.type] = (t[m.type] || 0) + Number(m.amount || 0)
    return t
  }, [state.money])

  const toggleHabit = (id) =>
    setState((s) => ({
      ...s,
      habitLogs: {
        ...s.habitLogs,
        [today]: { ...(s.habitLogs[today] || {}), [id]: !(s.habitLogs[today] || {})[id] },
      },
    }))

  const toggleStep = (id) =>
    setState((s) => ({
      ...s,
      roadmap: s.roadmap.map((step) => (step.id === id ? { ...step, done: !step.done } : step)),
    }))

  const tabs = [
    ['today', 'Today'],
    ['roadmap', 'Roadmap'],
    ['jobs', 'Jobs'],
    ['money', 'Money'],
    ['review', 'Review'],
  ]

  return (
    <div className="app">
      <header className="hero">
        <div>
          <h1>Life &amp; Habits Tracker</h1>
          <p className="sub">
            Full-stack developer · Kolkata / remote · Target ₹8 LPA · Immediate joiner
          </p>
        </div>
        <div className="ring" aria-label={`${habitPct}% of today's habits done`}>
          <svg viewBox="0 0 84 84">
            <circle cx="42" cy="42" r="36" className="ring-bg" />
            <circle
              cx="42"
              cy="42"
              r="36"
              className="ring-fg"
              strokeDasharray={`${(habitPct / 100) * 226.2} 226.2`}
            />
          </svg>
          <div className="ring-label">
            <strong>{habitPct}%</strong>
            <span>today</span>
          </div>
        </div>
      </header>

      <section className="stats">
        <div className="stat"><strong>{streak}</strong><span>day streak</span></div>
        <div className="stat"><strong>{appliedToday}/15–20</strong><span>applications today</span></div>
        <div className="stat"><strong>{roadmapDone}/{state.roadmap.length}</strong><span>roadmap steps</span></div>
        <div className="stat"><strong>{inr(moneyTotals.saving)}</strong><span>saved</span></div>
      </section>

      <nav className="tabs">
        {tabs.map(([id, label]) => (
          <button key={id} className={tab === id ? 'tab active' : 'tab'} onClick={() => setTab(id)}
            aria-current={tab === id ? 'page' : undefined}>
            {label}
          </button>
        ))}
      </nav>

      {tab === 'today' && (
        <section className="card">
          <h2>Today&apos;s habits</h2>
          <p className="muted">
            {doneCount === HABITS.length
              ? 'All done. That is a full day. 🎉'
              : `Next move: ${HABITS.find((h) => !todayHabits[h.id])?.label || '—'}`}
          </p>
          <ul className="habits">
            {HABITS.map((h) => (
              <li key={h.id}>
                <button
                  className={todayHabits[h.id] ? 'habit done' : 'habit'}
                  onClick={() => toggleHabit(h.id)}
                  aria-pressed={!!todayHabits[h.id]}
                >
                  <span className="habit-icon">{h.icon}</span>
                  <span className="habit-text">
                    <strong>{h.label}</strong>
                    <small>{h.detail}</small>
                  </span>
                  <span className="check">{todayHabits[h.id] ? '✓' : ''}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {tab === 'roadmap' && (
        <section className="card">
          <h2>Roadmap to income &amp; financial freedom</h2>
          <p className="muted">
            {roadmapDone} of {state.roadmap.length} steps done. Job first, business second,
            invest the gap.
          </p>
          <ol className="roadmap">
            {state.roadmap.map((step, i) => (
              <li key={step.id}>
                <button
                  className={step.done ? 'step done' : 'step'}
                  onClick={() => toggleStep(step.id)}
                  aria-pressed={step.done}
                >
                  <span className="step-num">{step.done ? '✓' : i + 1}</span>
                  <span className="step-text">{step.text}</span>
                </button>
              </li>
            ))}
          </ol>
        </section>
      )}

      {tab === 'jobs' && <Jobs state={state} setState={setState} today={today} appliedToday={appliedToday} />}
      {tab === 'money' && <Money state={state} setState={setState} totals={moneyTotals} />}
      {tab === 'review' && <Review state={state} setState={setState} today={today} />}

      <footer className="footer">
        Data is stored only in this browser (localStorage) — no account, no server. Clearing
        browser data will erase it.
      </footer>
    </div>
  )
}

function Jobs({ state, setState, today, appliedToday }) {
  const blank = {
    company: '', role: '', salary: '', location: 'Remote', status: 'Applied',
    dateApplied: today, followUp: '', notes: '',
  }
  const [form, setForm] = useState(blank)

  const add = (e) => {
    e.preventDefault()
    if (!form.company.trim() || !form.role.trim()) return
    setState((s) => ({ ...s, jobs: [{ ...form, id: `job-${Date.now()}` }, ...s.jobs] }))
    setForm(blank)
  }

  const update = (id, patch) =>
    setState((s) => ({ ...s, jobs: s.jobs.map((j) => (j.id === id ? { ...j, ...patch } : j)) }))

  const remove = (id) =>
    setState((s) => ({ ...s, jobs: s.jobs.filter((j) => j.id !== id) }))

  return (
    <section className="card">
      <h2>Job pipeline</h2>
      <p className="muted">
        {appliedToday} applied today · target 15–20/day · Kolkata or remote · target ₹8 LPA
        (last CTC ₹5.5 LPA)
      </p>

      <form className="form" onSubmit={add}>
        <input placeholder="Company *" value={form.company}
          onChange={(e) => setForm({ ...form, company: e.target.value })} required />
        <input placeholder="Role *" value={form.role}
          onChange={(e) => setForm({ ...form, role: e.target.value })} required />
        <input placeholder="Salary (e.g. ₹8–10 LPA)" value={form.salary}
          onChange={(e) => setForm({ ...form, salary: e.target.value })} />
        <input placeholder="Location / mode" value={form.location}
          onChange={(e) => setForm({ ...form, location: e.target.value })} />
        <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <label className="field">Applied
          <input type="date" value={form.dateApplied}
            onChange={(e) => setForm({ ...form, dateApplied: e.target.value })} />
        </label>
        <label className="field">Follow up
          <input type="date" value={form.followUp}
            onChange={(e) => setForm({ ...form, followUp: e.target.value })} />
        </label>
        <input placeholder="Notes" value={form.notes}
          onChange={(e) => setForm({ ...form, notes: e.target.value })} />
        <button className="primary" type="submit">Add application</button>
      </form>

      <ul className="jobs">
        {state.jobs.map((j) => (
          <li key={j.id} className="job">
            <div className="job-head">
              <div>
                <strong>{j.company}</strong>
                <div className="muted">{j.role}</div>
              </div>
              <span className={`badge status-${j.status.toLowerCase()}`}>{j.status}</span>
            </div>
            <div className="job-meta">
              {j.salary && <span>{j.salary}</span>}
              {j.location && <span>{j.location}</span>}
              {j.dateApplied && <span>Applied {j.dateApplied}</span>}
              {j.followUp && (
                <span className={j.followUp <= today ? 'urgent' : undefined}>
                  {j.followUp < today
                    ? `Follow-up overdue since ${j.followUp}`
                    : j.followUp === today
                      ? 'Follow up today'
                      : `Follow up ${j.followUp}`}
                </span>
              )}
            </div>
            {j.notes && <p className="muted">{j.notes}</p>}
            <div className="job-actions">
              <select value={j.status} onChange={(e) => update(j.id, { status: e.target.value })}
                aria-label={`Status for ${j.company}`}>
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
              {j.status === 'Drafted' && (
                <button onClick={() => update(j.id, { status: 'Applied', dateApplied: today })}>
                  Mark applied today
                </button>
              )}
              <button className="danger" onClick={() => remove(j.id)}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
      {state.jobs.length === 0 && <p className="muted">No applications yet. Add your first one above.</p>}
    </section>
  )
}

function Money({ state, setState, totals }) {
  const [form, setForm] = useState({ label: '', amount: '', type: 'income' })

  const add = (e) => {
    e.preventDefault()
    const amount = Number(form.amount)
    if (!form.label.trim() || !amount) return
    setState((s) => ({
      ...s,
      money: [{ id: `m-${Date.now()}`, label: form.label, amount, type: form.type, date: todayKey() }, ...s.money],
    }))
    setForm({ label: '', amount: '', type: 'income' })
  }

  const remove = (id) => setState((s) => ({ ...s, money: s.money.filter((m) => m.id !== id) }))

  return (
    <section className="card">
      <h2>Money</h2>
      <div className="stats inner">
        <div className="stat"><strong>{inr(totals.income)}</strong><span>income</span></div>
        <div className="stat"><strong>{inr(totals.expense)}</strong><span>expenses</span></div>
        <div className="stat"><strong>{inr(totals.saving)}</strong><span>saved / invested</span></div>
        <div className="stat"><strong>{inr(totals.income - totals.expense)}</strong><span>net</span></div>
      </div>
      <p className="muted">
        Financial freedom = income &gt; expenses, invest the gap for years. First goal: emergency
        fund of 3–6 months, then a monthly index-fund SIP.
      </p>
      <form className="form" onSubmit={add}>
        <input placeholder="Label (e.g. Freelance website)" value={form.label}
          onChange={(e) => setForm({ ...form, label: e.target.value })} required />
        <input placeholder="Amount ₹" type="number" min="1" value={form.amount}
          onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
        <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
          <option value="saving">Saving / invested</option>
        </select>
        <button className="primary" type="submit">Add entry</button>
      </form>
      <ul className="money">
        {state.money.map((m) => (
          <li key={m.id}>
            <span className="money-label">{m.label} <small>{m.date}</small></span>
            <span className={`money-amount ${m.type === 'expense' ? 'neg' : 'pos'}`}>
              {m.type === 'expense' ? '−' : '+'}{inr(m.amount)}
              <span className="money-type">
                {m.type === 'expense' ? 'Expense' : m.type === 'saving' ? 'Saving' : 'Income'}
              </span>
            </span>
            <button className="danger small" onClick={() => remove(m.id)} aria-label={`Delete ${m.label}`}>✕</button>
          </li>
        ))}
      </ul>
      {state.money.length === 0 && <p className="muted">No entries yet. Log your first income, expense or saving.</p>}
    </section>
  )
}

function Review({ state, setState, today }) {
  const existing = state.checkins[today] || { mood: 3, energy: 3, note: '' }
  const [form, setForm] = useState(existing)
  const [saved, setSaved] = useState(!!state.checkins[today])

  const save = (e) => {
    e.preventDefault()
    setState((s) => ({ ...s, checkins: { ...s.checkins, [today]: form } }))
    setSaved(true)
  }

  const history = Object.entries(state.checkins).sort().reverse().slice(0, 14)

  return (
    <section className="card">
      <h2>Daily check-in</h2>
      <form className="form single" onSubmit={save}>
        <label className="field">Mood: {form.mood}/5
          <input type="range" min="1" max="5" value={form.mood}
            onChange={(e) => { setForm({ ...form, mood: Number(e.target.value) }); setSaved(false) }} />
        </label>
        <label className="field">Energy: {form.energy}/5
          <input type="range" min="1" max="5" value={form.energy}
            onChange={(e) => { setForm({ ...form, energy: Number(e.target.value) }); setSaved(false) }} />
        </label>
        <textarea placeholder="One honest line about today…" rows="3" value={form.note}
          onChange={(e) => { setForm({ ...form, note: e.target.value }); setSaved(false) }} />
        <button className="primary" type="submit">{saved ? 'Update check-in' : 'Save check-in'}</button>
      </form>
      {history.length > 0 && (
        <>
          <h3>Recent days</h3>
          <ul className="history">
            {history.map(([date, c]) => (
              <li key={date}>
                <strong>{date}</strong> · mood {c.mood}/5 · energy {c.energy}/5
                {c.note && <div className="muted">{c.note}</div>}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
