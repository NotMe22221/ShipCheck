# ShipCheck

**Check release-note claims against live Jira status before marketing publishes them.**

Paste release notes with Jira keys in brackets. ShipCheck reads each linked issue's current status, as you, and labels every claim **linked work complete**, **open work** or **needs review**, with links, reasons and a copyable draft for human review. Read-only, one Jira scope, no external services.

Codegeist 2026 entry · **Apps for Business Teams** · Atlassian Forge (UI Kit, TypeScript) · Jira project page

| | |
|---|---|
| Source | https://github.com/NotMe22221/ShipCheck |
| Run the checks | `npm install` then `npm run check` (60 tests, typecheck, bundle, manifest) |
| Install on Jira | [docs/SETUP.md](docs/SETUP.md) (deploy, install, judge installation link) |
| How it works | [docs/KEY_FUNCTIONS.md](docs/KEY_FUNCTIONS.md) |
<!-- After recording: add a row "Demo video | <YouTube link>" and a screenshot of the real app (docs/screenshot.png) below this table. -->

## The problem

Release notes and launch posts are often drafted from roadmaps, chat threads and memory. A claim can go out for work that is still in review or was descoped, and then public copy has to be corrected. The status that would have caught it is already in Jira, just not in front of the person writing.

## What ShipCheck does

1. A marketer opens **ShipCheck** from the Jira project sidebar.
2. They paste release notes, one claim per line, with Jira keys in brackets:
   ```
   - <claim text> [<issue key>]
   - <claim text> [<issue key>, <issue key>]
   - <claim text with no key>
   ```
   The input box shows only a format hint; the app ships with no prefilled claims or keys.
3. ShipCheck reads the **current** status of every linked issue **as that user**, and labels each line:

| Label | When |
|---|---|
| **linked work complete** | Every linked issue was found and is in Jira's *Done* status category. |
| **open work** | At least one linked issue was found and is not done (To Do, In Progress, In Review...). |
| **needs review** | No key on the line, or a linked issue is missing, private to this user, or could not be loaded. Unknown is never counted as done. |

4. Each line shows links to the issues, their status, and the reasons for the label.
5. **Refresh statuses** re-checks the same text after work moves in Jira.
6. A **draft for human review** groups claims into "confirm availability", "hold" and "needs review", ready to copy into a review doc.

ShipCheck never says a feature is *deployed* or *released*. "Done" in Jira only means the linked work is marked complete; the UI and the draft say so every time.

## Safety and permissions

- **Read-only.** One scope: `read:jira-work`. The app never creates, edits or transitions issues.
- **Current user only.** All Jira calls use `api.asUser()`, so Jira applies the user's own Browse Projects and issue-security permissions. A private issue looks exactly like a missing one ("Not found or no access"), so ShipCheck does not reveal that it exists.
- **No external services, no AI API.** No egress permissions; nothing leaves Atlassian. Classification is deterministic rules, tested.
- **No demo data in the app.** It starts with an empty state and a format hint. Fictional fixtures live only in `test/fixtures/` for automated tests; `test/productionGuard.test.ts` fails if `src/` imports them or if `src/` or `manifest.yml` contains key-shaped sample data or demo wording.

## How it works

```
src/
  index.ts                 Forge resolver: checkReleaseNotes -> api.asUser().requestJira(bulkfetch)
  frontend/index.tsx       UI Kit project page (TextArea, DynamicTable, Lozenge, Link, buttons)
  core/parser.ts           One claim per line, bracketed key references, de-duplication, limits
  core/classifier.ts       The three labels and their reasons
  core/draft.ts            Copyable draft for human review
  core/verdict.ts          One-line headline above the results (hold / check / all complete)
  core/checkReleaseNotes.ts  parse -> fetch -> classify -> draft (Jira call injected)
  jira/issueClient.ts      POST /rest/api/3/issue/bulkfetch in chunks of 100; errors -> unknown
test/                      Vitest suites + fictional fixture (fakeJira.ts)
manifest.yml               jira:projectPage + function, scope read:jira-work, runtime nodejs24.x
```

Jira API: `POST /rest/api/3/issue/bulkfetch` with `fields: ["summary","status"]` (up to 100 keys per call, classic scope `read:jira-work`). Keys Jira does not return become "unavailable"; HTTP errors, rate limits and network failures become "error". Both classify as *needs review*. If Jira rejects a batch with 400, ShipCheck splits it in halves so one bad key cannot hide the status of the others.

## Run locally

```powershell
npm install
npm test           # parser, classifier, verdict, Jira client, end-to-end and production-guard tests
npm run build      # TypeScript typecheck + esbuild bundle check of resolver and frontend
npm run lint:manifest  # validates manifest.yml with Atlassian's @forge/manifest schema package
npm run check      # all three
forge lint         # full Forge lint; needs Node 22.23.4+/24.22.1+, the Forge CLI and `forge login`
```

Deploying and installing need an Atlassian account: see [docs/SETUP.md](docs/SETUP.md). Demo video: [video/README.md](video/README.md) (script, AI narration, edit, recording steps). Devpost text draft: [docs/SUBMISSION.md](docs/SUBMISSION.md). Rules checklist: [docs/SUBMISSION_CHECKLIST.md](docs/SUBMISSION_CHECKLIST.md). How the core works: [docs/KEY_FUNCTIONS.md](docs/KEY_FUNCTIONS.md).

## Limits

- Up to 200 non-empty lines, 20,000 characters and 500 unique keys per check.
- A key for a moved issue is reported as unknown rather than guessed.
- Status category comes from Jira workflows; a team that marks unfinished work "Done" will see it as complete.

## License

MIT. See [LICENSE](LICENSE).
