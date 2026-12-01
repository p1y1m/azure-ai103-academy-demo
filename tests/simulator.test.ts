import { describe, expect, it } from 'vitest';
import { labs, totalSteps } from '../src/labs';
import { act, initialState, pauseLab, readState, restartLab, saveState, startLab } from '../src/simulator';
import { externalFormUrl, externalHttpsUrl } from '../src/external-links';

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

  it('accepts only usable HTTPS survey links and never exposes a form editor link', () => {
    expect(externalFormUrl('https://docs.google.com/forms/d/e/FORM_ID/viewform?usp=sharing')).toBe('https://docs.google.com/forms/d/e/FORM_ID/viewform?usp=sharing');
    expect(externalFormUrl('https://forms.gle/feedback-code')).toBe('https://forms.gle/feedback-code');
    expect(externalFormUrl('https://docs.google.com/forms/d/e/FORM_ID/edit')).toBeUndefined();
    expect(externalFormUrl('https://example.com/form')).toBeUndefined();
    expect(externalFormUrl('http://forms.gle/feedback-code')).toBeUndefined();
    expect(externalFormUrl('https://forms.gle/')).toBeUndefined();
    expect(externalFormUrl('https://user:secret@forms.gle/feedback-code')).toBeUndefined();
    expect(externalHttpsUrl('https://training.example.org/privacy')).toBe('https://training.example.org/privacy');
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
