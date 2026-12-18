// TEST-ONLY fixture. Fictional issues for unit tests and the demo script.
// Never imported from src/ (enforced by test/productionGuard.test.ts).
import type { BulkFetchRequester, JiraResponseLike } from '../../src/jira/issueClient';

export interface FakeIssue {
  key: string;
  summary: string;
  status: string;
  category: 'new' | 'indeterminate' | 'done';
}

/** Fictional "Northwind Notes" project. Keys are made up. */
export const FICTIONAL_ISSUES: FakeIssue[] = [
  { key: 'NWN-101', summary: 'Export dashboards to PDF', status: 'Done', category: 'done' },
  { key: 'NWN-102', summary: 'Search index rebuild', status: 'Done', category: 'done' },
  { key: 'NWN-108', summary: 'Search ranking tweaks', status: 'In Review', category: 'indeterminate' },
  { key: 'NWN-115', summary: 'Dark mode for mobile', status: 'To Do', category: 'new' },
  { key: 'NWN-120', summary: 'SSO for guest users', status: 'Closed', category: 'done' },
  { key: 'NWN-121', summary: 'Audit log export', status: 'Released', category: 'done' },
];

/** Keys that exist in the fictional site but the current user cannot see. */
export const PRIVATE_KEYS = new Set(['NWN-130']);

export const SAMPLE_RELEASE_NOTES = [
  '- Export any dashboard to PDF [NWN-101]',
  '- Search is faster and smarter [NWN-102, NWN-108]',
  '- Dark mode arrives on mobile [NWN-115]',
  '- Guest users can sign in with SSO [NWN-120] [nwn-120]',
  '- New pricing page for enterprise [NWN-130]',
  '- Download your audit log [NWN-121]',
  '- Improved onboarding emails',
  '- Offline mode [NWN-999]',
].join('\n');

export interface FakeJiraOptions {
  issues?: FakeIssue[];
  privateKeys?: Set<string>;
  /** Return this HTTP status for every call instead of data. */
  failWithStatus?: number;
  /** Throw (network failure) on every call. */
  throwError?: string;
  /** Map a requested key to a different returned key (moved issue). */
  moved?: Record<string, string>;
}

/** Fake POST /rest/api/3/issue/bulkfetch with the documented response shape. */
export function createFakeJira(options: FakeJiraOptions = {}): BulkFetchRequester & { calls: string[][] } {
  const issues = options.issues ?? FICTIONAL_ISSUES;
  const privateKeys = options.privateKeys ?? PRIVATE_KEYS;
  const calls: string[][] = [];

  const fn = async (body: string): Promise<JiraResponseLike> => {
    const parsed = JSON.parse(body) as { issueIdsOrKeys: string[]; fields: string[] };
    calls.push(parsed.issueIdsOrKeys);

    if (options.throwError) throw new Error(options.throwError);
    if (options.failWithStatus) {
      return { ok: false, status: options.failWithStatus, json: async () => ({ errorMessages: ['fail'] }) };
    }

    const found: Array<Record<string, unknown>> = [];
    const issueErrors: Array<{ id: string; errorMessages: string[] }> = [];
    for (const requested of parsed.issueIdsOrKeys) {
      const target = options.moved?.[requested] ?? requested;
      const issue = issues.find((i) => i.key === target);
      if (!issue || privateKeys.has(requested)) {
        issueErrors.push({ id: requested, errorMessages: ['Issue does not exist or you do not have permission to see it.'] });
        continue;
      }
      found.push({
        id: String(10000 + found.length),
        key: issue.key,
        fields: {
          summary: issue.summary,
          status: { name: issue.status, statusCategory: { key: issue.category } },
        },
      });
    }
    return { ok: true, status: 200, json: async () => ({ expand: '', issues: found, issueErrors }) };
  };

  return Object.assign(fn, { calls });
}
