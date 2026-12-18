# ShipCheck: two-minute YouTube demo outline

> The final cut now follows `video/SCRIPT.md` (AI narration already generated) and `video/README.md` (what to record). Use sections 1 and 2 below to create your issues and the text to paste. The shot list in section 3 is the earlier self-narrated plan, kept as a fallback if you'd rather narrate it yourself.

Record with **your own issues on your own development site**. Do not invent issues, customers or numbers for the video; the blanks below are for real keys you create on the dev site. Fill every `____` before recording.

Use no third-party music unless you have the rights, and keep personal info (email, other tabs, bookmarks) off screen.

## 1. Prepare issues on your dev site

Create these in a project on your dev site (any names you like; describe real work you might plausibly ship). Write the keys Jira assigns in the blanks.

| Role in the demo | Your issue key | Summary you used | Status to set |
|---|---|---|---|
| Finished work | `____` | ____ | Done |
| Second finished work | `____` | ____ | Done |
| Work still in review | `____` | ____ | In Progress / In Review |
| Work not started | `____` | ____ | To Do |
| Issue the demo user **cannot** see | `____` | ____ | Done, in a project or security level the demo user can't browse |
| Key that does not exist | `____` | (none) | pick a number above your highest issue |

## 2. Text to paste (fill in your keys and claims)

```
- ________________________________ [____]
- ________________________________ [____, ____]
- ________________________________ [____]
- ________________________________ [____] [____]
- ________________________________ [____]
- ________________________________
- ________________________________ [____]
```

Line by line, that's: the finished issue; the second finished issue plus the in-review one; the not-started one; the same finished key written twice (once lower-case); the hidden issue; a claim with no key; the key that does not exist.

## 3. Shot list (about 2:00)

| Time | Screen | Say (in your own words) |
|---|---|---|
| 0:00-0:15 | Title card: "ShipCheck" plus one line on what it does | The problem: release notes get written from memory and roadmaps, and sometimes claim work that isn't finished. ShipCheck checks each claim against live Jira status before anyone publishes it. |
| 0:15-0:30 | Your Jira project, then ShipCheck in the project sidebar (show the empty state) | It's a Forge app on a Jira project page. It's read-only and reads Jira as you, so it only sees issues you can see. |
| 0:30-0:45 | Paste your text, select **Check claims** | One claim per line, Jira keys in brackets. |
| 0:45-1:15 | Results table, row by row | Finished claim: linked work complete. Mixed claim: open work, and it names the issue that's still in review. Not-started claim: open work. Duplicate key: counted once. Hidden issue and missing key: both needs review, both shown as "Not found or no access", so the app doesn't reveal whether a private issue exists. The claim with no key: needs review. |
| 1:15-1:25 | The "Done is not deployed" message | Done in Jira isn't the same as released, so ShipCheck never says deployed. |
| 1:25-1:45 | In another tab move `____` (the in-review issue) to Done, come back, select **Refresh statuses** | The mixed claim flips to linked work complete. |
| 1:45-1:55 | Draft for human review: select all and copy | The draft is grouped into confirm, hold and needs review, ready for a human to check. |
| 1:55-2:05 | Closing card | Read-only, one scope, no external AI, built on Forge. |

Before uploading, watch it once and check that every result on screen matches what you say. Keep it under 5 minutes; upload to YouTube as **Public**.
