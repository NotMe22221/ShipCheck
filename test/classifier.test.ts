import { describe, expect, it } from 'vitest';
import { classifyLine, countLabels, DONE_IS_NOT_DEPLOYED } from '../src/core/classifier';
import { parseLine } from '../src/core/parser';
import type { IssueLookup } from '../src/shared/types';

const found = (key: string, statusName: string, category: 'new' | 'indeterminate' | 'done'): IssueLookup => ({
  key,
  state: 'found',
  summary: `Summary ${key}`,
  statusName,
  statusCategory: category,
});

const lookups = new Map<string, IssueLookup>([
  ['AA-1', found('AA-1', 'Done', 'done')],
  ['AA-2', found('AA-2', 'Closed', 'done')],
  ['AA-3', found('AA-3', 'In Progress', 'indeterminate')],
  ['AA-4', found('AA-4', 'To Do', 'new')],
  ['AA-5', { key: 'AA-5', state: 'unavailable', reason: 'not returned' }],
  ['AA-6', { key: 'AA-6', state: 'error', reason: 'Jira had a server error (503).' }],
]);

const classify = (raw: string) => classifyLine(parseLine(raw, 1), lookups);

describe('classifyLine', () => {
  it('labels linked work complete only when every linked issue is done', () => {
    const res = classify('Feature [AA-1, AA-2]');
    expect(res.label).toBe('linked work complete');
    expect(res.reasons.join(' ')).toContain('AA-1 (Done)');
  });

  it('always says that done does not mean deployed', () => {
    const res = classify('Feature [AA-1]');
    expect(res.reasons).toContain(DONE_IS_NOT_DEPLOYED);
    const others = res.reasons.filter((r) => r !== DONE_IS_NOT_DEPLOYED).join(' ').toLowerCase();
    expect(others).not.toMatch(/deploy|released|shipped/);
    expect(DONE_IS_NOT_DEPLOYED).toMatch(/does not confirm/);
  });

  it('labels open work when any linked issue is not done (mixed statuses)', () => {
    const res = classify('Feature [AA-1, AA-3]');
    expect(res.label).toBe('open work');
    expect(res.reasons[0]).toContain('AA-3 (In Progress)');
  });

  it('treats To Do as open work', () => {
    expect(classify('Feature [AA-4]').label).toBe('open work');
  });

  it('treats a missing or private issue as unknown -> needs review', () => {
    const res = classify('Feature [AA-1, AA-5]');
    expect(res.label).toBe('needs review');
    expect(res.issues.find((i) => i.key === 'AA-5')?.display).toBe('Not found or no access');
  });

  it('treats an API error as unknown -> needs review, never done', () => {
    const res = classify('Feature [AA-6]');
    expect(res.label).toBe('needs review');
    expect(res.reasons[0]).toContain('Unknown is never counted as done');
  });

  it('treats a key with no lookup at all as unknown', () => {
    expect(classify('Feature [ZZ-1]').label).toBe('needs review');
  });

  it('reports unknown issues alongside open work', () => {
    const res = classify('Feature [AA-3, AA-5]');
    expect(res.label).toBe('open work');
    expect(res.reasons.join(' ')).toContain('Also could not verify: AA-5');
  });

  it('labels lines with no keys as needs review', () => {
    const res = classify('Improved onboarding emails');
    expect(res.label).toBe('needs review');
    expect(res.reasons[0]).toMatch(/No Jira key/);
  });

  it('counts duplicate keys once and says so', () => {
    const res = classify('Feature [AA-1] [aa-1]');
    expect(res.issues).toHaveLength(1);
    expect(res.label).toBe('linked work complete');
    expect(res.reasons.join(' ')).toContain('Duplicate key');
  });

  it('flags a line that is only keys for review even if done', () => {
    expect(classify('[AA-1]').label).toBe('needs review');
  });

  it('treats an unknown status category as not done', () => {
    const odd = new Map<string, IssueLookup>([['BB-1', found('BB-1', 'Weird', 'done')]]);
    odd.set('BB-1', { ...(odd.get('BB-1') as Extract<IssueLookup, { state: 'found' }>), statusCategory: 'undefined' });
    expect(classifyLine(parseLine('Feature [BB-1]', 1), odd).label).toBe('open work');
  });
});

describe('countLabels', () => {
  it('counts each label', () => {
    const lines = ['X [AA-1]', 'Y [AA-3]', 'Z [AA-5]', 'W'].map((r, i) => classifyLine(parseLine(r, i + 1), lookups));
    expect(countLabels(lines)).toEqual({ 'linked work complete': 1, 'open work': 1, 'needs review': 2 });
  });
});
