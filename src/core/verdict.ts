import type { ClaimLabel } from '../shared/types';

export interface Verdict {
  appearance: 'success' | 'warning' | 'information';
  title: string;
  body: string;
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/**
 * One-line answer to "can we publish these claims?", shown above the results table.
 * Open work wins: if any claim links unfinished work, the headline says to hold it.
 * Never says anything is deployed or released.
 */
export function summarize(counts: Record<ClaimLabel, number>): Verdict | null {
  const complete = counts['linked work complete'];
  const open = counts['open work'];
  const review = counts['needs review'];
  const total = complete + open + review;
  if (total === 0) return null;

  const tail: string[] = [];
  if (complete > 0) tail.push(`${plural(complete, 'claim has', 'claims have')} all linked work complete`);
  if (review > 0) tail.push(`${plural(review, 'claim needs', 'claims need')} a human check`);

  if (open > 0) {
    return {
      appearance: 'warning',
      title: `Hold ${plural(open, 'claim', 'claims')}: linked work is still open`,
      body: tail.length > 0 ? `${capitalize(tail.join('; '))}.` : 'Every claim links at least one unfinished issue.',
    };
  }

  if (review > 0) {
    return {
      appearance: 'information',
      title: `${plural(review, 'claim', 'claims')} could not be verified`,
      body:
        complete > 0
          ? `${capitalize(plural(complete, 'claim has', 'claims have'))} all linked work complete. Check the rest before publishing.`
          : 'Add a Jira key to each claim, or check the issues you cannot see with someone who can.',
    };
  }

  return {
    appearance: 'success',
    title: `All ${plural(complete, 'claim', 'claims')}: linked work complete`,
    body: 'Done in Jira is not the same as released. Confirm availability with the release owner before publishing.',
  };
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
