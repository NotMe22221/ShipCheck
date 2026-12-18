# ShipCheck demo video

| File | What it is |
|---|---|
| `SCRIPT.md` | Narration lines, the picture for each, and the footage file each needs |
| `captions.srt` | Captions for the narration (upload to YouTube with the video) |
| `film/` | HyperFrames project: title and closing cards, captions, label chips, AI narration, footage slots |
| `film/assets/voice/01-10.mp3` | AI narration, ElevenLabs voice "Andrew - Clear & Trustworthy" (model `eleven_v4`), one take per line |
| `film/assets/footage/` | **Empty: your screen recordings go here** |
| `ShipCheck-demo.mp4` | The final render (kept out of git; you upload it to YouTube) |

**Status:** edit, narration and captions are built (1:42). The nine footage slots are labelled placeholders, because ShipCheck has not run in Jira yet. Never upload a cut that still shows "FOOTAGE SLOT … PLACEHOLDER".

## 1. Deploy and install on your dev site (you do these)

From `ShipCheck/` in PowerShell:

```powershell
forge login
```
Use your Atlassian email and an API token from id.atlassian.com/manage-profile/security/api-tokens.

```powershell
forge register
```
Replaces the placeholder app id in `manifest.yml`. Commit that change.

```powershell
forge site provision
```
Gives you a free Codegeist dev site. Skip this if you already have one.

```powershell
forge lint
```

```powershell
forge deploy
```

```powershell
forge install --demo-site
```
Or use `forge install --site <your-site>.atlassian.net --product jira`.

Open a Jira project, choose **ShipCheck** in the project sidebar and accept **Allow access**. If the page or the consent prompt doesn't appear, stop and tell Claude what you see.

## 2. Create real issues

Follow `docs/DEMO_SCRIPT.md` section 1: create your own issues (Done, In Review, To Do, one the demo user can't see) and write their keys in the blanks. Don't use the site's seeded demo data, and don't invent customers or numbers.

## 3. Record the nine clips

Record at 1920×1080 with a clean browser window (no bookmarks bar, other tabs or personal email on screen). Windows: Win+Alt+R (Xbox Game Bar), or any recorder. Save each clip into `film/assets/footage/` with exactly this name. Each should be **at least** this long; extra length is cut off.

| File | Length | Show |
|---|---|---|
| `01-cold-open.mp4` | 10 s | After Check claims: close on the verdict banner and the open-work row |
| `02-open-app.mp4` | 5 s | Project sidebar, click ShipCheck; empty state and label legend |
| `03-paste-check.mp4` | 8 s | Paste your seven lines, click **Check claims** |
| `04-results.mp4` | 15 s | Verdict banner, then slowly over the complete and open-work rows |
| `05-needs-review.mp4` | 10 s | The three needs-review rows |
| `06-private.mp4` | 11 s | The two "Not found or no access" rows |
| `07-not-released.mp4` | 9 s | The "Done is not released" message |
| `08-refresh.mp4` | 8 s | Move the in-review issue to Done in another tab, come back, **Refresh statuses** |
| `09-draft.mp4` | 9 s | Scroll to "Draft for human review", select all, copy |

The narration states facts about the app, not about your clips, so it doesn't need your keys. If what you recorded doesn't match a line (for example, Refresh doesn't turn the row green), don't use the line: tell Claude, which regenerates only that line.

## 4. Render

Rendering needs FFmpeg (one-time install):

```powershell
winget install --id Gyan.FFmpeg -e
```

Then, from `video/film` (open a new terminal after installing FFmpeg):

```powershell
node tools/build.mjs
```
This places every clip it finds and lists any slot still missing.

```powershell
npx hyperframes render --quality delivery --video-frame-format png -o ../ShipCheck-demo.mp4
```

Watch the whole MP4 once. Check that every caption matches the voice (caption timing is estimated, not word-aligned) and that no slate remains.

## 5. Upload (you)

YouTube, visibility **Public**. Add `captions.srt` as English subtitles. In the description, write: "Narration is an AI voice (ElevenLabs)." Paste the link into Devpost and into the README links table.

## Rules this cut follows

The cut is under 5 minutes, shows the real app working in Jira, and uses no music and no third-party logos. The AI narration is disclosed on the closing card, in `AI_USE_LOG.md` and in `docs/SUBMISSION.md`. The Codegeist rules say nothing against AI voices.
