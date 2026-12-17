// The studio's shared data.
//
// All twelve apps are served from one site, so they share this browser's
// storage. Each collection is one JSON document under `lantern:<name>`. Writing
// one notifies this tab and every other open tab, so an edit made in Projects
// shows up in Calendar straight away. Nothing is sent to a server: each visitor
// has a private copy that starts from the same fictional seed.
import { SEEDS } from './seeds.js'

const PREFIX = 'lantern:'
const VERSION = '1'
const listeners = new Map()
const cache = new Map()
const memory = new Map() // used when the browser blocks storage

const storage = {
  get(k) { try { return localStorage.getItem(k) ?? memory.get(k) ?? null } catch { return memory.get(k) ?? null } },
  set(k, v) { memory.set(k, v); try { localStorage.setItem(k, v) } catch { /* blocked or full: this tab still works */ } },
  del(k) { memory.delete(k); try { localStorage.removeItem(k) } catch { /* blocked */ } },
}

if (storage.get(PREFIX + 'version') !== VERSION) {
  for (const name of Object.keys(SEEDS)) storage.del(PREFIX + name)
  storage.set(PREFIX + 'version', VERSION)
}

let app = { id: 'studio', name: 'Studio' }
export const setApp = next => { app = next }
export const currentApp = () => app

export function read(name) {
  const raw = storage.get(PREFIX + name)
  const hit = cache.get(name)
  if (raw !== null && hit && hit.raw === raw) return hit.value
  if (raw !== null) {
    try {
      const value = JSON.parse(raw)
      cache.set(name, { raw, value })
      return value
    } catch { /* damaged: fall through and reseed */ }
  }
  if (!SEEDS[name]) throw new Error(`Unknown collection "${name}"`)
  return put(name, SEEDS[name]())
}

function put(name, value) {
  const raw = JSON.stringify(value)
  storage.set(PREFIX + name, raw)
  const clean = JSON.parse(raw)
  cache.set(name, { raw, value: clean })
  return clean
}

const emit = name => listeners.get(name)?.forEach(fn => fn())

/** Save a collection. `note` is a sentence for the shared activity list. */
export function write(name, next, note) {
  const prev = read(name)
  const value = typeof next === 'function' ? next(prev) : next
  if (value === prev) return prev
  const saved = put(name, value)
  REACTIONS[name]?.(saved, prev)
  if (note) log(note)
  emit(name)
  return saved
}

export function log(text) {
  const entry = { id: uid('log'), at: new Date().toISOString(), app: app.id, text }
  put('activity', [entry, ...read('activity')].slice(0, 60))
  emit('activity')
}

export function subscribe(name, fn) {
  if (!listeners.has(name)) listeners.set(name, new Set())
  listeners.get(name).add(fn)
  return () => listeners.get(name).delete(fn)
}

/** Put every collection back to the fictional starting point. */
export function reset() {
  for (const name of Object.keys(SEEDS)) { storage.del(PREFIX + name); cache.delete(name) }
  for (const name of Object.keys(SEEDS)) emit(name)
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', e => {
    if (e.key === null) { cache.clear(); listeners.forEach((_, name) => emit(name)) }
    else if (e.key.startsWith(PREFIX)) emit(e.key.slice(PREFIX.length))
  })
}

export const uid = (p = 'id') => `${p}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`
export const collections = () => Object.keys(SEEDS)

// When one collection changes, keep the copies that other apps rely on in step.
const COLORS = ['#2F5BEA', '#7A5AF8', '#0E9384', '#C98A12', '#C8453B', '#3F7D20', '#B4467D', '#4B5B6E']
const REACTIONS = {
  // A roster change reaches the project teams: renames, new roles, joiners and leavers.
  people(people) {
    const byId = new Map(people.map(p => [p.id, p]))
    const ws = read('workspace')
    const projects = Object.fromEntries(Object.entries(ws.projects).map(([id, project]) => {
      const members = project.members
        .filter(m => byId.get(m.id)?.status !== 'former')
        .map(m => (byId.has(m.id) ? { ...m, name: byId.get(m.id).name, role: byId.get(m.id).role } : m))
      for (const p of people) {
        if (p.team === id && p.joinedInDemo && p.status !== 'former' && !members.some(m => m.id === p.id)) {
          members.push({ id: p.id, name: p.name, role: p.role, capacity: p.capacity ?? 5, color: COLORS[members.length % COLORS.length], timeOff: {} })
        }
      }
      return [id, { ...project, members }]
    }))
    put('workspace', { ...ws, projects })
    emit('workspace')
  },
}
