// Fictional starting data for every shared collection. Dates are relative to
// today so sprints, meetings and forecasts always look current.
import { TEAM } from './people.js'
import { FORMER_MEMBERS } from './org.js'
import { buildSeed as financeSeed } from './seed-finance.js'
import { buildWorkspace } from './seed-projects.js'
import { contentSeed, marketingSeed, postSeed } from './seed-social.js'
import docs from './seed-docs.js'

const DAY = 864e5
const pad = n => String(n).padStart(2, '0')
export const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const day = n => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d) }
const stamp = n => new Date(Date.now() + n * DAY).toISOString()
/** The nth working day from today, so meetings never land on a weekend. */
const workday = n => { const d = new Date(); let left = n; while (left > 0 || d.getDay() % 6 === 0) { d.setDate(d.getDate() + 1); if (d.getDay() % 6) left-- } return iso(d) }
const who = id => TEAM.find(p => p.id === id)

const action = (n, task, owner, dueIn, areaTag, priority, status = 'open', notes = '') => ({ id: `act-${n}`, task, owner: who(owner).name, dueDate: day(dueIn), areaTag, priority, status, notes, createdAt: stamp(-6), updatedAt: stamp(-2) })
const meeting = (n, title, organizer, d, h, m, eh, em, invitees, description = '') => ({
  id: `mtg-${n}`, title, organizer_id: organizer, description, date: workday(d), start_hour: h, start_minute: m, end_hour: eh, end_minute: em, created_at: stamp(-3),
  meeting_invites: invitees.map((id, i) => ({ id: `inv-${n}-${i}`, user_id: id, display_name: who(id).name, status: i % 3 ? 'accepted' : 'pending' })),
})

export const SEEDS = {
  people: () => [...TEAM, ...FORMER_MEMBERS].map(p => ({ ...p })),
  workspace: buildWorkspace,
  finance: () => financeSeed(),

  actions: () => [
    action(1, 'Book the playtest room for the Ember Coast build', 'exec-001', 2, 'ember-coast', 'urgent'),
    action(2, 'Decide whether the assist toggle ships in the playtest', 'des-001', 1, 'ember-coast', 'decision'),
    action(3, 'Send the animation contractor agreement for signature', 'ceo', 3, 'overall', 'urgent', 'in-progress'),
    action(4, 'Refresh the store page screenshots', 'ux-003', 6, 'social', 'normal'),
    action(5, 'Agree audio drop dates with the sound team', 'aud-001', 5, 'ember-coast', 'normal'),
    action(6, 'Fix the broken press kit link on the website', 'ux-002', 4, 'web', 'normal', 'in-progress'),
    action(7, 'Review Deepwell room generator pacing', 'des-005', 7, 'deepwell', 'normal'),
    action(8, 'Fill the 2D animator role', 'exec-001', 14, 'overall', 'decision'),
    action(9, 'Sign off the Closing Shift mop physics', 'eng-003', -1, 'closing-shift', 'urgent'),
    action(10, 'Post the November devlog', 'ux-003', -3, 'social', 'normal', 'done'),
  ],
  notes: () => [
    { id: 'note-1', type: 'studio-sync', date: day(-2), content: 'Playtest build is the only goal this sprint.\n\n- Anselm is the single point of failure on the boss fight\n- Marisol to confirm ten outside playtesters\n- Finance flagged contractor spend running over plan', createdAt: stamp(-2), updatedAt: stamp(-2) },
    { id: 'note-2', type: 'team-sync', team: 'deepwell', date: day(-1), content: 'Room generator is fun for twenty minutes, then repeats. Wren will try weighted room pools.', createdAt: stamp(-1), updatedAt: stamp(-1) },
  ],

  meetings: () => [
    meeting(1, 'Studio sync', 'ceo', 0, 10, 0, 10, 45, ['des-001', 'des-005', 'des-008', 'eng-001', 'art-001'], 'Progress across all three games'),
    meeting(2, 'Ember Coast playtest readiness', 'des-001', 1, 13, 0, 14, 0, ['ceo', 'eng-001', 'art-001', 'des-002']),
    meeting(3, 'Deepwell design review', 'des-005', 2, 11, 0, 12, 0, ['ceo', 'eng-002', 'des-006', 'des-007']),
    meeting(4, 'Trailer feedback', 'exec-001', 3, 15, 30, 16, 0, ['ceo', 'ux-003', 'art-001']),
    meeting(5, 'Lead sync', 'ceo', 5, 9, 30, 10, 15, ['des-001', 'des-005', 'des-008', 'eng-001', 'eng-002', 'art-001']),
  ],
  events: () => [
    { id: 'evt-1', user_id: 'des-001', title: 'Dentist', date: workday(2), start_hour: 14, end_hour: 15, created_at: stamp(-4) },
    { id: 'evt-2', user_id: 'des-001', title: 'Focus time', date: workday(4), start_hour: 9, end_hour: 12, created_at: stamp(-4) },
  ],
  availability: () => TEAM.filter(p => p.type !== 'intern').map((p, i) => ({
    user_id: p.id, display_name: p.name, weekly_overrides: {}, busy_slots: [],
    available_slots: [0, 1, 2, 3, 4].flatMap(d => (d === i % 5 ? [] : Array.from({ length: 24 }, (_, q) => `${d}-${9 + (i % 3) + Math.floor(q / 4)}-${(q % 4) * 15}`))),
    updated_at: stamp(-1),
  })),
  personalTasks: () => [
    { id: 'pt-1', user_id: 'des-001', title: 'Read the Deepwell playtest notes', completed: false, priority: 'high', due_date: day(1), position: 0, created_at: stamp(-2), updated_at: stamp(-2) },
    { id: 'pt-2', user_id: 'des-001', title: 'Thank the festival organizers', completed: true, priority: 'low', due_date: day(-1), position: 1, created_at: stamp(-5), updated_at: stamp(-1) },
  ],

  documents: () => ({
    tax: docs.tax,
    docs: docs.docs.map(({ createdDaysAgo = 30, updatedDaysAgo = 7, ...d }) => ({ ...d, _id: d.id, createdAt: Date.now() - createdDaysAgo * DAY, updatedAt: Date.now() - updatedDaysAgo * DAY })),
  }),

  content: contentSeed,
  posts: postSeed,
  marketing: marketingSeed,
  videos: () => [],

  reviews: () => [],
  signing: () => [
    { id: 'sig-1', token: 'demo-sig-1', templateId: 'revenue-share', template: 'revenue-share', title: 'Revenue Share Agreement', recipient: { name: 'Remy Dufort', email: 'remy.dufort@lanternrow.example', role: 'Art Intern', dept: 'art', team: 'ember-coast' }, recipientName: 'Remy Dufort', recipientEmail: 'remy.dufort@lanternrow.example', role: 'Art Intern', status: 'signed', createdAt: stamp(-9), signedAt: stamp(-7), signerName: 'Remy Dufort' },
    { id: 'sig-2', token: 'demo-sig-2', templateId: 'ip-assignment', template: 'ip-assignment', title: 'IP Assignment Agreement', recipient: { name: 'Odalys Moreno', email: 'odalys.moreno@lanternrow.example', role: 'Engineer / Developer', dept: 'engineering', team: 'closing-shift' }, recipientName: 'Odalys Moreno', recipientEmail: 'odalys.moreno@lanternrow.example', role: 'Engineer / Developer', status: 'pending', createdAt: stamp(-2), signedAt: null },
  ],
  onboarding: () => [],

  // Open roles are published by People and listed in Job search.
  openings: () => [
    { id: 'role-001', title: '2D Animator', dept: 'art', team: 'ember-coast', stage: 'Actively Hiring', urgent: true, pay: 'Revenue share, 1.5% to 2.5%', location: 'Remote', posted: day(-12), summary: 'Frame-by-frame character animation for a lantern-lit action game. You would work with the lead artist on boss and enemy sets.' },
    { id: 'role-002', title: 'Producer', dept: 'executive', team: 'studio', stage: 'Screening', urgent: false, pay: '$95K to $120K', location: 'Remote (US)', posted: day(-5), summary: 'Run planning and delivery across three games, and own the weekly studio sync.' },
    { id: 'role-003', title: 'Gameplay Engineer', dept: 'engineering', team: 'deepwell', stage: 'Actively Hiring', urgent: false, pay: 'Revenue share, 2% to 3%', location: 'Remote', posted: day(-20), summary: 'Own the room generator and combat systems for a descending dungeon crawler.' },
  ],
  applications: () => [
    { id: 'app-1', roleId: 'role-001', company: 'Lantern Row Games', title: '2D Animator', candidate: 'Juno Albrecht', stage: 'Portfolio review', appliedOn: day(-8), notes: 'Strong boss animation reel', source: 'Referral' },
    { id: 'app-2', roleId: 'role-001', company: 'Lantern Row Games', title: '2D Animator', candidate: 'Theo Marchetti', stage: 'Applied', appliedOn: day(-3), notes: '', source: 'Job search' },
    { id: 'app-3', roleId: 'role-003', company: 'Lantern Row Games', title: 'Gameplay Engineer', candidate: 'Amara Quist', stage: 'Interview', appliedOn: day(-11), notes: 'Built a room generator for a jam game', source: 'Job search' },
  ],
  evals: () => null,
  chartReports: () => ({}),

  activity: () => [
    { id: 'log-1', at: stamp(-0.02), app: 'calendar', text: 'Idris Calloway booked “Ember Coast playtest readiness”' },
    { id: 'log-2', at: stamp(-0.1), app: 'ea', text: 'Added “Book the playtest room for the Ember Coast build”' },
    { id: 'log-3', at: stamp(-0.4), app: 'finance', text: 'Animation contractor spend passed its monthly plan' },
    { id: 'log-4', at: stamp(-1.1), app: 'hr', text: 'Remy Dufort signed the Revenue Share Agreement' },
  ],
}
