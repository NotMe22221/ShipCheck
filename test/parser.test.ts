import { describe, expect, it } from 'vitest';
import { collectKeys, MAX_CHARS, MAX_LINES, parseLine, parseReleaseNotes } from '../src/core/parser';

describe('parseLine', () => {
  it('extracts a single bracketed key and strips it from the claim', () => {
    const line = parseLine('Export dashboards to PDF [ABC-101]', 1);
    expect(line.keys).toEqual(['ABC-101']);
    expect(line.claim).toBe('Export dashboards to PDF');
    expect(line.invalidRefs).toEqual([]);
  });

  it('handles several keys in one bracket and several brackets', () => {
    const line = parseLine('Faster search [ABC-1, ABC-2] and filters [XY_Z-30; ABC-3]', 2);
    expect(line.keys).toEqual(['ABC-1', 'ABC-2', 'XY_Z-30', 'ABC-3']);
    expect(line.claim).toBe('Faster search and filters');
  });

  it('upper-cases keys and de-duplicates them, recording duplicates', () => {
    const line = parseLine('SSO for guests [abc-7] [ABC-7, ABC-7]', 3);
    expect(line.keys).toEqual(['ABC-7']);
    expect(line.duplicateKeys).toEqual(['ABC-7']);
  });

  it('strips bullet markers', () => {
    expect(parseLine('- Dark mode [A1-5]', 1).claim).toBe('Dark mode');
    expect(parseLine('* Dark mode [A1-5]', 1).claim).toBe('Dark mode');
    expect(parseLine('• Dark mode [A1-5]', 1).claim).toBe('Dark mode');
    expect(parseLine('12. Dark mode [A1-5]', 1).claim).toBe('Dark mode');
  });

  it('records invalid bracketed text and keeps it in the claim', () => {
    const line = parseLine('Offline mode [TBD] [] [ABC-0] [1A-2]', 1);
    expect(line.keys).toEqual([]);
    expect(line.invalidRefs).toEqual(['[TBD]', '[]', '[ABC-0]', '[1A-2]']);
    expect(line.claim).toContain('[TBD]');
  });

  it('rejects single-letter project keys (Jira keys need 2+ characters)', () => {
    const line = parseLine('Thing [A-1]', 1);
    expect(line.keys).toEqual([]);
    expect(line.invalidRefs).toEqual(['[A-1]']);
  });

  it('ignores markdown links and unbracketed keys', () => {
    const line = parseLine('See [the docs](https://example.com) for ABC-9', 1);
    expect(line.keys).toEqual([]);
    expect(line.invalidRefs).toEqual([]);
  });

  it('keeps punctuation tidy after removing keys', () => {
    expect(parseLine('Audit log export [ABC-4].', 1).claim).toBe('Audit log export.');
  });
});

describe('parseReleaseNotes', () => {
  it('skips blank lines, keeps original line numbers and handles CRLF', () => {
    const { lines } = parseReleaseNotes('First [A1-1]\r\n\r\n  \r\nSecond [A1-2]\n');
    expect(lines.map((l) => l.lineNumber)).toEqual([1, 4]);
    expect(lines.map((l) => l.claim)).toEqual(['First', 'Second']);
  });

  it('returns nothing for empty or non-string input', () => {
    expect(parseReleaseNotes('').lines).toEqual([]);
    expect(parseReleaseNotes(undefined as unknown as string).lines).toEqual([]);
  });

  it('caps the number of lines and characters with a notice', () => {
    const many = Array.from({ length: MAX_LINES + 5 }, (_, i) => `Claim ${i} [A1-${i + 1}]`).join('\n');
    const res = parseReleaseNotes(many);
    expect(res.lines).toHaveLength(MAX_LINES);
    expect(res.notices.join(' ')).toMatch(/first 200/);

    const long = parseReleaseNotes('x'.repeat(MAX_CHARS + 10));
    expect(long.notices.join(' ')).toMatch(/characters/);
  });

  it('collects unique keys across lines in first-seen order', () => {
    const { lines } = parseReleaseNotes('A [KK-1, KK-2]\nB [kk-2, KK-3]');
    expect(collectKeys(lines)).toEqual(['KK-1', 'KK-2', 'KK-3']);
  });
});
