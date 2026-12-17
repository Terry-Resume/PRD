import { TEAM } from './people.js'

export const STUDIO = { name: 'Lantern Row Games', founder: 'Maren Sato', location: 'Oakland, CA', fictional: true }

export const GAMES = [
  { id: 'ember-coast', name: 'Ember Coast', code: 'EC', pitch: 'A lantern-lit action adventure along a drowned shoreline' },
  { id: 'deepwell', name: 'Deepwell', code: 'DW', pitch: 'A descending dungeon crawler where the map rebuilds itself' },
  { id: 'closing-shift', name: 'Closing Shift', code: 'CS', pitch: 'A comedy cleanup game set after the villains go home' },
]
export const gameName = id => GAMES.find(g => g.id === id)?.name ?? (id === 'studio' ? 'Studio' : id)

export const TEAMS = [
  { id: 'studio', label: 'General Studio', color: 'purple', icon: '◈', desc: 'Studio ops, UI/UX, audio and marketing, shared by all three games' },
  { id: 'ember-coast', label: 'Ember Coast', color: 'teal', icon: '◐', desc: 'Art, design and engineering for Ember Coast' },
  { id: 'deepwell', label: 'Deepwell', color: 'blue', icon: '◉', desc: 'Art, design and engineering for Deepwell' },
  { id: 'closing-shift', label: 'Closing Shift', color: 'amber', icon: '◎', desc: 'Art, design and engineering for Closing Shift' },
]

export const FORMER_MEMBERS = [
  { id: 'des-FRM', name: 'Corin Vale', initials: 'CV', dept: 'design', type: 'revenue-share', status: 'former', location: 'Remote', role: 'Game Designer', team: 'deepwell', email: 'corin.vale@lanternrow.example', timezone: 'EST' },
]

const DEPT_GROUP = { executive: 'grp-exec', design: 'grp-design', engineering: 'grp-eng', art: 'grp-art', uiux: 'grp-ux', audio: 'grp-audio' }
const LEADS = [
  ['exec', 'Executive', 'executive', [['exec-001']]],
  ['design', 'Design', 'design', [['des-001', 'des-002', 'des-003', 'des-004'], ['des-005', 'des-006', 'des-007'], ['des-008']]],
  ['eng', 'Engineering', 'engineering', [['eng-001'], ['eng-002'], ['eng-003'], ['eng-004']]],
  ['art', 'Art', 'art', [['art-001', 'art-002', 'art-003', 'art-004', 'art-005'], ['art-006', 'art-007', 'art-008', 'art-009', 'art-010'], ['art-011', 'art-012', 'art-013', 'art-014', 'art-015']]],
  ['ux', 'UI/UX', 'uiux', [['ux-001', 'ux-002', 'ux-003', 'ux-004']]],
  ['audio', 'Audio and voice', 'audio', [['aud-001'], ['aud-002'], ['aud-003'], ['aud-004'], ['aud-005'], ['aud-006']]],
]

/** The reporting tree for a roster. New joiners appear under their department. */
export function orgFor(people) {
  const node = id => { const m = people.find(p => p.id === id); return m ? { id, name: m.name, role: m.role, color: m.dept, ...(m.type === 'intern' ? { intern: true } : {}) } : { id, name: '', role: '', color: 'vacant' } }
  return {
    ...node('ceo'),
    children: LEADS.map(([key, name, color, leads]) => {
      const id = `grp-${key}`
      const joiners = people.filter(p => p.joinedInDemo && DEPT_GROUP[p.dept] === id).map(p => node(p.id))
      return { id, name, isGroup: true, color, children: [...leads.map(([lead, ...reports]) => ({ ...node(lead), ...(reports.length ? { children: reports.map(node) } : {}) })), ...joiners] }
    }),
  }
}

// Every app in the suite. `repo` is also its path on the shared site.
export const TOOLS = [
  { id: 'pm', name: 'Projects', area: 'Plan', repo: 'PM-Tool', desc: 'Roadmaps, sprints and tickets' },
  { id: 'calendar', name: 'Calendar', area: 'Plan', repo: 'Calendar-Scheduler', desc: 'Meetings and availability' },
  { id: 'docs', name: 'Documents', area: 'Plan', repo: 'Document-Repo', desc: 'Design docs and policies' },
  { id: 'hr', name: 'People', area: 'People', repo: 'HR-Tool', desc: 'Roster, hiring, onboarding' },
  { id: 'ea', name: 'Assistant', area: 'People', repo: 'Executive-Assistant', desc: 'Action items and notes' },
  { id: 'jobs', name: 'Job search', area: 'People', repo: 'Job-Agent', desc: 'Openings and applications' },
  { id: 'video', name: 'Video', area: 'Make', repo: 'Video-Editor', desc: 'Edit plans and exports' },
  { id: 'social', name: 'Social', area: 'Make', repo: 'Social-Media-Dash', desc: 'Posts, comments and reach' },
  { id: 'finance', name: 'Finance', area: 'Decide', repo: 'burnrate-finance', desc: 'Burn, runway and budget' },
  { id: 'analytics', name: 'Analytics', area: 'Decide', repo: 'prism-analytics', desc: 'Charts and reports' },
  { id: 'evals', name: 'AI quality', area: 'Decide', repo: 'PRD', desc: 'Tests before shipping' },
  { id: 'legal', name: 'Legal', area: 'Decide', repo: 'Legal-Agent', desc: 'Contract reviews' },
]
export const AREAS = { Plan: '#2747C9', People: '#0A6C74', Make: '#B4326A', Decide: '#85560A' }
export const getTool = id => TOOLS.find(t => t.id === id)
export const toolUrl = id => `/${getTool(id)?.repo ?? 'PM-Tool'}/`
