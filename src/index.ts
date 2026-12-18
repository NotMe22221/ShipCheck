import Resolver from '@forge/resolver';
import api, { NeedsAuthenticationError, route } from '@forge/api';
import { checkReleaseNotes } from './core/checkReleaseNotes';
import type { BulkFetchRequester } from './jira/issueClient';
import type { CheckReport } from './shared/types';

const resolver = new Resolver();

/**
 * Production Jira requester. Always runs as the current user (asUser), so Jira applies
 * that user's Browse Projects and issue-security permissions. The app never reads as itself.
 * Read-only: bulkfetch is a POST, but it only returns issue data.
 */
const requestAsUser: BulkFetchRequester = (body) =>
  api.asUser().requestJira(route`/rest/api/3/issue/bulkfetch`, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body,
  });

resolver.define('checkReleaseNotes', async (req): Promise<CheckReport> => {
  const payload = (req.payload ?? {}) as { text?: unknown };
  const text = typeof payload.text === 'string' ? payload.text : '';
  // Let consent errors through so Forge can ask the user to allow access.
  return checkReleaseNotes(text, requestAsUser, undefined, {
    rethrow: (err) => err instanceof NeedsAuthenticationError,
  });
});

export const handler = resolver.getDefinitions();
