# ShipCheck: honest judging review

Criteria from the Codegeist 2026 overview page (each 20%), read 2026-12-17 in the browser. Stage One is pass/fail: does it fit the theme and really use Forge and an Atlassian product. Scores are my estimate on a 1 to 5 scale, before and after today's changes. Nothing here has been seen by a judge.

**Stage One (pass/fail):** should pass. It is a Forge app (manifest, `jira:projectPage`, resolver) using the Jira REST API, in the Business Teams category. It is at risk only if the installation link or the video is missing or broken.

| Criterion | Before | After | Current strength | Remaining gap | Change that would raise it most |
|---|---|---|---|---|---|
| **Technological Implementation**: genuine, working, non-trivial, not a single hardcoded path | 3 | 3.5 | Real Jira data as the current user; batch fetch with chunking, 400 splitting and per-key error states; private and missing issues reported identically; 60 tests; no demo data in the app. | Never run on a real Jira site yet. One API call pattern; judges may see "lookup and label" as thin. | **Deploy and test on the dev site** (it's unproven until then). Beyond that, the next real step would be a `rovo:action` that reuses the same core (see below). |
| **Design**: complete, coherent product experience | 2.5 | 3.5 | Today: headline verdict above the table (hold / check / all complete), label legend in the empty state, visible field labels, loading button, retry on errors, issue summaries next to keys, clearer "Done is not released" note. | UI Kit only renders inside Jira, so none of this has been seen on screen. The draft is select-and-copy, not one click. | **Check the page on the dev site** and fix anything that looks off (spacing, long reasons). A screenshot in the README helps too. |
| **Potential Impact**: credible, specific case for a real problem and audience | 3 | 3 | Specific audience (marketing, release comms), specific failure (claims about unfinished work), a clear before-publish moment. | No user evidence; I must not invent any. Value depends on teams putting keys in their notes. | In the video and description, show the real moment: a claim that would have gone out is flagged as open work with the exact issue. If you have a real (even personal) experience of this, say it in your own words. |
| **Innovation/Idea**: creative, different from existing concepts | 3 | 3 | Release-claim verification against Jira status is an unusual angle; most release apps generate notes, this checks them. | No AI, Rovo or Teamwork Graph angle, which this year's theme leans toward. | A `rovo:action` ("check these release notes") would let any Rovo agent use it and could make the entry eligible for the Best Agents bonus. Not built: it is beyond the one-page brief and needs testing on a site. |
| **Presentation**: video shows it working end to end; clear pitch | 1 | 2.5 | Script opens on the core moment (open work caught before publishing). The ElevenLabs narration (10 lines), title and closing cards, captions and a 1:42 edit are built in `video/`, with every line matched to the code. | **No real Jira footage yet**, so there is no submittable video. | **Record the nine Jira clips** listed in `video/README.md` on your dev site, then render. This is the single biggest score lever. |

## Highest-impact changes made today

1. **First 10 seconds of the UI:** a one-line value statement, a "Release notes" field label, an empty state that explains the input, and a legend of what the three labels mean.
2. **Core demo moment:** a verdict banner above the table, e.g. "Hold 2 claims: linked work is still open", so the answer is visible before reading rows. Logic in `src/core/verdict.ts` with tests; it never says released.
3. **Context next to each key:** the issue summary appears under its key, so a reviewer can spot a claim linked to the wrong issue.
4. **Error and loading states:** loading button, an error message that keeps the text and offers **Try again**.
5. **Accessibility:** text labels tied to both text areas (`Label labelFor`), result labels are text (not color only), a descriptive table caption.
6. **README first screen:** what it is, how to run the checks, how to install, where the code walkthrough is.
7. **Setup docs:** use the organizers' `forge site provision` dev site; App ID and all required form fields added to the checklist.

## Top gaps not closed (owner: you)

1. **Never run in Jira.** Deploy to the dev site and walk through `docs/SETUP.md` step 6. Until then, everything on screen is unverified.
2. **No real footage.** Record the clips listed in `video/README.md` and render the final MP4.
3. **No installation link.** Production deploy, then Distribution > Sharing in the developer console, then test the link on a second site.
