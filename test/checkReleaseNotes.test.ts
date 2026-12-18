import { describe, expect, it } from 'vitest';
import { checkReleaseNotes } from '../src/core/checkReleaseNotes';
import { createFakeJira, SAMPLE_RELEASE_NOTES } from './fixtures/fakeJira';

const fixedNow = () => new Date('2026-12-17T12:00:00Z');

describe('checkReleaseNotes (end to end against the fixture)', () => {
  it('classifies a mixed set of claims', async () => {
    const report = await checkReleaseNotes(SAMPLE_RELEASE_NOTES, createFakeJira(), fixedNow);
    const byLine = Object.fromEntries(report.lines.map((l) => [l.lineNumber, l.label]));
    expect(byLine).toEqual({
      1: 'linked work complete', // NWN-101 Done
      2: 'open work', // NWN-102 Done + NWN-108 In Review
      3: 'open work', // NWN-115 To Do
      4: 'linked work complete', // NWN-120 duplicated, Closed (done category)
      5: 'needs review', // NWN-130 private
      6: 'linked work complete', // NWN-121 Released
      7: 'needs review', // no key
      8: 'needs review', // NWN-999 missing
    });
    expect(report.counts).toEqual({ 'linked work complete': 3, 'open work': 2, 'needs review': 3 });
    expect(report.checkedAt).toBe('2026-12-17T12:00:00.000Z');
  });

  it('builds a draft that is clearly marked for human review', async () => {
    const report = await checkReleaseNotes(SAMPLE_RELEASE_NOTES, createFakeJira(), fixedNow);
    expect(report.draft).toMatch(/^DRAFT FOR HUMAN REVIEW/);
    expect(report.draft).toContain('does not confirm the change is deployed');
    expect(report.draft).toContain('- Export any dashboard to PDF [NWN-101]');
    expect(report.draft).toContain('open: NWN-108: In Review');
    expect(report.draft).toContain('Offline mode [NWN-999]');
  });

  it('marks everything needs review when Jira is down', async () => {
    const report = await checkReleaseNotes(SAMPLE_RELEASE_NOTES, createFakeJira({ failWithStatus: 503 }), fixedNow);
    expect(report.counts['linked work complete']).toBe(0);
    expect(report.counts['open work']).toBe(0);
    expect(report.counts['needs review']).toBe(8);
  });

  it('does not call Jira when no keys are present', async () => {
    const jira = createFakeJira();
    const report = await checkReleaseNotes('Just a claim\nAnother one', jira, fixedNow);
    expect(jira.calls).toEqual([]);
    expect(report.counts['needs review']).toBe(2);
  });

  it('asks for input when the text is empty', async () => {
    const report = await checkReleaseNotes('   \n', createFakeJira(), fixedNow);
    expect(report.lines).toEqual([]);
    expect(report.notices).toContain('Paste at least one line of release notes.');
  });

  it('refresh reflects status changes in Jira', async () => {
    const issues = [{ key: 'NWN-1', summary: 's', status: 'In Progress', category: 'indeterminate' as const }];
    const jira = createFakeJira({ issues, privateKeys: new Set() });
    const first = await checkReleaseNotes('Feature [NWN-1]', jira, fixedNow);
    expect(first.lines[0]?.label).toBe('open work');
    issues[0] = { key: 'NWN-1', summary: 's', status: 'Done', category: 'done' as never };
    const second = await checkReleaseNotes('Feature [NWN-1]', jira, fixedNow);
    expect(second.lines[0]?.label).toBe('linked work complete');
  });
});
