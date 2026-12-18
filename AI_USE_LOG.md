# AI use log

ShipCheck was built with help from Claude (Anthropic) in Claude Code. The app itself uses no AI at runtime.

| Date | What the AI did | What the human does |
|---|---|---|
| 2026-12-17 | Read the Codegeist 2026 overview and official rules; confirmed the submission period (Oct 27 to Dec 22, 12:00 PT) allows building now and nothing forbids AI-assisted development. | Re-read the rules before submitting. |
| 2026-12-17 | Checked official Forge docs: `jira:projectPage` manifest, runtime names, UI Kit components, Forge resolver, `requestJira` asUser/asApp, distribution / installation link steps, getting started. Checked Jira REST v3 docs for `POST /rest/api/3/issue/bulkfetch` and its `read:jira-work` scope. | Confirm with `forge lint` after `forge register`. |
| 2026-12-17 | Wrote the TypeScript source (parser, classifier, draft, Jira client, resolver, UI Kit page), manifest, tests with a fictional fixture, build check script and docs (README, SETUP, DEMO_SCRIPT, SUBMISSION). | Review the code, run it on a dev site, record the demo, own every submission decision. |
| 2026-12-17 | Ran 51 tests, typecheck, esbuild bundle check and manifest validation with `@forge/manifest` (all pass). `forge lint` could not run: Forge CLI 16.2.0 requires Node 24.22.1+, this machine has 24.18.1. | Update Node, then run `forge lint`. |
| 2026-12-17 | Did not log in, deploy, install, share, publish or submit anything. | Do every [AUTH]/[APPROVAL] step in docs/SETUP.md. |
| 2026-12-17 | Removed all demo text from the app: the input now shows only a format hint and the page opens on an empty state. Scrubbed sample keys from code comments. Extended the production-guard test to fail on key-shaped data or demo wording in `src/` and `manifest.yml`. | Keep fake data in `test/fixtures/` only. |
| 2026-12-17 | Rewrote the demo outline and setup steps to use the user's own dev-site issues, with blanks to fill in. Fixed misleading judge example ("is live"). Softened problem-statement wording that asserted unmeasured facts. | Fill the blanks with real keys before recording. |
| 2026-12-17 | Pre-submission review: rules checklist (`docs/SUBMISSION_CHECKLIST.md`), secrets and asset scan of files and git history, public repo check. Added 400 batch splitting in the Jira client with a test. Wrote `docs/KEY_FUNCTIONS.md`. 55 tests, typecheck, bundle check and manifest validation pass. | Resolve the flags in the checklist. |
| 2026-12-17 | At the user's request, upgraded system Node from 24.18.1 to 24.24.0 with the official nodejs.org MSI (SHA-256 and OpenJS Foundation signature checked; user approved the admin prompt). Installed Forge CLI 16.2.0 globally and set its usage analytics to off. `forge lint` then stopped with NOT_LOGGED_IN: it needs `forge login`. | Run `forge login`, `forge register`, then `forge lint`. |

Design choices made with AI help and accepted by the human: read-only single scope; `asUser` only; unknown issues never count as done; private and missing issues reported identically; no "deployed" conclusion.
