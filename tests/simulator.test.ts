import { describe, expect, it } from 'vitest';
import { labs, totalSteps } from '../src/labs';
import { catalogEntries, catalogTopics, freeCatalogEntries, lockedCatalogEntries } from '../src/catalog';
import { act, initialState, pauseLab, readState, restartLab, saveState, startLab } from '../src/simulator';

describe('public demo simulation', () => {
  it('has three distinct, complete, targetable showcase labs', () => {
    expect(labs).toHaveLength(3);
    expect(totalSteps).toBe(45);
    for (const lab of labs) {
      expect(lab.steps.length).toBeGreaterThan(10);
      expect(new Set(lab.steps.map(step => step.id)).size).toBe(lab.steps.length);
      expect(new Set(lab.steps.map(step => step.explanation)).size).toBe(lab.steps.length);
      for (const step of lab.steps) {
        expect(step.target).toBeTruthy();
        expect(step.instruction).toBeTruthy();
        expect(step.explanation.length).toBeGreaterThan(60);
        expect(step.explanation.length).toBeLessThan(350);
        expect(step.explanation).not.toBe(step.instruction);
        if (step.kind === 'fill') expect(step.value).toBeTruthy();
      }
    }
  });

  it('publishes exactly three playable demos and 56 metadata-only course previews', () => {
    expect(catalogEntries).toHaveLength(59);
    expect(freeCatalogEntries).toHaveLength(3);
    expect(lockedCatalogEntries).toHaveLength(56);
    expect(new Set(catalogEntries.map(entry => entry.courseOrder)).size).toBe(59);
    expect(catalogEntries.map(entry => entry.courseOrder).sort((a, b) => a - b)).toEqual(Array.from({ length: 59 }, (_, index) => index + 1));
    expect(catalogTopics.length).toBeGreaterThan(4);
    expect(freeCatalogEntries.map(entry => entry.labId)).toEqual(labs.map(lab => lab.id));
    for (const entry of lockedCatalogEntries) {
      expect(entry.availability).toBe('full');
      expect(entry.title.length).toBeGreaterThan(8);
      expect(entry.description.length).toBeGreaterThan(25);
      expect(entry.category).toBeTruthy();
      expect(entry.steps).toBeGreaterThan(0);
      expect(entry).not.toHaveProperty('labId');
      expect(entry).not.toHaveProperty('steps.0');
    }
  });

  for (const lab of labs) {
    it(`validates and completes ${lab.id} without affecting other labs`, () => {
      let state = startLab(initialState(), lab.id);
      const before = state.progress[lab.id];
      state = act(state, 'wrong-control', 'click');
      expect(state.progress[lab.id].step).toBe(0);
      expect(state.progress[lab.id].mistakes).toBe(1);
      for (const step of lab.steps) {
        state = act(state, step.target, step.kind, step.value);
      }
      expect(state.progress[lab.id].status).toBe('completed');
      expect(state.progress[lab.id].step).toBe(lab.steps.length);
      expect(state.progress[lab.id].artifacts.length).toBeGreaterThan(0);
      expect(before.step).toBe(0);
      expect(Object.keys(state.progress)).toEqual([lab.id]);
    });
  }

  it('pauses, resumes, restarts, and persists progress', () => {
    const lab = labs[0];
    let state = startLab(initialState(), lab.id);
    state = act(state, lab.steps[0].target, 'click');
    state = pauseLab(state);
    expect(state.activeLabId).toBeNull();
    expect(state.progress[lab.id].step).toBe(1);
    const saved = new Map<string, string>();
    const storage = { getItem: (key: string) => saved.get(key) || null, setItem: (key: string, value: string) => { saved.set(key, value); } };
    saveState(state, storage);
    state = startLab(readState(storage), lab.id);
    expect(state.progress[lab.id].step).toBe(1);
    state = restartLab(state, lab.id);
    expect(state.progress[lab.id].step).toBe(0);
    expect(state.progress[lab.id].artifacts).toEqual([]);
  });

  it('does not advance for the wrong field value', () => {
    let state = startLab(initialState(), labs[0].id);
    state = act(state, 'project-switcher', 'click');
    state = act(state, 'create-project', 'click');
    state = act(state, 'project-name', 'fill', 'wrong');
    expect(state.progress[labs[0].id].step).toBe(2);
    expect(state.progress[labs[0].id].artifacts).toEqual([]);
  });

  it('does not create a deployment when its local prerequisites are absent', () => {
    let state = startLab(initialState(), 'project-model');
    state = { ...state, progress: { ...state.progress, 'project-model': { ...state.progress['project-model'], step: 11, screen: 'deployment-form' } } };
    state = act(state, 'deploy-submit', 'click');
    expect(state.progress['project-model'].step).toBe(11);
    expect(state.progress['project-model'].artifacts).toEqual([]);
    expect(state.feedback).toContain('required local resource');
  });

  it('rejects malformed stored state safely', () => {
    expect(readState({ getItem: () => '{' })).toEqual(initialState());
    expect(readState({ getItem: () => JSON.stringify({ version: 1, view: 'lab', activeLabId: 'private-lab', progress: {} }) })).toEqual(initialState());
  });
});
