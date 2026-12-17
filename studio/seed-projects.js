// Three fictional game projects in the shape Projects (PM-Tool) stores them.
// Team members use roster ids, so a ticket assigned here is the same person
// everywhere else in the suite.
import { TEAM } from './people.js'

const DAY = 864e5
const pad = n => String(n).padStart(2, '0')
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const COLORS = ['#2F5BEA', '#7A5AF8', '#0E9384', '#C98A12', '#C8453B', '#3F7D20', '#B4467D', '#4B5B6E']

const EMBER = {
  id: 'ember-coast', key: 'EC', name: 'Ember Coast', desc: 'A lantern-lit action adventure along a drowned shoreline.',
  team: ['des-001', 'des-002', 'eng-001', 'art-001', 'art-002', 'art-003'],
  sprints: [['Sprint 1',-28,-15,'Prove the lantern: light, fuel and a walkable hub town.','closed',36,32],['Sprint 2',-14,-1,'Checkpoints, the first enemy, and the cellar.','closed',38,36],['Sprint 3',0,13,'Boss fight vertical slice, ready for the first playtest.','active',34,0],['Sprint 4',14,27,'Second enemy family and the foundry district.','planned',0,0]],
  milestones: [['Playtest build',12,'The vertical slice runs end to end and ten outside playtesters have it.'],['Alpha',56,'Act 1 and Act 2 are playable start to finish with placeholder audio.'],['Public demo',98,'A polished 30-minute demo for the store page.']],
  epics: [['Vertical slice: Act 1',-28,13,0,'Everything needed to hand a stranger a build.'],['Lantern combat',-14,56,1,'Light-as-weapon combat and the first two enemy families.'],['Polish and accessibility',14,98,2,'Audio hooks, accessibility options and store-page assets.']],
  tickets: [
   ['story','Lantern light radius and fuel mechanic','done','P1',8,2,1,0,-28,-20,{st:-28,done:-21}],
   ['story','Act 1 hub-town block-out','done','P1',5,0,0,0,-28,-22,{st:-28,done:-23}],
   ['task','Pixel tileset: ruined chapel','done','P2',5,5,0,0,-27,-19,{st:-27,done:-19}],
   ['task','Lamplighter idle and walk cycles','done','P2',5,4,0,0,-26,-18,{st:-26,done:-17}],
   ['bug','Camera jitters when crossing room seams','done','P1',3,2,0,0,-22,-19,{st:-22,done:-20,sev:'major'}],
   ['task','Art direction sheet: palette and light language','done','P2',3,3,0,0,-28,-24,{st:-28,done:-25}],
   ['story','Dialogue box and portrait frame','done','P3',3,1,0,0,-24,-18,{st:-24,done:-18}],
   ['story','Save and checkpoint system','done','P1',8,2,0,1,-14,-6,{st:-14,done:-7}],
   ['story','Enemy: Gloom Moth behavior','done','P1',5,1,1,1,-14,-8,{st:-14,done:-8}],
   ['task','Gloom Moth sprite and attack animation','done','P2',5,4,1,1,-13,-7,{st:-13,done:-6}],
   ['task','Pixel tileset: flooded cellar','done','P2',5,5,0,1,-14,-6,{st:-13,done:-5}],
   ['story','Act 1 puzzle: shuttered windows','done','P2',5,0,0,1,-12,-5,{st:-12,done:-4}],
   ['bug','Checkpoint restores wrong lantern fuel','done','P1',3,2,0,1,-8,-4,{st:-8,done:-5,sev:'major'}],
   ['task','Hub-town lighting pass','done','P3',3,3,0,1,-9,-3,{st:-9,done:-3}],
   ['task','Tutorial copy pass','done','P3',2,1,0,1,-6,-2,{st:-6,done:-2}],
   ['story','Hollow Warden boss: phase one','inprogress','P0',8,2,0,2,0,9,{st:0}],
   ['task','Hollow Warden concept and sprite sheet','review','P1',5,3,0,2,0,4,{st:0}],
   ['task','Warden attack animations','todo','P1',5,4,0,2,5,11,{deps:[16]}],
   ['story','Boss arena layout and pacing','done','P1',3,0,0,2,0,3,{st:0,done:0}],
   ['task','Playtest survey and metrics plan','todo','P2',3,0,0,2,4,10,{}],
   ['story','Gloom Moth swarm variant','inprogress','P2',5,1,1,2,0,8,{st:0}],
   ['task','Pixel tileset: boss arena','todo','P2',5,5,0,2,1,9,{}],
   ['story','Boss reward: lantern upgrade choice','todo','P2',5,0,1,3,14,22,{}],
   ['story','Second enemy family: Ember Hounds','todo','P1',8,2,1,3,14,26,{}],
   ['task','Ember Hound sprites and animations','todo','P2',5,4,1,3,16,26,{deps:[23]}],
   ['task','Act 2 tileset: foundry','todo','P2',5,5,1,3,14,24,{}],
   ['story','Settings menu and key remapping','todo','P3',5,1,2,3,18,27,{}],
   ['story','Ambient soundscape hooks','backlog','P2',5,null,2,null,null,null,{}],
   ['task','Localization-ready string tables','backlog','P3',3,null,2,null,null,null,{}],
   ['feature','Colour-blind safe light cues','backlog','P2',5,null,2,null,null,null,{votes:7}],
   ['task','Store page capsule art','backlog','P3',3,null,2,null,null,null,{}],
   ['feature','Photo mode','backlog','P3',5,null,null,null,null,null,{votes:4}],
   ['bug','Fuel gauge overlaps the minimap at 21:9','triage','P2',0,null,null,null,null,null,{sev:'minor',reporter:'Playtest feedback form'}],
   ['bug','Hub-town villager walks through the well','triage','P3',0,null,null,null,null,null,{sev:'trivial',reporter:'Internal QA'}],
   ['feature','Let players name their lantern','triage','P3',0,null,null,null,null,null,{votes:12,reporter:'Community survey'}],
  ],
  risks: [['risk','Boss difficulty spike drives playtester drop-off',2,3,'open',0,'Ship an assist toggle and watch the first-ten-minutes funnel.'],
   ['risk','One engineer carries the boss fight and the build pipeline',3,2,'mitigating',2,'Pull the pipeline task into Sprint 4 and pair on the boss.'],
   ['assumption','The playtest build fits a 1.5 GB download',1,2,'open',2,'Confirm texture budgets after the arena tileset lands.'],
   ['dependency','Boss audio stems arrive from the sound team before Alpha',2,2,'open',1,'Agree a drop date at the next cross-team sync.'],
   ['issue','Gloom Moth pathing stutters on low-end GPUs',2,2,'mitigating',2,'Profile on the minimum-spec machine; cap active moths at six.'],
   ['risk','Tileset licence unclear for the chapel set',1,2,'closed',null,'Replaced with in-house tiles.']
  ],
}

const DEEPWELL = {
  id: 'deepwell', key: 'DW', name: 'Deepwell', desc: 'A descending dungeon crawler where the map rebuilds itself.',
  team: ['des-005', 'des-006', 'des-007', 'eng-002', 'art-006', 'art-007'],
  sprints: [['Sprint 1', -28, -15, 'One floor you can finish.', 'closed', 26, 24], ['Sprint 2', -14, -1, 'Rooms that snap together without seams.', 'closed', 28, 23], ['Sprint 3', 0, 13, 'Three floors with a working difficulty curve.', 'active', 29, 0], ['Sprint 4', 14, 27, 'First relic set and the shop.', 'planned', 0, 0]],
  milestones: [['Generator locked', 13, 'Room pools stop changing so art can start.'], ['First playable', 48, 'Five floors, one boss, twenty relics.']],
  epics: [['Room generator', -28, 13, 0, 'Weighted pools, seams and pacing.'], ['Combat and relics', -7, 48, 1, 'Weapons, relics and enemy behavior.']],
  tickets: [
    ['story', 'Room socket rules', 'done', 'P1', 8, 3, 0, 0, -28, -19, { st: -28, done: -20 }],
    ['task', 'Greybox room set A', 'done', 'P2', 5, 1, 0, 0, -26, -17, { st: -26, done: -18 }],
    ['story', 'Descend and return flow', 'done', 'P1', 8, 0, 0, 0, -24, -16, { st: -24, done: -16 }],
    ['story', 'Seam check across pools', 'done', 'P1', 8, 3, 0, 1, -14, -5, { st: -14, done: -5 }],
    ['task', 'Wall and floor kit, first pass', 'done', 'P2', 8, 4, 0, 1, -13, -3, { st: -13, done: -3 }],
    ['story', 'Weighted room pools', 'inprogress', 'P0', 8, 3, 0, 2, 0, 8, { st: 0 }],
    ['story', 'Difficulty curve for floors 1 to 3', 'inprogress', 'P1', 5, 0, 0, 2, 1, 9, { st: 0 }],
    ['story', 'Relic pickup and swap', 'todo', 'P1', 5, 1, 1, 2, 4, 11, {}],
    ['task', 'Miner idle and swing animations', 'review', 'P2', 5, 5, 1, 2, 0, 7, { st: 0 }],
    ['task', 'Relic flavour text, first twenty', 'todo', 'P3', 3, 2, 1, 2, 5, 12, {}],
    ['bug', 'Player can fall between rooms on floor two', 'todo', 'P0', 3, 3, 0, 2, 0, 3, { sev: 'critical' }],
    ['story', 'Shop between floors', 'todo', 'P2', 8, 0, 1, 3, 14, 24, {}],
    ['feature', 'Daily seed challenge', 'backlog', 'P3', 5, null, 1, null, null, null, { votes: 9 }],
    ['bug', 'Torch light clips through doors', 'triage', 'P2', 0, null, null, null, null, null, { sev: 'minor', reporter: 'Internal QA' }],
  ],
  risks: [['risk', 'Generated floors feel the same after an hour', 3, 3, 'mitigating', 0, 'Weighted pools this sprint, then a blind test.'], ['dependency', 'Art kit waits on the generator lock', 2, 2, 'open', 4, 'Freeze socket sizes first.']],
}

const CLOSING = {
  id: 'closing-shift', key: 'CS', name: 'Closing Shift', desc: 'A comedy cleanup game set after the villains go home.',
  team: ['des-008', 'eng-003', 'eng-004', 'art-011', 'art-012', 'art-013'],
  sprints: [['Sprint 1', -14, -1, 'Mopping feels good.', 'closed', 24, 24], ['Sprint 2', 0, 13, 'One lair you can clean end to end.', 'active', 24, 0], ['Sprint 3', 14, 27, 'Second lair and the lost-property desk.', 'planned', 0, 0]],
  milestones: [['Prototype review', 12, 'Decide whether to fund the full game.'], ['Vertical slice', 62, 'One polished lair with voice lines.']],
  epics: [['Cleaning feel', -14, 12, 0, 'Mop, bucket and stain physics.'], ['First lair', 0, 62, 1, 'Layout, props and jokes.']],
  tickets: [
    ['story', 'Mop swing and drag', 'done', 'P1', 8, 1, 0, 0, -14, -6, { st: -14, done: -7 }],
    ['story', 'Stains that spread when ignored', 'done', 'P1', 8, 2, 0, 0, -13, -4, { st: -13, done: -4 }],
    ['task', 'Bucket, mop and caution sign models', 'done', 'P2', 8, 4, 0, 0, -13, -3, { st: -12, done: -3 }],
    ['story', 'Mop physics sign-off', 'review', 'P0', 5, 1, 0, 1, 0, 4, { st: 0 }],
    ['story', 'Lair layout: volcano lobby', 'inprogress', 'P1', 5, 0, 1, 1, 0, 8, { st: 0 }],
    ['task', 'Volcano lobby prop set', 'inprogress', 'P1', 8, 3, 1, 1, 1, 10, { st: 0 }],
    ['task', 'Henchman break-room props', 'todo', 'P2', 3, 5, 1, 1, 5, 12, {}],
    ['bug', 'Wet floor sign launches the player', 'todo', 'P1', 3, 2, 0, 1, 0, 2, { sev: 'major' }],
    ['story', 'Lost-property desk', 'todo', 'P2', 5, 0, 1, 2, 14, 22, {}],
    ['feature', 'Two-player cleaning', 'backlog', 'P2', 13, null, 1, null, null, null, { votes: 15 }],
  ],
  risks: [['assumption', 'Players find cleaning funny for longer than one level', 2, 3, 'open', 0, 'Watch five first-time players at the prototype review.']],
}

function build(spec) {
  const monday = new Date()
  monday.setHours(12, 0, 0, 0)
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7))
  const d = n => iso(new Date(monday.getTime() + n * DAY))
  const burn = (total, done) => Array.from({ length: 14 }, (_, i) => Math.round(total - done * Math.pow(i / 13, 1.15)))
  const ref = (kind, i) => `${spec.id}-${kind}${i + 1}`

  const members = spec.team.map((id, i) => { const p = TEAM.find(x => x.id === id); return { id, name: p.name, role: p.role, capacity: [6, 5, 8, 6, 5, 5][i], color: COLORS[i], timeOff: {} } })
  const active = spec.sprints.findIndex(s => s[4] === 'active')
  if (spec.id === 'ember-coast') members[4].timeOff[ref('s', active)] = 2
  const sprints = spec.sprints.map(([name, a, b, goal, status, committed, completed], i) => ({
    id: ref('s', i), name, start: d(a), end: d(b), goal, status,
    ...(status === 'closed' ? { committed, completed, burn: burn(committed, completed) } : status === 'active' ? { committed } : {}),
  }))
  const milestones = spec.milestones.map(([title, n, desc], i) => ({ id: ref('m', i), title, date: d(n), desc }))
  const epics = spec.epics.map(([title, a, b, m, desc], i) => ({ id: ref('e', i), title, start: d(a), end: d(b), color: COLORS[i], milestoneId: ref('m', m), desc }))
  const tickets = {}
  spec.tickets.forEach(([type, title, status, priority, points, member, epic, sprint, start, due, x], i) => {
    const id = ref('t', i)
    tickets[id] = {
      id, key: `${spec.key}-${i + 1}`, title, type, status, priority, severity: x.sev || null, points,
      assignee: member != null ? spec.team[member] : null, epicId: epic != null ? ref('e', epic) : null, sprintId: sprint != null ? ref('s', sprint) : null,
      start: start != null ? d(start) : null, due: due != null ? d(due) : null, deps: (x.deps || []).map(k => ref('t', k)),
      votes: x.votes || 0, reporter: x.reporter || '', labels: '', desc: '', rank: i + 1,
      createdAt: d(Math.min(-1, (x.st ?? start ?? -6) - 4)), startedAt: x.st != null ? d(x.st) : null, doneAt: x.done != null ? d(x.done) : null,
    }
  })
  const risks = spec.risks.map(([kind, title, likelihood, impact, status, owner, mitigation], i) => ({ id: ref('r', i), kind, title, likelihood, impact, status, owner: owner != null ? spec.team[owner] : null, mitigation }))
  return {
    id: spec.id, createdAt: d(-40), name: spec.name, key: spec.key, desc: spec.desc, members, sprints, epics, milestones, risks, retros: [],
    impl: { phases: [], tasks: [] }, baseline: null, settings: { financeProject: spec.name }, nextNum: spec.tickets.length + 1, tickets,
  }
}

export const buildWorkspace = () => ({ projects: Object.fromEntries([EMBER, DEEPWELL, CLOSING].map(spec => [spec.id, build(spec)])) })
