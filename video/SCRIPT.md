# ShipCheck demo video: script and edit plan

Target length: about 2 minutes (the Codegeist limit is under 5). 1920×1080, 30 fps.

**Narration:** AI-generated with ElevenLabs, voice **"Andrew - Clear & Trustworthy"** (`WIi4Wzyjc860r5dZ3gjK`), model `eleven_v4`, one file per line in `video/assets/voice/`. Disclosed in `AI_USE_LOG.md` and `docs/SUBMISSION.md`. No music or sound effects.

**Footage:** only real screen recordings of the deployed app on your own dev site, showing issues **you** created. Until you record them, the edit uses labelled grey slates; never submit a cut that still has a slate in it. Recording steps: `video/README.md`.

Every claim below was checked against the code: the labels and their rules (`src/core/classifier.ts`), the verdict headline (`src/core/verdict.ts`), the asUser call and single scope (`src/index.ts`, `manifest.yml`), the identical text for private and missing issues (`src/jira/issueClient.ts`), the draft sections (`src/core/draft.ts`), and the Refresh button (`src/frontend/index.tsx`).

| # | Narration (exact text sent to ElevenLabs) | Picture | Footage file |
|---|---|---|---|
| 1 | This claim is about to go into the release notes. Jira says the work behind it is still in review. ShipCheck catches that before anyone publishes it. | Cold open: the verdict banner ("Hold 2 claims: linked work is still open" with the seven lines below) and the open-work row, close up | `assets/footage/01-cold-open.mp4` |
| 2 | ShipCheck is a Forge app on a Jira project page. It checks release-note claims against live Jira status. | Title card, then your Jira project: click ShipCheck in the sidebar; the empty state and label legend show | `assets/footage/02-open-app.mp4` |
| 3 | Paste your release notes, one claim per line, with Jira keys in brackets. Then select Check claims. | Paste your text into the Release notes box, click Check claims | `assets/footage/03-paste-check.mp4` |
| 4 | The headline tells you what to hold. Every claim gets one of three labels. Linked work complete means every linked issue is in a Done status. Open work means at least one issue isn't done yet, and ShipCheck names it. | Verdict banner, then slowly over the complete row and the open-work row (status lozenges, issue summaries, Why column) | `assets/footage/04-results.mp4` |
| 5 | Needs review covers a claim with no key, a key that doesn't exist, or an issue you can't see. Unknown is never counted as done. | The three needs-review rows | `assets/footage/05-needs-review.mp4` |
| 6 | ShipCheck reads Jira as you, with one read-only scope. A private issue looks exactly like a missing one, so it never reveals that the issue exists. | Close on the two "Not found or no access" lozenges side by side; overlay card: "asUser · read:jira-work" | `assets/footage/06-private.mp4` |
| 7 | It never says deployed, either. Done in Jira isn't the same as released, so ShipCheck reminds you to confirm before you publish. | The "Done is not released" message | `assets/footage/07-not-released.mp4` |
| 8 | When the work moves, select Refresh statuses, and the claim updates from live Jira data. | Another tab: move the in-review issue to Done; back, click Refresh statuses; the row turns green | `assets/footage/08-refresh.mp4` |
| 9 | Finally, copy the draft for human review. It's grouped into claims to confirm, claims to hold, and claims that need review. | Scroll to the draft box, select all, copy | `assets/footage/09-draft.mp4` |
| 10 | ShipCheck. Built on Forge with UI Kit and the Jira REST API. Read-only, no external services, and no AI inside the app. | Closing card | none |

## What to paste while recording

Use keys from issues **you** created on the dev site (see `docs/DEMO_SCRIPT.md` for the table of roles). Seven lines:

```
- ________________________________ [____]           (Done)
- ________________________________ [____, ____]     (Done + In Review)
- ________________________________ [____]           (To Do)
- ________________________________ [____] [____]    (same Done key twice)
- ________________________________ [____]           (issue the demo user can't see)
- ________________________________                  (no key)
- ________________________________ [____]           (key that doesn't exist)
```

Line 1 of the narration refers to the second line (Done + In Review): make its claim something that would really be awkward to publish early.
