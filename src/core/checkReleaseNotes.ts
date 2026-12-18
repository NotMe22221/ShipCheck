import type { CheckReport } from '../shared/types';
import { parseReleaseNotes, collectKeys } from './parser';
import { classifyLines, countLabels } from './classifier';
import { buildDraft } from './draft';
import { fetchIssueStatuses, type BulkFetchRequester, type FetchOptions } from '../jira/issueClient';

/**
 * The whole pipeline: parse -> fetch statuses (as the current user) -> classify -> draft.
 * The Jira call is injected so tests run against fixtures and production runs against Forge.
 */
export async function checkReleaseNotes(
  text: string,
  request: BulkFetchRequester,
  now: () => Date = () => new Date(),
  fetchOptions: FetchOptions = {},
): Promise<CheckReport> {
  const { lines: parsed, notices } = parseReleaseNotes(text);
  const keys = collectKeys(parsed);
  const lookups = keys.length > 0 ? await fetchIssueStatuses(keys, request, fetchOptions) : new Map();
  const checkedAt = now().toISOString();
  const lines = classifyLines(parsed, lookups);

  if (parsed.length === 0) notices.push('Paste at least one line of release notes.');

  return {
    lines,
    counts: countLabels(lines),
    draft: buildDraft(lines, checkedAt),
    checkedAt,
    notices,
  };
}
