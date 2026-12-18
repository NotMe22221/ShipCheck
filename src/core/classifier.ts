import type {
  ClaimLabel,
  ClassifiedLine,
  IssueLookup,
  LinkedIssueView,
  ParsedLine,
} from '../shared/types';

export const DONE_IS_NOT_DEPLOYED =
  'Done in Jira means the linked work is marked complete. It does not confirm the change is deployed, released or available to customers.';

/**
 * Classify one parsed line against the issue lookups.
 *
 * Rules (in order):
 *  1. No valid Jira key -> "needs review".
 *  2. Any linked issue found and not in the Done status category -> "open work".
 *  3. Any linked issue unknown (missing, no access, request error) -> "needs review".
 *  4. Every linked issue found and Done -> "linked work complete".
 *
 * An issue that cannot be read is never treated as done.
 */
export function classifyLine(line: ParsedLine, lookups: ReadonlyMap<string, IssueLookup>): ClassifiedLine {
  const reasons: string[] = [];
  const issues: LinkedIssueView[] = line.keys.map((key) => toView(key, lookups.get(key)));

  if (line.invalidRefs.length > 0) {
    reasons.push(`Ignored bracketed text that is not a Jira key: ${line.invalidRefs.join(', ')}.`);
  }
  if (line.duplicateKeys.length > 0) {
    reasons.push(`Duplicate key on this line counted once: ${line.duplicateKeys.join(', ')}.`);
  }

  let label: ClaimLabel;

  if (issues.length === 0) {
    label = 'needs review';
    reasons.unshift('No Jira key in brackets, so there is no linked work to check.');
  } else {
    const open = issues.filter((i) => i.state === 'found' && i.statusCategory !== 'done');
    const unknown = issues.filter((i) => i.state !== 'found');
    const done = issues.filter((i) => i.state === 'found' && i.statusCategory === 'done');

    if (open.length > 0) {
      label = 'open work';
      reasons.unshift(
        `${open.length} of ${issues.length} linked issue${issues.length === 1 ? ' is' : 's are'} not done: ` +
          open.map((i) => `${i.key} (${i.statusName ?? 'unknown status'})`).join(', ') +
          '.',
      );
    } else if (unknown.length > 0) {
      label = 'needs review';
      reasons.unshift(
        `${unknown.length} of ${issues.length} linked issue${issues.length === 1 ? '' : 's'} could not be verified: ` +
          unknown.map((i) => `${i.key} (${i.display})`).join(', ') +
          '. Unknown is never counted as done.',
      );
    } else {
      label = 'linked work complete';
      reasons.unshift(
        `All ${done.length} linked issue${done.length === 1 ? ' is' : 's are'} in a Done status: ` +
          done.map((i) => `${i.key} (${i.statusName ?? 'Done'})`).join(', ') +
          '.',
      );
      reasons.push(DONE_IS_NOT_DEPLOYED);
    }

    if (open.length > 0 && unknown.length > 0) {
      reasons.push(`Also could not verify: ${unknown.map((i) => `${i.key} (${i.display})`).join(', ')}.`);
    }
  }

  if (line.claim === '') {
    reasons.push('The line has no claim text besides the Jira keys.');
    if (label === 'linked work complete') label = 'needs review';
  }

  return {
    lineNumber: line.lineNumber,
    raw: line.raw,
    claim: line.claim,
    label,
    reasons,
    issues,
  };
}

export function classifyLines(lines: ParsedLine[], lookups: ReadonlyMap<string, IssueLookup>): ClassifiedLine[] {
  return lines.map((line) => classifyLine(line, lookups));
}

export function countLabels(lines: ClassifiedLine[]): Record<ClaimLabel, number> {
  const counts: Record<ClaimLabel, number> = {
    'linked work complete': 0,
    'open work': 0,
    'needs review': 0,
  };
  for (const line of lines) counts[line.label] += 1;
  return counts;
}

function toView(key: string, lookup: IssueLookup | undefined): LinkedIssueView {
  if (!lookup) {
    return { key, state: 'error', display: 'Not checked' };
  }
  switch (lookup.state) {
    case 'found':
      return {
        key,
        state: 'found',
        summary: lookup.summary,
        statusName: lookup.statusName,
        statusCategory: lookup.statusCategory,
        display: lookup.statusName,
      };
    case 'unavailable':
      return { key, state: 'unavailable', display: 'Not found or no access' };
    case 'error':
      return { key, state: 'error', display: `Could not load: ${lookup.reason}` };
  }
}
