// Fictional content, posts and marketing tasks for Social.
const at = n => { const d = new Date(); d.setDate(d.getDate() + n); return d }
const pad = n => String(n).padStart(2, '0')
const iso = n => { const d = at(n); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` }
export const shortDay = n => at(n).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

const MAREN = 'Maren Sato', PRIYA = 'Priya Venkataraman', MARISOL = 'Marisol Quade'
const item = (id, title, type, status, platforms, assignee, due, notes, tags) => ({ id: `cms-${id}`, title, type, status, platforms, assignee, due: shortDay(due), notes, tags })
export const contentSeed = () => [
  item(1, 'Why we light every room with one lantern', 'Video', 'posted', ['tiktok', 'youtube'], MAREN, -14, 'Strongest views this month on TikTok', ['embercoast', 'art']),
  item(2, 'A day with the Ember Coast animator', 'Video', 'posted', ['tiktok', 'instagram'], PRIYA, -9, 'Strong saves on Instagram', ['bts', 'devlog']),
  item(3, 'Studio tour', 'Video', 'editing', ['tiktok', 'youtube'], PRIYA, 2, 'Needs music and a color grade', ['bts', 'studio']),
  item(4, 'Meet the Hollow Warden', 'Carousel', 'needs_post', ['instagram', 'twitter', 'bluesky'], MARISOL, 3, 'Art approved, caption final', ['embercoast', 'reveal']),
  item(5, 'Deepwell: how the map rebuilds itself', 'Carousel', 'needs_post', ['instagram', 'bluesky'], PRIYA, 4, 'Design done, caption final', ['deepwell', 'feature']),
  item(6, 'Ask the developers', 'Thread', 'needs_post', ['twitter', 'bluesky'], MAREN, 5, 'Draft approved', ['community']),
  item(7, 'Closing Shift mop physics clip', 'Video', 'editing', ['youtube', 'tiktok'], PRIYA, 6, 'Waiting on voice-over', ['closingshift', 'gameplay']),
  item(8, 'Meet the team: Bexley Chan', 'Article', 'needs_record', ['linkedin', 'instagram'], MAREN, 9, 'Questions sent', ['team']),
  item(9, 'Ember Coast playtest recap', 'Video', 'needs_record', ['youtube', 'tiktok'], PRIYA, 12, 'Film at the playtest', ['embercoast', 'devlog']),
]
const post = (id, title, platform, d, time, status, type) => ({ id: `post-${id}`, title, platform, date: shortDay(d), time, status, type })
export const postSeed = () => [
  post(1, 'Ember Coast devlog: the lantern', 'tiktok', 1, '10:00 AM', 'scheduled', 'Video'),
  post(2, 'Deepwell room kit showcase', 'instagram', 2, '12:30 PM', 'scheduled', 'Carousel'),
  post(3, 'Developer diary, episode one', 'youtube', 4, '2:00 PM', 'scheduled', 'Video'),
  post(4, 'Ask the developers', 'bluesky', 5, '9:00 AM', 'draft', 'Thread'),
  post(5, 'December studio update', 'linkedin', 6, '11:00 AM', 'draft', 'Article'),
  post(6, 'Closing Shift first look', 'youtube', 8, '3:00 PM', 'review', 'Video'),
]
const task = (id, title, description, assignee, due, priority, platforms, status, tags) => ({ id: `mkt-${id}`, title, description, assignee, due: iso(due), priority, platforms, status, tags })
export const marketingSeed = () => [
  task(1, 'Publish the Hollow Warden reveal', 'Post the reveal on three platforms with matching captions.', MARISOL, 3, 'critical', ['tiktok', 'instagram', 'twitter'], 'todo', ['embercoast', 'reveal']),
  task(2, 'Finish the studio tour edit', 'Color grade, music and final export.', PRIYA, 2, 'high', ['tiktok', 'youtube'], 'in_progress', ['video']),
  task(3, 'Reply to TikTok comments', 'Answer open comments on the last three posts.', MAREN, 1, 'med', ['tiktok'], 'todo', ['community']),
  task(4, 'Write the Bluesky Q&A thread', 'Ten posts, one question each.', MAREN, 5, 'med', ['bluesky'], 'todo', ['community']),
  task(5, 'Upload the mop physics clip', 'Cut sixty seconds and add captions.', PRIYA, 7, 'low', ['youtube', 'tiktok'], 'backlog', ['closingshift']),
  task(6, 'Set up the LinkedIn page', 'Studio description and links.', MAREN, -4, 'low', ['linkedin'], 'done', ['setup']),
]
