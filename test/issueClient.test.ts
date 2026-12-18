import { describe, expect, it } from 'vitest';
import { fetchIssueStatuses, MAX_KEYS } from '../src/jira/issueClient';
import { createFakeJira, FICTIONAL_ISSUES } from './fixtures/fakeJira';

describe('fetchIssueStatuses', () => {
  it('maps found issues with status name and category', async () => {
    const res = await fetchIssueStatuses(['NWN-101', 'NWN-108'], createFakeJira());
    expect(res.get('NWN-101')).toMatchObject({ state: 'found', statusName: 'Done', statusCategory: 'done' });
    expect(res.get('NWN-108')).toMatchObject({ state: 'found', statusName: 'In Review', statusCategory: 'indeterminate' });
  });

  it('marks private and missing issues unavailable without saying which', async () => {
    const res = await fetchIssueStatuses(['NWN-130', 'NWN-999'], createFakeJira());
    expect(res.get('NWN-130')?.state).toBe('unavailable');
    expect(res.get('NWN-999')?.state).toBe('unavailable');
    // Same message for both, so the app does not reveal that a private issue exists.
    const a = res.get('NWN-130');
    const b = res.get('NWN-999');
    expect(a && 'reason' in a ? a.reason : '').toBe(b && 'reason' in b ? b.reason : 'x');
  });

  it('de-duplicates keys before calling Jira', async () => {
    const jira = createFakeJira();
    await fetchIssueStatuses(['NWN-101', 'nwn-101', 'NWN-101'], jira);
    expect(jira.calls).toEqual([['NWN-101']]);
  });

  it('chunks requests at 100 keys', async () => {
    const issues = Array.from({ length: 150 }, (_, i) => ({
      key: `BIG-${i + 1}`,
      summary: 's',
      status: 'Done',
      category: 'done' as const,
    }));
    const jira = createFakeJira({ issues, privateKeys: new Set() });
    const res = await fetchIssueStatuses(issues.map((i) => i.key), jira);
    expect(jira.calls.map((c) => c.length)).toEqual([100, 50]);
    expect([...res.values()].every((l) => l.state === 'found')).toBe(true);
  });

  it('caps total keys and marks the rest as not checked', async () => {
    const keys = Array.from({ length: MAX_KEYS + 3 }, (_, i) => `CAP-${i + 1}`);
    const res = await fetchIssueStatuses(keys, createFakeJira({ issues: [], privateKeys: new Set() }));
    expect(res.size).toBe(MAX_KEYS + 3);
    expect(res.get(`CAP-${MAX_KEYS + 1}`)?.state).toBe('error');
  });

  it.each([
    [500, /server error/],
    [429, /rate limit/],
    [401, /authorization/],
    [403, /refused/],
    [400, /rejected/],
  ])('turns HTTP %i into error lookups for every key', async (status, pattern) => {
    const res = await fetchIssueStatuses(['NWN-101', 'NWN-102'], createFakeJira({ failWithStatus: status }));
    for (const key of ['NWN-101', 'NWN-102']) {
      const lookup = res.get(key);
      expect(lookup?.state).toBe('error');
      expect(lookup && 'reason' in lookup ? lookup.reason : '').toMatch(pattern);
    }
  });

  it('splits a batch rejected with 400 so one bad key does not hide the rest', async () => {
    const base = createFakeJira();
    const calls: string[][] = [];
    const request = async (body: string) => {
      const keys = (JSON.parse(body) as { issueIdsOrKeys: string[] }).issueIdsOrKeys;
      calls.push(keys);
      if (keys.includes('BAD-1')) return { ok: false, status: 400, json: async () => ({}) };
      return base(body);
    };
    const res = await fetchIssueStatuses(['NWN-101', 'BAD-1', 'NWN-108', 'NWN-115'], request);
    expect(res.get('NWN-101')).toMatchObject({ state: 'found', statusCategory: 'done' });
    expect(res.get('NWN-108')).toMatchObject({ state: 'found' });
    expect(res.get('NWN-115')).toMatchObject({ state: 'found' });
    expect(res.get('BAD-1')).toMatchObject({ state: 'error' });
    expect(calls.length).toBeLessThanOrEqual(5);
  });

  it('turns a thrown network error into error lookups', async () => {
    const res = await fetchIssueStatuses(['NWN-101'], createFakeJira({ throwError: 'socket hang up' }));
    expect(res.get('NWN-101')).toMatchObject({ state: 'error' });
  });

  it('rethrows errors the caller marks as fatal (consent prompts)', async () => {
    class ConsentNeeded extends Error {}
    const request = async () => {
      throw new ConsentNeeded('needs auth');
    };
    await expect(
      fetchIssueStatuses(['NWN-101'], request, { rethrow: (e) => e instanceof ConsentNeeded }),
    ).rejects.toBeInstanceOf(ConsentNeeded);
  });

  it('handles invalid JSON', async () => {
    const res = await fetchIssueStatuses(['NWN-101'], async () => ({
      ok: true,
      status: 200,
      json: async () => {
        throw new SyntaxError('bad');
      },
    }));
    expect(res.get('NWN-101')).toMatchObject({ state: 'error' });
  });

  it('does not trust a moved issue returned under a different key', async () => {
    const res = await fetchIssueStatuses(['OLD-1'], createFakeJira({ moved: { 'OLD-1': 'NWN-101' } }));
    expect(res.get('OLD-1')?.state).toBe('unavailable');
    expect(res.has('NWN-101')).toBe(false);
  });

  it('treats an issue without a status as an error, not done', async () => {
    const res = await fetchIssueStatuses(['NOS-1'], async () => ({
      ok: true,
      status: 200,
      json: async () => ({ issues: [{ key: 'NOS-1', fields: { summary: 'x' } }], issueErrors: [] }),
    }));
    expect(res.get('NOS-1')?.state).toBe('error');
  });

  it('sends only summary and status fields', async () => {
    let sent = '';
    await fetchIssueStatuses(['NWN-101'], async (body) => {
      sent = body;
      return { ok: true, status: 200, json: async () => ({ issues: [] }) };
    });
    expect(JSON.parse(sent)).toEqual({ issueIdsOrKeys: ['NWN-101'], fields: ['summary', 'status'] });
    expect(FICTIONAL_ISSUES.length).toBeGreaterThan(0);
  });
});
