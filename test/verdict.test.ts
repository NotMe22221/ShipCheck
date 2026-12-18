import { describe, expect, it } from 'vitest';
import { summarize } from '../src/core/verdict';

const c = (complete: number, open: number, review: number) => ({
  'linked work complete': complete,
  'open work': open,
  'needs review': review,
});

describe('summarize', () => {
  it('returns nothing for an empty report', () => {
    expect(summarize(c(0, 0, 0))).toBeNull();
  });

  it('puts open work first, as a warning', () => {
    const v = summarize(c(3, 2, 3));
    expect(v?.appearance).toBe('warning');
    expect(v?.title).toBe('Hold 2 claims: linked work is still open');
    expect(v?.body).toBe('3 claims have all linked work complete; 3 claims need a human check.');
  });

  it('uses singular forms', () => {
    const v = summarize(c(1, 1, 1));
    expect(v?.title).toBe('Hold 1 claim: linked work is still open');
    expect(v?.body).toBe('1 claim has all linked work complete; 1 claim needs a human check.');
  });

  it('flags unverified claims when nothing is open', () => {
    const v = summarize(c(2, 0, 1));
    expect(v?.appearance).toBe('information');
    expect(v?.title).toBe('1 claim could not be verified');
  });

  it('is a success only when every claim is complete, and still never says released', () => {
    const v = summarize(c(4, 0, 0));
    expect(v?.appearance).toBe('success');
    expect(v?.title).toBe('All 4 claims: linked work complete');
    expect(v?.body).toContain('not the same as released');
    expect(`${v?.title} ${v?.body}`).not.toMatch(/\b(is|are|was|were|has been) (deployed|released|live|shipped)\b/i);
  });
});
