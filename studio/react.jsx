// React pieces every app uses: the top bar, the app switcher and data hooks.
import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { AREAS, STUDIO, TOOLS, getTool, toolUrl } from './org.js'
import { read, reset, setApp, subscribe, write } from './store.js'
import { installApi } from './api.js'
import './shell.css'

installApi()

/** Live view of a shared collection: `const [people, setPeople] = useCollection('people')` */
export function useCollection(name) {
  const value = useSyncExternalStore(useCallback(fn => subscribe(name, fn), [name]), () => read(name), () => read(name))
  const set = useCallback((next, note) => write(name, next, note), [name])
  return [value, set]
}

export const apiFetch = (url, init) => window.fetch(url, init)
export const useSession = () => ({ demo: true, role: 'super_admin', user: { id: 'ceo', name: STUDIO.founder } })

function ago(at) {
  const m = Math.max(0, Math.round((Date.now() - new Date(at)) / 60000))
  if (m < 1) return 'just now'
  if (m < 60) return `${m} min ago`
  if (m < 1440) return `${Math.round(m / 60)} hr ago`
  return m < 2880 ? 'yesterday' : `${Math.round(m / 1440)} days ago`
}

// The tour: what the suite is, how the apps feed each other, and a three-step demo.
const TOUR_SEEN = 'lantern:tour-seen'
const seenTour = () => { try { return localStorage.getItem(TOUR_SEEN) === '1' } catch { return true } }
const markTour = () => { try { localStorage.setItem(TOUR_SEEN, '1') } catch { /* blocked */ } }

const TOUR_STEPS = [
  ['hr', '#/hiring', 'In People, open Hiring and move any candidate to Hired.'],
  ['pm', '', 'In Projects, the new hire is on their game’s team and can take tickets.'],
  ['calendar', '', 'In Calendar, choose Book a meeting: they are in the guest list.'],
]
const FLOWS = [
  ['People', 'Projects, Calendar, Documents', 'New hires join a game team and the guest list; signed agreements are filed'],
  ['Projects', 'Calendar, Analytics, People', 'Ticket due dates, sprint rows and each person’s workload'],
  ['Finance', 'Projects, Analytics', 'Sprint cost for the burndown; transactions for charts'],
  ['Social', 'Video, Analytics', 'Items in editing become edit plans; post numbers feed charts'],
  ['Calendar', 'Assistant', 'Booked meetings appear next to action items'],
  ['Legal, AI quality', 'Documents, Assistant', 'Reviews are saved as documents; next steps become action items'],
]

function Tour({ onClose }) {
  const close = useRef(null)
  useEffect(() => { close.current?.focus() }, [])
  return (
    <div className="sr-tour" id="sr-tour" role="region" aria-label="How these apps connect">
      <div className="sr-tour-head">
        <h2>Twelve apps, one studio</h2>
        <button ref={close} type="button" className="sr-reset" onClick={onClose}>Close</button>
      </div>
      <p className="sr-tour-lead">
        These apps run {STUDIO.name}, a fictional game studio. They share one set of data in your browser,
        so a change in one app shows up in the others. There is no server and no sign-in.
      </p>
      <div className="sr-tour-cols">
        <section>
          <h3>Try it in three steps</h3>
          <ol className="sr-steps">
            {TOUR_STEPS.map(([id, hash, text]) => (
              <li key={id}><span>{text}</span><a href={toolUrl(id) + hash}>Open {getTool(id).name}</a></li>
            ))}
          </ol>
          <h3>Start with these</h3>
          <p className="sr-tour-note">
            <a href={toolUrl('pm')}>Projects</a> for planning, <a href={toolUrl('finance')}>Finance</a> for burn and runway,
            and <a href={toolUrl('evals')}>AI quality</a> for deciding whether an AI feature is ready to ship.
          </p>
        </section>
        <section>
          <h3>What feeds what</h3>
          <table className="sr-flows">
            <thead><tr><th scope="col">From</th><th scope="col">To</th><th scope="col">What moves</th></tr></thead>
            <tbody>{FLOWS.map(([from, to, what]) => <tr key={from}><td>{from}</td><td>{to}</td><td>{what}</td></tr>)}</tbody>
          </table>
        </section>
      </div>
      <p className="sr-tour-note">
        Built by Terry Teng as a product management portfolio. Each app’s README explains the problem, the decisions
        behind it and how success would be measured. <a href="https://github.com/Terry-Resume">Source on GitHub</a>.
      </p>
    </div>
  )
}

const Grid = () => (
  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="currentColor">
    <rect x="1" y="1" width="7" height="7" rx="2" /><rect x="10" y="1" width="7" height="7" rx="2" />
    <rect x="1" y="10" width="7" height="7" rx="2" /><rect x="10" y="10" width="7" height="7" rx="2" />
  </svg>
)

export function SuiteBar({ app }) {
  const tool = getTool(app)
  const [open, setOpen] = useState(false)
  const [tour, setTour] = useState(false)
  const [banner, setBanner] = useState(() => !seenTour())
  const [activity] = useCollection('activity')
  const [, tick] = useState(0)
  const root = useRef(null)
  const toggle = useRef(null)

  useEffect(() => { const t = setInterval(() => tick(n => n + 1), 60000); return () => clearInterval(t) }, [])
  useEffect(() => {
    if (!open) return
    const key = e => { if (e.key === 'Escape') { setOpen(false); toggle.current?.focus() } }
    const down = e => { if (!root.current?.contains(e.target)) setOpen(false) }
    document.addEventListener('keydown', key)
    document.addEventListener('mousedown', down)
    return () => { document.removeEventListener('keydown', key); document.removeEventListener('mousedown', down) }
  }, [open])

  useEffect(() => {
    if (!tour) return
    const key = e => { if (e.key === 'Escape') setTour(false) }
    document.addEventListener('keydown', key)
    return () => document.removeEventListener('keydown', key)
  }, [tour])
  const openTour = () => { setOpen(false); setTour(t => !t); setBanner(false); markTour() }
  const dismiss = () => { setBanner(false); markTour() }

  const elsewhere = activity.find(a => a.app !== app)
  const startOver = () => {
    if (window.confirm('Put the sample data back to its starting point in all twelve apps? Your changes will be lost.')) { reset(); window.location.reload() }
  }

  return (
    <div className="sr-shell" ref={root}>
      <header className="sr-bar">
        <button ref={toggle} type="button" className="sr-btn sr-switch" aria-expanded={open} aria-controls="sr-menu" onClick={() => { setTour(false); setOpen(o => !o) }}>
          <Grid /><span>{tool.name}</span>
        </button>
        <span className="sr-studio">{STUDIO.name}</span>
        <span className="sr-space" />
        {elsewhere && (
          <button type="button" className="sr-btn sr-latest" onClick={() => setOpen(o => !o)}>
            Updated from {getTool(elsewhere.app)?.name ?? 'the studio'} {ago(elsewhere.at)}
          </button>
        )}
        <button type="button" className="sr-btn sr-tour-btn" aria-expanded={tour} aria-controls="sr-tour" onClick={openTour}>How these apps connect</button>
      </header>
      {banner && !tour && !open && (
        <div className="sr-banner" role="note">
          <span>New here? These 12 apps share one set of data. See how in a 2-minute tour.</span>
          <button type="button" className="sr-banner-go" onClick={openTour}>Take the tour</button>
          <button type="button" className="sr-banner-x" aria-label="Dismiss" onClick={dismiss}>×</button>
        </div>
      )}
      {tour && <Tour onClose={() => setTour(false)} />}
      {open && (
        <div className="sr-menu" id="sr-menu">
          <nav className="sr-areas" aria-label="Studio apps">
            {Object.entries(AREAS).map(([area, color]) => (
              <section key={area} style={{ background: color }}>
                <h2>{area}</h2>
                {TOOLS.filter(t => t.area === area).map(t => (
                  <a key={t.id} href={toolUrl(t.id)} aria-current={t.id === app ? 'page' : undefined}><b>{t.name}</b><span>{t.desc}</span></a>
                ))}
              </section>
            ))}
          </nav>
          <div className="sr-recent">
            <h2>Latest changes across the studio</h2>
            <ul>
              {activity.slice(0, 5).map(a => {
                const from = getTool(a.app)
                return <li key={a.id}><span>{a.text}</span><time dateTime={a.at}>{ago(a.at)}</time><b style={{ background: AREAS[from?.area] ?? '#56607E' }}>{from?.name ?? 'Studio'}</b></li>
              })}
            </ul>
            <p>This is a fictional studio. Changes you make are saved in this browser and shared by all twelve apps.</p>
            <button type="button" className="sr-reset" onClick={startOver}>Reset sample data</button>
          </div>
        </div>
      )}
    </div>
  )
}

/** Wraps an app in the shared frame. */
export function StudioShell({ app, children }) {
  const tool = getTool(app)
  setApp({ id: app, name: tool.name })
  return (
    <div className={`sr-root sr-app-${app}`} style={{ '--area': AREAS[tool.area] }}>
      <SuiteBar app={app} />
      <div className="sr-view">{children}</div>
    </div>
  )
}
