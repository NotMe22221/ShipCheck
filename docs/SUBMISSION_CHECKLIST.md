# Codegeist 2026 pre-submission checklist: ShipCheck

Source: the official rules at https://codegeist2026.devpost.com/rules, the overview, resources and updates pages (including the organizers' submission checklist update), read 2026-12-17.
Deadline: **Tue Dec 22, 2026, 12:00 PM Pacific = 2:00 PM Central** (end of the Submission Period).

Status key: ✅ done and verified here · ⬜ yours to do (needs sign-in or approval) · ⚠️ done but not verifiable without a Jira site

## Eligibility and entry

| Rule requirement | Proof | Status |
|---|---|---|
| Entrant is at least the age of majority where they live, and not in an excluded country or list | Your own confirmation | ⬜ |
| Registered for the hackathon on Devpost ("Join hackathon") | Devpost account shows ShipCheck under My projects | ⬜ |
| Free Atlassian Cloud Developer access to use Forge | Atlassian account, dev site, `forge login` works | ⬜ |
| No financial or preferential support from Atlassian or Devpost | Your own confirmation | ⬜ |

## Project requirements

| Rule requirement | Proof | Status |
|---|---|---|
| Built on Atlassian Forge | `manifest.yml` (Forge manifest), `@forge/*` packages, `npm run lint:manifest` passes | ✅ |
| Integrates with at least one Atlassian product | Jira: `jira:projectPage` module plus `requestJira` to `POST /rest/api/3/issue/bulkfetch` (`src/index.ts`) | ✅ |
| Fits a category: Apps for Business Teams | Marketing users check release-note claims (README, SUBMISSION.md) | ✅ |
| New project, not published before the Submission Period, with a Forge manifest and at least one Forge module | Repo history starts 2026-12-17; one `jira:projectPage` module and one `function` module | ✅ |
| Third-party SDKs/APIs used under their terms | Only Atlassian `@forge/*`, React, and dev tools from npm. No external APIs, no egress, no AI API | ✅ |
| Original work, solely owned, open-source licences respected | All source written for this project; dependencies used as libraries | ✅ MIT `LICENSE` file matches `package.json` |
| Can be installed in a judge's test environment via an installation link | Needs production deploy plus Distribution > Sharing (SETUP.md steps 7 to 9) | ⬜ |
| Runs consistently and works as shown in the video | Unit tests pass locally; must be checked on a real Jira site (SETUP.md step 6, step 9) | ⚠️ |

## Submission requirements

| Rule requirement | Proof | Status |
|---|---|---|
| Demo video under 5 minutes showing the app working | Edit is 1:42 with narration and captions in `video/`; the nine footage slots still need real recordings (`video/README.md`) | ⚠️ |
| AI narration disclosed | ElevenLabs voice noted on the closing card, in `AI_USE_LOG.md` and in `docs/SUBMISSION.md`; also add it to the YouTube description | ⚠️ |
| Video public on YouTube, link in the form | YouTube link set to Public | ⬜ |
| No third-party trademarks, copyrighted music or material without permission in the video | The edit has no music and no third-party logos; keep other brands and tabs off screen while recording | ⚠️ |
| App ID from the Developer Console in the form (organizers' Dec 15 checklist update) | `app.id` in `manifest.yml` after `forge register` | ⬜ |
| Installation link for judges and the review team | Link from the developer console, tested on a second site (SETUP.md step 9) | ⬜ |
| All instructions needed to get the app working in a judge's environment | "Testing instructions for judges" in `docs/SUBMISSION.md` (no configuration needed) | ✅ |
| Text description of features and functionality | `docs/SUBMISSION.md` "What it does" | ✅ (draft) |
| Explain how the project meets the main technology requirement | `docs/SUBMISSION.md` "How it meets the technology requirement" | ✅ (draft) |
| Select category (and any bonus prizes, with write-up) | Apps for Business Teams; no bonus prize claimed | ⬜ (select in form) |
| English materials | All docs and UI text in English | ✅ |
| Every required form field: project start date, Forge feedback, AI tools and survey questions, eligibility checkboxes (organizers' checklist update) | Devpost form | ⬜ |
| Submission form completed during the Submission Period | Devpost form submitted before Dec 22, 12:00 PM PT | ⬜ |

## Local quality gates (run 2026-12-17)

| Check | Command | Result |
|---|---|---|
| Unit tests (parser, classifier, verdict, Jira client, end to end, production guard) | `npm test` | ✅ 60/60 pass |
| TypeScript typecheck against the real Forge types | `npm run typecheck` | ✅ |
| Bundle check of resolver and UI Kit frontend | `npm run bundle` | ✅ |
| Manifest schema validation (`@forge/manifest`) | `npm run lint:manifest` | ✅ |
| Full `forge lint` | `forge lint` | ⬜ not run yet: Node is now 24.24.0 and Forge CLI 16.2.0 is installed, but `forge lint` requires `forge login` first |

## Integrity review (2026-12-17)

| Area | Finding |
|---|---|
| Secrets | None found in tracked files or git history (tokens, passwords, keys). `.gitignore` excludes `.env`. |
| Copied assets | None: the repo has no images, fonts, audio or third-party text. |
| Demo or fake data in the app | None in `src/` or `manifest.yml`. The input shows only a format hint; first load shows an empty state. Enforced by `test/productionGuard.test.ts`. Fake data exists only in `test/fixtures/` for automated tests. |
| Misleading data | The app never fabricates statuses; unknown issues are never shown as done; private and missing issues look identical. |
| Unsupported claims | Problem statement reworded so it doesn't assert unmeasured facts. No user numbers, testimonials or performance claims. ShipCheck never says "deployed". |
| Public GitHub repo | The remote copy is behind local: it still has the older demo outline with fictional issues and the old example placeholder. Push the latest commits when you approve (see below). The commit author name and work email are public there. |

## Flags: could not verify here

1. **Behaviour on a real Jira site**, including the first-run **Allow access** prompt for `asUser`, issue links built from `siteUrl`, and how `issue/bulkfetch` reports nonexistent keys (handled either way: issue errors become "unavailable", a 400 is split so other keys still get checked).
2. **`forge lint`** (needs `forge login`), and whether `forge register` accepts the manifest as is.
3. **Installation link flow**: the developer console screens may differ from the docs.
4. **Eligibility** items only you can confirm.
