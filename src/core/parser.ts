import type { ParsedLine } from '../shared/types';

/** Jira issue key: project key (letter, then letters/digits/underscore) + "-" + number. */
export const ISSUE_KEY_PATTERN = /^[A-Z][A-Z0-9_]+-[1-9][0-9]*$/;

/** Bracketed groups holding one or more keys, separated by commas, semicolons or spaces. Markdown links "[text](url)" are skipped. */
const BRACKET_GROUP = /\[([^\[\]]*)\](?!\()/g;

/** Leading list markers: "-", "*", "+", "•", "1.", "1)". */
const BULLET_PREFIX = /^\s*(?:[-*+•]|\d+[.)])\s+/;

export const MAX_LINES = 200;
export const MAX_CHARS = 20000;

export interface ParseResult {
  lines: ParsedLine[];
  notices: string[];
}

/**
 * Parse release notes written as one claim per line with Jira keys in brackets.
 * Blank lines are skipped. Keys are upper-cased and de-duplicated per line.
 */
export function parseReleaseNotes(text: string): ParseResult {
  const notices: string[] = [];
  let input = typeof text === 'string' ? text : '';

  if (input.length > MAX_CHARS) {
    input = input.slice(0, MAX_CHARS);
    notices.push(`Input was longer than ${MAX_CHARS} characters; only the first ${MAX_CHARS} were checked.`);
  }

  const rawLines = input.replace(/\r\n?/g, '\n').split('\n');
  const lines: ParsedLine[] = [];

  for (let i = 0; i < rawLines.length; i++) {
    const raw = (rawLines[i] ?? '').trim();
    if (raw === '') continue;
    if (lines.length >= MAX_LINES) {
      notices.push(`Only the first ${MAX_LINES} non-empty lines were checked.`);
      break;
    }
    lines.push(parseLine(raw, i + 1));
  }

  return { lines, notices };
}

export function parseLine(raw: string, lineNumber: number): ParsedLine {
  const keys: string[] = [];
  const duplicateKeys: string[] = [];
  const invalidRefs: string[] = [];

  for (const match of raw.matchAll(BRACKET_GROUP)) {
    const inner = match[1] ?? '';
    const tokens = inner
      .split(/[,;\s]+/)
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    if (tokens.length === 0) {
      invalidRefs.push(match[0]);
      continue;
    }

    for (const token of tokens) {
      const key = token.toUpperCase();
      if (!ISSUE_KEY_PATTERN.test(key)) {
        invalidRefs.push(`[${token}]`);
        continue;
      }
      if (keys.includes(key)) {
        if (!duplicateKeys.includes(key)) duplicateKeys.push(key);
      } else {
        keys.push(key);
      }
    }
  }

  const claim = raw
    .replace(BRACKET_GROUP, (group, inner: string) => {
      // Only strip groups that contain at least one valid key; keep other brackets as written.
      const hasKey = inner
        .split(/[,;\s]+/)
        .some((t) => ISSUE_KEY_PATTERN.test(t.trim().toUpperCase()));
      return hasKey ? ' ' : group;
    })
    .replace(BULLET_PREFIX, '')
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,;:!?])/g, '$1')
    .trim();

  return { lineNumber, raw, claim, keys, duplicateKeys, invalidRefs };
}

/** All unique keys across lines, in first-seen order. */
export function collectKeys(lines: ParsedLine[]): string[] {
  const seen = new Set<string>();
  for (const line of lines) for (const key of line.keys) seen.add(key);
  return [...seen];
}
