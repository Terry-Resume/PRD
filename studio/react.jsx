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

const Grid = () => (
  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="currentColor">
    <rect x="1" y="1" width="7" height="7" rx="2" /><rect x="10" y="1" width="7" height="7" rx="2" />
    <rect x="1" y="10" width="7" height="7" rx="2" /><rect x="10" y="10" width="7" height="7" rx="2" />
  </svg>
)

export function SuiteBar({ app }) {
  const tool = getTool(app)
  const [open, setOpen] = useState(false)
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

  const elsewhere = activity.find(a => a.app !== app)
  const startOver = () => {
    if (window.confirm('Put the sample data back to its starting point in all twelve apps? Your changes will be lost.')) { reset(); window.location.reload() }
  }

  return (
    <div className="sr-shell" ref={root}>
      <header className="sr-bar">
        <button ref={toggle} type="button" className="sr-btn sr-switch" aria-expanded={open} aria-controls="sr-menu" onClick={() => setOpen(o => !o)}>
          <Grid /><span>{tool.name}</span>
        </button>
        <span className="sr-studio">{STUDIO.name}</span>
        <span className="sr-space" />
        {elsewhere && (
          <button type="button" className="sr-btn sr-latest" onClick={() => setOpen(o => !o)}>
            Updated from {getTool(elsewhere.app)?.name ?? 'the studio'} {ago(elsewhere.at)}
          </button>
        )}
      </header>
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
