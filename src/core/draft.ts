import type { ClassifiedLine } from '../shared/types';
import { DONE_IS_NOT_DEPLOYED } from './classifier';

/**
 * Build a plain-text draft a marketer can copy into a review doc.
 * Nothing here is approved copy: every section asks for a human check.
 */
export function buildDraft(lines: ClassifiedLine[], checkedAt: string): string {
  const complete = lines.filter((l) => l.label === 'linked work complete');
  const open = lines.filter((l) => l.label === 'open work');
  const review = lines.filter((l) => l.label === 'needs review');

  const out: string[] = [];
  out.push('DRAFT FOR HUMAN REVIEW - not approved release copy');
  out.push(`Jira statuses checked: ${checkedAt}`);
  out.push(DONE_IS_NOT_DEPLOYED);
  out.push('');

  out.push(`Linked work complete - confirm availability before publishing (${complete.length})`);
  if (complete.length === 0) out.push('  (none)');
  for (const line of complete) out.push(`  - ${line.claim} ${keysSuffix(line)}`.trimEnd());
  out.push('');

  out.push(`Hold - linked work still open (${open.length})`);
  if (open.length === 0) out.push('  (none)');
  for (const line of open) {
    const openKeys = line.issues
      .filter((i) => i.state === 'found' && i.statusCategory !== 'done')
      .map((i) => `${i.key}: ${i.statusName ?? 'unknown'}`)
      .join('; ');
    out.push(`  - ${line.claim || line.raw} ${keysSuffix(line)} -- open: ${openKeys}`);
  }
  out.push('');

  out.push(`Needs review - could not verify (${review.length})`);
  if (review.length === 0) out.push('  (none)');
  for (const line of review) {
    out.push(`  - ${line.claim || line.raw} ${keysSuffix(line)} -- ${line.reasons[0] ?? 'needs a human check'}`.replace(/\s+--/, ' --'));
  }

  return out.join('\n');
}

function keysSuffix(line: ClassifiedLine): string {
  return line.issues.length > 0 ? `[${line.issues.map((i) => i.key).join(', ')}]` : '';
}
