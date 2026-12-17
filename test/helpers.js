import * as domain from '../src/domain.js'
import * as demo from '../src/demo.js'

const plain = x => JSON.parse(JSON.stringify(x))
export const loadDomain = () => ({ ...domain, ...demo, plain })

/** A tiny RFC 4180 parser, just enough to prove the export round-trips. */
export function parseCsv(text) {
  const rows = []; let row = [], cell = '', quoted = false
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++ }
      else if (ch === '"') quoted = false
      else cell += ch
    } else if (ch === '"') quoted = true
    else if (ch === ',') { row.push(cell); cell = '' }
    else if (ch === '\n') { row.push(cell); rows.push(row); row = []; cell = '' }
    else cell += ch
  }
  row.push(cell); rows.push(row)
  return rows
}
