# ShipCheck: two-minute YouTube demo outline

All names, projects and issues are fictional: project **Northwind Notes (NWN)**, product "Northwind". No real company data, no third-party trademarks besides Atlassian/Jira as the platform, no copyrighted music (silence or royalty-free you have rights to).

Before recording, create these issues on your dev site (adjust numbers to what Jira assigns):

| Key | Summary | Status |
|---|---|---|
| NWN-101 | Export dashboards to PDF | Done |
| NWN-102 | Search index rebuild | Done |
| NWN-108 | Search ranking tweaks | In Review |
| NWN-115 | Dark mode for mobile | To Do |
| NWN-120 | SSO for guest users | Done |
| NWN-130 | Enterprise pricing page | Done, but in a project the demo user cannot browse |

Paste text:
```
- Export any dashboard to PDF [NWN-101]
- Search is faster and smarter [NWN-102, NWN-108]
- Dark mode arrives on mobile [NWN-115]
- Guest users can sign in with SSO [NWN-120] [nwn-120]
- New pricing page for enterprise [NWN-130]
- Improved onboarding emails
- Offline mode [NWN-999]
```

## Shot list (about 2:00)

| Time | Screen | Voiceover (say it in your own words) |
|---|---|---|
| 0:00-0:15 | Title card: "ShipCheck: check launch claims against Jira" | "Marketing writes release notes from memory and roadmaps. Sometimes a claim goes out for work that isn't finished. ShipCheck checks every claim against live Jira status before it's published." |
| 0:15-0:30 | Jira project NWN, click ShipCheck in the sidebar | "It's a Forge app on a Jira project page. It's read-only and it reads Jira as you, so it only sees issues you can see." |
| 0:30-0:45 | Paste the text, click Check claims | "One claim per line, Jira keys in brackets. Click Check claims." |
| 0:45-1:15 | Results table; hover each row | "PDF export: its issue is Done, so linked work complete. Search: one issue is still in review, so open work. Dark mode: To Do. The SSO line lists the same key twice; it's counted once. The pricing line links an issue I can't see, and Offline mode links a key that doesn't exist. Both are needs review. ShipCheck never treats unknown as done, and it doesn't reveal whether a private issue exists. The onboarding line has no key at all, so it needs review too." |
| 1:15-1:25 | Point at the "Done is not deployed" message | "Done in Jira isn't the same as shipped, so ShipCheck never says deployed. It tells you to confirm availability." |
| 1:25-1:45 | Switch tab, move NWN-108 to Done, come back, click Refresh statuses | "When engineering finishes the work, I refresh. The search claim flips to linked work complete." |
| 1:45-1:55 | Scroll to Draft for human review, select and copy | "Then I copy a draft, grouped into confirm, hold and needs review, into our review doc." |
| 1:55-2:05 | Closing card: "Read-only, one scope, no external AI. Built on Forge." | "ShipCheck: confident launches, backed by what Jira actually says." |

Tips: record at 1080p, zoom the browser to 125%, hide bookmarks and any personal info, and keep the video under 5 minutes (judges need not watch past 5).
