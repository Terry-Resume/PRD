import { useSyncExternalStore } from 'react';
import { read, subscribe, uid, write } from '../studio/index.js';
import { FM_LABEL, clone, findCase, findVariant, judgePrompt, stats } from './domain.js';
import { demoData } from './demo.js';

/* store.js — state outside React: persistence (the shared studio store), the
   sampling capability, and the run engine. Components subscribe through
   useSyncExternalStore, so every write lands in one place. */

const LS_THEME = 'verdict:theme';

const Store = {
  state: { W: null, runs: {}, running: null, live: null, sample: undefined, downloads: null, ready: false },
  listeners: new Set(),
  saving: false,

  subscribe(fn) { Store.listeners.add(fn); return () => Store.listeners.delete(fn); },
  snapshot() { return Store.state; },
  set(patch) { Store.state = { ...Store.state, ...patch }; Store.listeners.forEach(fn => fn()); },
  touch() { Store.set({}); },

  /* ---- persistence ---- */
  load() {
    const saved = read('evals');
    if (saved) return saved;
    const d = demoData();
    return write('evals', { W: d.W, runs: d.RUNS });
  },
  save(note) {
    Store.saving = true;
    write('evals', { W: Store.state.W, runs: Store.state.runs }, note);
    Store.saving = false;
  },

  /* Mutate the workspace: pass a function that edits a draft. */
  editW(fn) {
    const W = clone(Store.state.W);
    fn(W);
    Store.set({ W });
    Store.save();
  },
  putRun(run, finished) {
    Store.set({ runs: { ...Store.state.runs, [run.id]: run } });
    Store.save(finished && run.status === 'done' ? 'Finished an AI quality run' : undefined);
  },
  dropRun(id) {
    const runs = { ...Store.state.runs };
    delete runs[id];
    Store.set({ runs });
    Store.save('Deleted an AI quality run');
  },

  /* ---- sampling: live runs need a model, which the published site does not have ---- */
  async sample() { return Store.state.sample ?? null; },

  init() {
    Store.set({ ...Store.load(), sample: null, ready: true });
    subscribe('evals', () => { if (!Store.saving) Store.set(Store.load()); });
  },
};

/* ---- toasts ---- */
let toastId = 0;
const Toasts = { items: [], listeners: new Set(), subscribe(fn) { Toasts.listeners.add(fn); return () => Toasts.listeners.delete(fn); }, snapshot() { return Toasts.items; } };
function toast(message, tone) {
  const id = ++toastId;
  Toasts.items = [...Toasts.items, { id, message, tone }];
  Toasts.listeners.forEach(f => f());
  setTimeout(() => {
    Toasts.items = Toasts.items.filter(t => t.id !== id);
    Toasts.listeners.forEach(f => f());
  }, 4200);
}

/* ---- the run engine ----
   Two model calls per case: one to produce the output, one to grade it.
   Output streams into state so the drawer can show it being written. */
async function evalCase(sample, W, variant, c, signal, onDelta) {
  const prompt = `${variant.systemPrompt}\n\n---\nUser message:\n${c.input}\n\nWrite only the reply the feature would send.`;
  const t0 = Date.now();
  const gen = await sample(prompt, {
    modelTier: variant.modelTier || 'quick',
    signal,
    onText: onDelta ? ({ text }) => onDelta(c.id, text) : undefined,
  });
  const latencyMs = Date.now() - t0;
  const j = await sample.json(judgePrompt(W, c, gen.text), { modelTier: W.judgeTier || 'default', signal });
  const scores = {};
  W.criteria.forEach(cr => {
    const n = Number(j && j.scores ? j.scores[cr.id] : 0);
    scores[cr.id] = Math.max(1, Math.min(5, Math.round(n || 0))) || 1;
  });
  return {
    caseId: c.id,
    output: String(gen.text || '').slice(0, 6000),
    promptChars: prompt.length,
    latencyMs,
    scores,
    failureMode: FM_LABEL[j && j.failureMode] ? j.failureMode : 'none',
    rationale: String((j && j.rationale) || '').slice(0, 400),
  };
}

async function startRun(variantId, caseIds, label) {
  const st = Store.state;
  if (st.running) { toast('A run is already going.'); return; }
  const sample = await Store.sample();
  if (!sample) { toast('Live model calls aren’t available in this view, so a run can’t be started.'); return; }
  const W = st.W;
  const variant = findVariant(W, variantId);
  if (!variant) return;
  const ctl = new AbortController();
  const run = {
    id: uid(), variantId, label: label || variant.name,
    startedAt: new Date().toISOString(), status: 'running', results: [], caseIds,
  };
  Store.set({ running: { runId: run.id, done: 0, total: caseIds.length, ctl, startedAt: Date.now() }, live: null });
  Store.putRun(run, true);

  let i = 0, stopCode = null;
  const onDelta = (caseId, text) => Store.set({ live: { caseId, text } });
  async function worker() {
    while (i < caseIds.length && !ctl.signal.aborted) {
      const c = findCase(W, caseIds[i++]);
      if (!c) continue;
      try {
        run.results = [...run.results, await evalCase(sample, W, variant, c, ctl.signal, onDelta)];
      } catch (e) {
        const code = (e && e.code) || 'error';
        if (code === 'cancelled') break;
        run.results = [...run.results, {
          caseId: c.id, error: code, output: (e && e.text) || '', scores: {},
          failureMode: 'error', rationale: 'The call failed: ' + code, latencyMs: 0, promptChars: 0,
        }];
        if (['not_granted', 'rate_limited', 'session_expired', 'sampling_disabled'].includes(code)) { stopCode = code; ctl.abort(); break; }
      }
      Store.set({ running: { ...Store.state.running, done: run.results.length } });
      Store.putRun({ ...run });
    }
  }
  await Promise.all([worker(), worker()]);
  run.status = ctl.signal.aborted ? 'stopped' : 'done';
  run.finishedAt = new Date().toISOString();
  Store.set({ running: null, live: null });
  Store.putRun({ ...run }, true);
  if (!Store.state.W.baselineRunId) Store.editW(W2 => { W2.baselineRunId = run.id; W2.baselineVariantId = run.variantId; });
  const s = stats(Store.state.W, run);
  if (stopCode === 'not_granted') toast('The run stopped: this view declined model access.');
  else if (stopCode === 'rate_limited') toast('The run stopped: too many model calls at once. Try again in a minute.');
  else if (stopCode) toast('The run stopped: ' + stopCode);
  else toast(`Run finished: ${s.pass} of ${s.n} cases passed.`);
  return run.id;
}

async function saveFile(filename, data) {
  const dl = Store.state.downloads;
  if (!dl) {
    /* outside claude.ai: a plain browser download */
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([data], { type: 'text/plain;charset=utf-8' }));
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    return;
  }
  try { await dl.save({ filename, data }); }
  catch (e) { if (e && e.code !== 'cancelled' && e.code !== 'declined') toast('The export didn’t complete.'); }
}

/* Files the report in the studio's document library. */
function fileReport(W, md) {
  const now = Date.now(), id = uid('doc');
  write('documents', lib => ({ ...lib, docs: [{
    id, _id: id, title: `AI quality report: ${W.feature.name}`, shortName: '', game: 'Studio', department: 'Production', category: lib.tax.categories[0].name, status: 'In review',
    version: 1, pinned: false, link: '', ownerId: 'ceo', tags: ['ai', 'evaluation'], summary: 'Ship decision, scores and regressions from AI quality.', content: md, createdAt: now, updatedAt: now,
  }, ...lib.docs] }), 'Filed an AI quality report');
}

export { LS_THEME, Store, Toasts, fileReport, saveFile, startRun, toast };
