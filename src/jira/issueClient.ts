import type { IssueLookup, StatusCategoryKey } from '../shared/types';

/**
 * Minimal response shape we need from a fetch-like call. Matches the object returned by
 * `api.asUser().requestJira(...)` in @forge/api, and is easy to fake in tests.
 */
export interface JiraResponseLike {
  ok: boolean;
  status: number;
  statusText?: string;
  json(): Promise<unknown>;
}

/** Sends one POST /rest/api/3/issue/bulkfetch request with the given JSON body. */
export type BulkFetchRequester = (body: string) => Promise<JiraResponseLike>;

/** Jira accepts up to 100 issues per bulk fetch by default. */
export const BULK_FETCH_LIMIT = 100;
export const MAX_KEYS = 500;

const FIELDS = ['summary', 'status'];

export interface FetchOptions {
  /**
   * Errors that must propagate instead of becoming "error" lookups. Production passes
   * Forge's NeedsAuthenticationError so the platform can show its "Allow access" prompt.
   */
  rethrow?: (err: unknown) => boolean;
}

/**
 * Fetch current status for each key, as the current user. Every input key gets exactly
 * one IssueLookup back. Keys Jira does not return (missing, or the user cannot browse
 * them) are "unavailable"; failed requests are "error". Nothing unknown becomes "found".
 */
export async function fetchIssueStatuses(
  keys: string[],
  request: BulkFetchRequester,
  options: FetchOptions = {},
): Promise<Map<string, IssueLookup>> {
  const result = new Map<string, IssueLookup>();
  const unique = [...new Set(keys.map((k) => k.toUpperCase()))];
  const toFetch = unique.slice(0, MAX_KEYS);

  for (const key of unique.slice(MAX_KEYS)) {
    result.set(key, { key, state: 'error', reason: `not checked: more than ${MAX_KEYS} keys` });
  }

  for (let start = 0; start < toFetch.length; start += BULK_FETCH_LIMIT) {
    const chunk = toFetch.slice(start, start + BULK_FETCH_LIMIT);
    const chunkResult = await fetchChunk(chunk, request, options);
    for (const [key, lookup] of chunkResult) result.set(key, lookup);
  }

  return result;
}

async function fetchChunk(
  chunk: string[],
  request: BulkFetchRequester,
  options: FetchOptions,
): Promise<Map<string, IssueLookup>> {
  const out = new Map<string, IssueLookup>();
  const fail = (reason: string) => {
    for (const key of chunk) out.set(key, { key, state: 'error', reason });
    return out;
  };

  let response: JiraResponseLike;
  try {
    response = await request(JSON.stringify({ issueIdsOrKeys: chunk, fields: FIELDS }));
  } catch (err) {
    if (options.rethrow?.(err)) throw err;
    return fail(`request failed (${errorMessage(err)})`);
  }

  if (!response.ok) {
    // A 400 may be caused by one bad key. Split the batch so the other keys still get
    // checked. With one bad key this costs about 2*log2(n) extra calls.
    if (response.status === 400 && chunk.length > 1) {
      const mid = Math.ceil(chunk.length / 2);
      const left = await fetchChunk(chunk.slice(0, mid), request, options);
      const right = await fetchChunk(chunk.slice(mid), request, options);
      return new Map([...left, ...right]);
    }
    return fail(describeHttpError(response.status));
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    return fail('Jira returned a response that was not valid JSON');
  }

  const issues = isRecord(body) && Array.isArray(body.issues) ? body.issues : [];
  const returned = new Map<string, IssueLookup>();
  for (const issue of issues) {
    const lookup = toLookup(issue);
    if (lookup) returned.set(lookup.key, lookup);
  }

  for (const key of chunk) {
    const found = returned.get(key);
    // Jira may resolve a moved issue to a different key. We only trust exact matches,
    // so a moved or renamed key is reported as unknown rather than guessed.
    out.set(
      key,
      found ?? {
        key,
        state: 'unavailable',
        reason: 'Jira did not return this issue. It may not exist, may have moved, or you may not have permission to see it.',
      },
    );
  }
  return out;
}

function toLookup(issue: unknown): IssueLookup | null {
  if (!isRecord(issue) || typeof issue.key !== 'string') return null;
  const key = issue.key.toUpperCase();
  const fields = isRecord(issue.fields) ? issue.fields : {};
  const status = isRecord(fields.status) ? fields.status : null;
  const category = status && isRecord(status.statusCategory) ? status.statusCategory : null;

  if (!status || typeof status.name !== 'string') {
    return { key, state: 'error', reason: 'issue returned without a status' };
  }

  return {
    key,
    state: 'found',
    summary: typeof fields.summary === 'string' ? fields.summary : '',
    statusName: status.name,
    statusCategory: normalizeCategory(category?.key),
  };
}

function normalizeCategory(value: unknown): StatusCategoryKey {
  return value === 'new' || value === 'indeterminate' || value === 'done' ? value : 'undefined';
}

export function describeHttpError(status: number): string {
  if (status === 401) return 'Jira asked for authorization (401). Open the app and allow access, then refresh.';
  if (status === 403) return 'Jira refused the request (403).';
  if (status === 400) return 'Jira rejected the request (400).';
  if (status === 429) return 'Jira rate limit reached (429). Wait a moment and refresh.';
  if (status >= 500) return `Jira had a server error (${status}). Try refreshing.`;
  return `Jira returned HTTP ${status}.`;
}

function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}
