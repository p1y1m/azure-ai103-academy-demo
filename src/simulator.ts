import { labById, type Lab, type Screen } from './labs';

export const STORAGE_KEY = 'ai103-public-demo-v1';
export type Progress = { status: 'not_started' | 'in_progress' | 'completed'; step: number; screen: Screen; fields: Record<string, string>; artifacts: string[]; mistakes: number };
export type DemoState = { version: 1; activeLabId: string | null; progress: Record<string, Progress>; feedback: string; view: 'landing' | 'catalog' | 'lab' };

export const initialState = (): DemoState => ({ version: 1, activeLabId: null, progress: {}, feedback: '', view: 'landing' });
export const newProgress = (lab: Lab): Progress => ({ status: 'not_started', step: 0, screen: lab.startScreen, fields: {}, artifacts: [], mistakes: 0 });

export function readState(storage: Pick<Storage, 'getItem'> = localStorage): DemoState {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return initialState();
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return initialState();
    const state = parsed as DemoState;
    if (state.version !== 1 || !state.progress || !['landing', 'catalog', 'lab'].includes(state.view)) return initialState();
    for (const [id, p] of Object.entries(state.progress)) {
      if (!labById[id] || !p || typeof p.step !== 'number' || p.step < 0 || p.step > labById[id].steps.length) return initialState();
    }
    if (state.activeLabId && (!labById[state.activeLabId] || !state.progress[state.activeLabId])) return initialState();
    return state;
  } catch { return initialState(); }
}

export function saveState(state: DemoState, storage: Pick<Storage, 'setItem'> = localStorage): void {
  try { storage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* Private browsing or storage quota: keep the in-memory session. */ }
}

export function startLab(state: DemoState, id: string): DemoState {
  const lab = labById[id];
  if (!lab) return { ...state, feedback: 'That exercise is unavailable.' };
  const current = state.progress[id] || newProgress(lab);
  const progress = current.status === 'completed' ? newProgress(lab) : current;
  return { ...state, activeLabId: id, view: 'lab', feedback: '', progress: { ...state.progress, [id]: { ...progress, status: 'in_progress' } } };
}
export function pauseLab(state: DemoState): DemoState { return { ...state, activeLabId: null, view: 'catalog', feedback: '' }; }
export function restartLab(state: DemoState, id: string): DemoState {
  const lab = labById[id];
  if (!lab) return state;
  return { ...state, activeLabId: id, view: 'lab', feedback: '', progress: { ...state.progress, [id]: { ...newProgress(lab), status: 'in_progress' } } };
}
const artifactFor = (target: string): string | null => ({
  'create-project-submit': 'demo-foundry project', 'deploy-submit': 'gpt-5-mini-demo deployment',
  'tool-web-search': 'Web search tool', 'save-agent': 'Practice guide agent v1', 'index-create': 'benefits-index search index',
  'connect-app': 'demo app Search connection', 'run-prompt': 'simulated model response',
  'send-chat': 'simulated agent turn', 'source-blob': 'Blob source selected', 'search-keyword': 'Keyword search selected',
  'search-run': 'local query results', 'rag-ask': 'grounded response',
} as Record<string, string>)[target] || null;

function dependenciesMet(target: string, p: Progress): boolean {
  const has = (name: string) => p.artifacts.includes(name);
  switch (target) {
    case 'create-project-submit': return p.fields['project-name'] === 'demo-foundry';
    case 'deploy-submit': return has('demo-foundry project') && p.fields['deployment-name'] === 'gpt-5-mini-demo' && p.fields['deployment-type'] === 'Global Standard';
    case 'run-prompt': return has('gpt-5-mini-demo deployment') && !!p.fields['prompt-input'];
    case 'save-agent': return has('Web search tool') && !!p.fields['agent-name'] && !!p.fields['agent-instructions'] && !!p.fields['agent-model'];
    case 'send-chat': return has('Practice guide agent v1') && !!p.fields['chat-input'];
    case 'source-next': return has('Blob source selected') && has('Keyword search selected');
    case 'index-create': return !!p.fields['source-container'] && !!p.fields['index-name'];
    case 'search-run': return has('benefits-index search index') && !!p.fields['search-query'];
    case 'connect-app': return has('local query results');
    case 'rag-ask': return has('demo app Search connection') && !!p.fields['rag-question'];
    default: return true;
  }
}

export function act(state: DemoState, target: string, kind: 'click' | 'fill', value?: string): DemoState {
  const id = state.activeLabId;
  if (!id || state.view !== 'lab') return state;
  const lab = labById[id];
  const p = state.progress[id];
  if (!p || p.status !== 'in_progress') return state;
  const step = lab.steps[p.step];
  if (!step) return state;
  const correct = target === step.target && kind === step.kind && (kind === 'click' || value === step.value);
  if (!correct) {
    const isTyping = kind === 'fill' && target === step.target;
    return { ...state, feedback: isTyping ? 'Keep typing the supplied value, or use Autofill.' : 'Not yet. Follow the highlighted control or choose Show me where.', progress: { ...state.progress, [id]: { ...p, mistakes: p.mistakes + (isTyping ? 0 : 1) } } };
  }
  if (!dependenciesMet(target, p)) return { ...state, feedback: 'A required local resource or field is missing. Restart this lab to rebuild the exercise fixture.' };
  const next = p.step + 1;
  const artifact = artifactFor(target);
  const updated: Progress = {
    ...p, step: next, screen: lab.steps[next]?.screen || p.screen,
    fields: kind === 'fill' ? { ...p.fields, [target]: value || '' } : p.fields,
    artifacts: artifact && !p.artifacts.includes(artifact) ? [...p.artifacts, artifact] : p.artifacts,
    status: next === lab.steps.length ? 'completed' : 'in_progress',
  };
  return { ...state, feedback: '', progress: { ...state.progress, [id]: updated } };
}
