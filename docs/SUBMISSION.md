# Devpost submission draft (edit before pasting)

**Name:** ShipCheck

**Tagline:** Check launch claims against live Jira status before they go public.

**Category:** Apps for Business Teams. Bonus prizes: none selected.

**Source code:** https://github.com/NotMe22221/ShipCheck

## Inspiration
Release notes and launch posts are often drafted from roadmaps and memory. If a claim covers work that's still in review, public copy may have to be corrected later. The information to prevent that is already in Jira; it just isn't in front of the marketer.

## What it does
ShipCheck is a Jira project page. A marketer pastes release notes, one claim per line, with Jira keys in brackets. ShipCheck reads each linked issue's current status as that user and labels every line:
- **linked work complete**: every linked issue is in Jira's Done status category;
- **open work**: at least one linked issue is not done;
- **needs review**: no key, or an issue that is missing, private to the user, or failed to load.

Each line shows issue links, statuses and reasons. Refresh statuses re-checks after work moves. A copyable draft groups claims for human review. ShipCheck never claims Done means deployed, and never treats unknown as done.

## How we built it
- Forge app in TypeScript: `jira:projectPage` module with UI Kit (`render: native`) and a Forge resolver function.
- The resolver calls `POST /rest/api/3/issue/bulkfetch` with `api.asUser()` in chunks of 100, requesting only `summary` and `status`.
- Pure, tested modules for parsing, classification and drafting. The Jira call is injected so the tests run against a fictional fixture; production runs against Jira only.
- One scope, `read:jira-work`. No egress, no external AI, no storage.

## How it meets the technology requirement
Built on Atlassian Forge with a Forge manifest, a `jira:projectPage` UI Kit module and a Forge function resolver. It integrates with Jira through the Jira Cloud REST API via `@forge/api` `requestJira` as the current user.

## Challenges
Being honest about uncertainty: a private issue and a missing issue must look the same, Jira errors must never upgrade a claim, and the word "deployed" never appears as a conclusion.

## What's next
Paste from Confluence pages, fixVersion awareness, and a Rovo action that runs the same check from chat.

## Demo video
<YouTube link>. The narration is an AI voice generated with ElevenLabs. The footage is a screen recording of ShipCheck running on our Jira development site, with issues we created for the demo.

## AI disclosure
Built with help from Claude (Anthropic) in Claude Code; see `AI_USE_LOG.md` in the repo. Demo narration: ElevenLabs AI voice. ShipCheck itself uses no AI at runtime.

## Testing instructions for judges
1. Install with the installation link on a Jira Cloud site where you are admin.
2. Open any Jira project and choose **ShipCheck** in the project sidebar. Accept **Allow access** (the app reads Jira as you).
3. Create two or three issues and move one to Done and one to In Progress (or use existing issues).
4. Paste four lines in this format, using keys from your own site, and select **Check claims**:
   ```
   <any claim> [<key of an issue in Done>]
   <any claim> [<key of an issue in Done>, <key of an issue In Progress>]
   <any claim> [<a key that does not exist on your site>]
   <any claim with no key>
   ```
   Expected: linked work complete, open work, needs review, needs review.
5. Move an issue to Done in another tab and select **Refresh statuses**.
No configuration, external accounts or integrations are needed.
