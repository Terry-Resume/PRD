// The suite's API. It answers the same requests a server would, from the shared
// store, so each app keeps using ordinary `fetch('/api/…')` calls.
//
//   GET    /api/studio                     list the collections
//   GET    /api/studio/:collection         read one
//   GET    /api/studio/:collection/:id     read one record
//   POST   /api/studio/:collection         add a record
//   PATCH  /api/studio/:collection/:id     change a record
//   DELETE /api/studio/:collection/:id     remove a record
//
// Apps add their own routes with `routes({ 'GET /api/thing/:id': handler })`.
import { collections, currentApp, log, read, uid, write } from './store.js'
import { sprintCost, computeSummary, cashProjection, budgetVsActual, datasets, DATASET_NAMES, todayISO } from './finance.js'
import { STUDIO } from './org.js'

const table = []

export class ApiError extends Error {
  constructor(status, message) { super(message); this.status = status }
}
const missing = what => { throw new ApiError(404, `${what} not found`) }

/** Register handlers. A handler gets { params, query, body } and returns JSON data. */
export function routes(map) {
  for (const [key, handler] of Object.entries(map)) {
    const [method, path] = key.split(' ')
    const names = []
    const source = path.replace(/:([a-zA-Z]+)/g, (_, n) => { names.push(n); return '([^/]+)' })
    table.unshift({ method, re: new RegExp(`^${source}/?$`), names, handler })
  }
}

/** Call the API directly: `await api('PATCH', '/api/studio/actions/act-1', { status: 'done' })` */
export async function api(method, url, body) {
  const { pathname, searchParams } = new URL(url, 'http://studio')
  for (const r of table) {
    if (r.method !== method) continue
    const m = r.re.exec(pathname)
    if (!m) continue
    const params = Object.fromEntries(r.names.map((n, i) => [n, decodeURIComponent(m[i + 1])]))
    return (await r.handler({ params, query: Object.fromEntries(searchParams), body: body ?? {} })) ?? { ok: true }
  }
  throw new ApiError(404, `No route for ${method} ${pathname}`)
}

let installed = false
/** Answer same-site `/api/…` requests in the browser. Everything else goes to the network as usual. */
export function installApi() {
  if (installed || typeof window === 'undefined') return
  installed = true
  const network = window.fetch.bind(window)
  window.fetch = async (input, init = {}) => {
    const url = new URL(typeof input === 'string' || input instanceof URL ? input : input.url, window.location.href)
    if (url.origin !== window.location.origin || !url.pathname.startsWith('/api/')) return network(input, init)
    let body
    try { body = init.body ? JSON.parse(init.body) : undefined } catch { body = init.body }
    const reply = (status, data) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } })
    try {
      return reply(200, await api((init.method || 'GET').toUpperCase(), url.pathname + url.search, body))
    } catch (err) {
      if (!(err instanceof ApiError)) console.error(err)
      return reply(err.status || 500, { error: err.message })
    }
  }
}

// ── Generic access to any list collection ───────────────────────────────────
const list = name => {
  if (!collections().includes(name)) missing(`Collection "${name}"`)
  return read(name)
}
const rows = name => { const v = list(name); if (!Array.isArray(v)) throw new ApiError(400, `"${name}" is a document, not a list`); return v }

// ── Finance, shared by Finance, Projects and Analytics ──────────────────────
/** Finance data with sprint dates taken from Projects, so the two always agree. */
export function financeData() {
  const data = read('finance')
  const planned = Object.values(read('workspace').projects).flatMap(p => p.sprints.map(s => ({ id: s.id, name: s.name, start: s.start, end: s.end, project: p.name, source: 'projects' })))
  const manual = (data.sprints || []).filter(s => s.source === 'manual')
  return { ...data, sprints: [...planned, ...manual].sort((a, b) => b.start.localeCompare(a.start)) }
}

/** Flat rows for charts: every ticket in every project. */
export function ticketRows() {
  return Object.values(read('workspace').projects).flatMap(p => Object.values(p.tickets).map(t => ({
    project: p.name, key: t.key, title: t.title, type: t.type, status: t.status, priority: t.priority, points: t.points,
    assignee: p.members.find(m => m.id === t.assignee)?.name ?? 'Unassigned', sprint: p.sprints.find(s => s.id === t.sprintId)?.name ?? 'None',
    created: t.createdAt.slice(0, 10), due: t.due, done: t.doneAt,
  })))
}

routes({
  'GET /api/studio': () => ({ studio: STUDIO, collections: collections() }),
  'GET /api/studio/:collection': ({ params }) => list(params.collection),
  'GET /api/studio/:collection/:id': ({ params }) => rows(params.collection).find(r => r.id === params.id) ?? missing('Record'),
  'POST /api/studio/:collection': ({ params, body }) => {
    rows(params.collection)
    const record = { id: uid(params.collection.slice(0, 3)), ...body }
    write(params.collection, all => [record, ...all], `Added to ${params.collection}`)
    return record
  },
  'PATCH /api/studio/:collection/:id': ({ params, body }) => {
    if (!rows(params.collection).some(r => r.id === params.id)) missing('Record')
    write(params.collection, all => all.map(r => (r.id === params.id ? { ...r, ...body, id: r.id } : r)), `Updated ${params.collection}`)
    return rows(params.collection).find(r => r.id === params.id)
  },
  'DELETE /api/studio/:collection/:id': ({ params }) => {
    write(params.collection, rows(params.collection).filter(r => r.id !== params.id), `Removed from ${params.collection}`)
  },

  'GET /api/ping': () => ({ ok: true, service: 'studio' }),
  'GET /api/health': () => ({ ok: true, demo: true }),
  'GET /api/team': () => { const members = read('people').filter(p => p.status !== 'former'); return { studio: STUDIO.name, memberCount: members.length, members } },

  // Action items, shared by Assistant, People and Legal
  'GET /api/actions': ({ query: q }) => read('actions').filter(a => (!q.areaTag || a.areaTag === q.areaTag) && (!q.priority || a.priority === q.priority) && (!q.status || a.status === q.status) && (!q.owner || a.owner?.toLowerCase().includes(q.owner.toLowerCase()))),
  'POST /api/actions': ({ body }) => {
    if (!body.task?.trim()) throw new ApiError(400, 'An action needs a task')
    const now = new Date().toISOString()
    const item = { owner: STUDIO.founder, dueDate: '', areaTag: 'overall', priority: 'normal', status: 'open', notes: '', createdAt: now, updatedAt: now, ...body, id: body.id || uid('act') }
    write('actions', all => [item, ...all.filter(a => a.id !== item.id)], `Added “${item.task}”`)
    return item
  },
  'POST /api/actions/batch': ({ body }) => {
    const now = new Date().toISOString()
    const items = (body.actions || []).map(a => ({ status: 'open', priority: 'normal', areaTag: 'overall', owner: '', dueDate: '', createdAt: now, updatedAt: now, ...a, id: a.id || uid('act') }))
    const ids = new Set(items.map(a => a.id))
    write('actions', all => [...items, ...all.filter(a => !ids.has(a.id))], `Added ${items.length} action items`)
    return items
  },
  'PATCH /api/actions/:id': ({ params, body }) => {
    const found = read('actions').find(a => a.id === params.id) ?? missing('Action')
    const next = { ...found, ...body, id: found.id, updatedAt: new Date().toISOString() }
    write('actions', all => all.map(a => (a.id === found.id ? next : a)), body.status === 'done' ? `Finished “${found.task}”` : `Updated “${found.task}”`)
    return next
  },
  'DELETE /api/actions/:id': ({ params }) => {
    const found = read('actions').find(a => a.id === params.id) ?? missing('Action')
    write('actions', all => all.filter(a => a.id !== found.id), `Removed “${found.task}”`)
  },

  'GET /api/data': () => ({ ...financeData(), backend: 'studio' }),
  'PUT /api/data': ({ body }) => { const { backend, ...data } = body; write('finance', data, currentApp().id === 'finance' ? 'Changed the budget or transactions' : undefined); return { ok: true, backend: 'studio' } },
  'GET /api/finance': ({ query: q }) => {
    const data = financeData()
    const asOf = q.asOf || todayISO()
    const project = q.project && q.project !== 'All' ? q.project : undefined
    const month = asOf.slice(0, 7)
    switch (q.view || 'summary') {
      case 'summary': return computeSummary(data, { asOf, project })
      case 'projection': return { rows: cashProjection(data, { asOf, months: Math.min(36, Number(q.months) || 12) }) }
      case 'budget-vs-actual': return budgetVsActual(data, { from: q.from || month, to: q.to || q.from || month, groupBy: q.groupBy || 'category', project })
      case 'sprint-cost':
        if (!q.start || !q.end) throw new ApiError(400, 'start and end are required as YYYY-MM-DD')
        return sprintCost(data, { start: q.start, end: q.end, project, asOf })
      case 'dataset':
        if (!DATASET_NAMES.includes(q.name)) throw new ApiError(400, `name must be one of ${DATASET_NAMES.join(', ')}`)
        return { name: q.name, rows: datasets(data, q.name) }
      default: throw new ApiError(400, 'Unknown view')
    }
  },
  'GET /api/tickets-flat': () => ({ rows: ticketRows() }),
})

export { log }
