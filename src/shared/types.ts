// Types shared by the resolver (backend) and the UI Kit frontend.

/** One non-empty line of the pasted release notes. */
export interface ParsedLine {
  /** 1-based line number in the pasted text. */
  lineNumber: number;
  /** The original line, trimmed. */
  raw: string;
  /** The claim text with bullet markers and bracketed Jira key references removed. */
  claim: string;
  /** Unique, upper-cased Jira keys referenced in brackets, in first-seen order. */
  keys: string[];
  /** Keys that appeared more than once on this line (upper-cased). */
  duplicateKeys: string[];
  /** Bracketed tokens that were not valid Jira keys, e.g. "[TBD]" or "[abc]". */
  invalidRefs: string[];
}

export type StatusCategoryKey = 'new' | 'indeterminate' | 'done' | 'undefined';

/** What we learned about one Jira key. */
export type IssueLookup =
  | {
      key: string;
      state: 'found';
      summary: string;
      statusName: string;
      statusCategory: StatusCategoryKey;
    }
  | {
      /** Jira did not return the issue: it does not exist, or the current user cannot see it. */
      key: string;
      state: 'unavailable';
      reason: string;
    }
  | {
      /** The request for this issue failed (network, rate limit, server error, auth). */
      key: string;
      state: 'error';
      reason: string;
    };

export type ClaimLabel = 'linked work complete' | 'open work' | 'needs review';

export interface LinkedIssueView {
  key: string;
  state: IssueLookup['state'];
  summary?: string;
  statusName?: string;
  statusCategory?: StatusCategoryKey;
  /** Short human text, e.g. "Done", "In Progress", "Not found or no access". */
  display: string;
}

export interface ClassifiedLine {
  lineNumber: number;
  raw: string;
  claim: string;
  label: ClaimLabel;
  reasons: string[];
  issues: LinkedIssueView[];
}

export interface CheckReport {
  lines: ClassifiedLine[];
  counts: Record<ClaimLabel, number>;
  /** Copyable draft for human review. */
  draft: string;
  /** ISO timestamp of when statuses were fetched. */
  checkedAt: string;
  /** Notices about the whole run, e.g. input truncated. */
  notices: string[];
}
