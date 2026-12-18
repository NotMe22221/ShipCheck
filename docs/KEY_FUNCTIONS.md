# ShipCheck's three most important functions, in plain English

ShipCheck does three jobs in a row: read the pasted text, ask Jira about the issues, and decide a label for each line. Each job is one function.

## 1. `parseLine` (in `src/core/parser.ts`)

**What it does:** takes one line of release notes and pulls out the claim and the Jira keys.

- It looks for square brackets. Inside them it accepts one or more keys separated by commas, semicolons or spaces.
- A key must look like a real Jira key: a project key of at least two characters that starts with a letter, a dash, then a number that doesn't start with zero. Lower-case keys are upper-cased.
- If the same key appears twice on a line, it keeps one and remembers it was duplicated, so the result can say so.
- Bracketed text that isn't a key (like a to-do note) is kept in the claim and reported as "ignored", never treated as a key.
- Markdown links like `[text](url)` are left alone.
- The claim text is what's left after removing the key brackets and any bullet marker (`-`, `*`, `1.`).

`parseReleaseNotes` runs this on every non-empty line and caps the input (200 lines, 20,000 characters) so one paste can't overload the app.

## 2. `fetchIssueStatuses` (in `src/jira/issueClient.ts`)

**What it does:** asks Jira for the current status of every key, as the person using the app, and always returns one answer per key.

- It removes duplicate keys first, then sends them to Jira's bulk fetch endpoint in batches of up to 100, asking only for each issue's summary and status.
- In production the request runs with `api.asUser()`, so Jira only returns issues that person is allowed to see.
- Every key gets one of three results:
  - **found**: Jira returned it, with its status name and status category (to do, in progress, done);
  - **unavailable**: Jira didn't return it. It might not exist, might have moved, or the person might not have permission. All three look the same on purpose, so the app never reveals that a private issue exists;
  - **error**: the request failed (network problem, rate limit, server error, permission refusal).
- If Jira rejects a whole batch as a bad request, it splits the batch in half and tries again, so one bad key can't hide the others.
- The one error it does not swallow is Forge's "this user needs to allow access" error, so Forge can show its consent screen.

## 3. `classifyLine` (in `src/core/classifier.ts`)

**What it does:** decides the label for one line and writes the reasons.

It checks in this order:
1. No key on the line: **needs review** ("no linked work to check").
2. Any linked issue was found and is **not** in the Done category: **open work**, naming each unfinished issue and its status. If some other keys were unknown too, it lists them as well.
3. Any linked issue is unknown (unavailable or error): **needs review**. Unknown is never counted as done.
4. Every linked issue was found and is Done: **linked work complete**, plus a reminder that Done in Jira does not confirm the change is deployed or released.

A line with keys but no claim text is downgraded to needs review, because there's nothing to publish.

---

## Quiz

1. A line says `New export button [ABC-12] [abc-12]` and ABC-12 is Done. What label does it get, and what extra note appears?
2. A line links two issues. One is Done; Jira doesn't return the other because the user can't see it. What label does the line get, and what does the user see for the hidden issue?
3. Why does ShipCheck call Jira with `asUser()` rather than `asApp()`?

### Answers

1. **Linked work complete.** The duplicate is counted once and the reasons include "Duplicate key on this line counted once: ABC-12", plus the reminder that Done does not mean deployed.
2. **Needs review.** The hidden issue shows "Not found or no access", the same text as a key that doesn't exist, so the app doesn't reveal that a private issue exists. Unknown is never treated as done.
3. So Jira applies the user's own permissions. The app only sees issues that person can already browse, and never reads data the user couldn't see themselves.
