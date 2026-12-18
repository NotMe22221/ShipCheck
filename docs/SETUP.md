# ShipCheck setup, development install and judge installation link

Every step marked **[AUTH]** needs you to sign in or use a credential. Claude did none of these; they are yours to do. Steps marked **[APPROVAL]** deploy, install, share or publish something, so do them only when you are ready.

Deadline: **Tue Dec 22, 2026, 12:00 PM Pacific = 2:00 PM Central.** Leave at least half a day for steps 6 to 9.

## 0. Local prerequisites (no auth)

- **Node.js 22.23.4+ or 24.22.1+.** The Forge CLI 16.x refuses older versions. On this machine Node was updated to 24.24.0 and Forge CLI 16.2.0 was installed globally on 2026-12-17 (usage analytics set to off), so you can skip to step 1 here.
- In the project folder:
  ```powershell
  npm install
  npm run check
  ```
  (`check` = 60 unit tests + typecheck + bundle check + manifest schema validation.)
- Install the Forge CLI globally (no auth needed to install):
  ```powershell
  npm install -g @forge/cli
  ```
  ```powershell
  forge --version
  ```

## 1. Atlassian account **[AUTH]**

1. Create or sign in to an Atlassian account at https://id.atlassian.com.
2. Register for the hackathon on Devpost (Join hackathon) **[AUTH]** if you have not already.

## 2. Developer site **[AUTH]**

You need a Jira Cloud site where you are an admin. **Recommended by the Codegeist organizers:** the free, pre-configured Codegeist development site (Jira, Confluence, Rovo; active 90 days). After `forge login` in step 3, run:
```powershell
forge site provision
```
It prints the site name, URL and expiry when ready (Ctrl+C is safe; run it again to see the status). You can have one provisioned site at a time. Source: https://codegeist2026.devpost.com/resources

The provisioned site comes with Atlassian's seeded demo data. For the ShipCheck video, use only issues **you** create (see `video/SCRIPT.md`).

Alternatives: a Cloud Developer site from http://go.atlassian.com/cloud-dev. Write the site URL down, e.g. `your-site.atlassian.net`.

## 3. API token and Forge login **[AUTH]**

1. Go to https://id.atlassian.com/manage-profile/security/api-tokens.
2. Choose **Create API token with scopes**, name it (e.g. `forge-cli`), pick an expiry, select **Forge** as the app, confirm scopes, create, and copy the token. Treat it like a password; never commit it.
3. Log in:
   ```powershell
   forge login
   ```
   It asks for your email and the token. (Alternative: set `FORGE_EMAIL` and `FORGE_API_TOKEN` in your shell session only.)

## 4. Register the app (gives it a real app id) **[AUTH]**

`manifest.yml` ships with a placeholder id (`ari:cloud:ecosystem::app/00000000-...`). Replace it:
```powershell
forge register
```
Accept the developer terms if asked **[APPROVAL]**. This rewrites `app.id` in `manifest.yml`. Then:
```powershell
forge lint
```
Fix anything it reports before deploying.

## 5. Deploy and install on your development site **[AUTH] [APPROVAL]**

```powershell
forge deploy
```
On the provisioned Codegeist site (organizers' instructions):
```powershell
forge install --demo-site
```
Or on another site:
```powershell
forge install --site your-site.atlassian.net --product jira
```
(`forge deploy` uses the development environment by default. Run `forge install --help` if the flags differ in your CLI version.)

While iterating you can run `forge tunnel` to serve local code against the dev install.

## 6. Verify on the development site **[AUTH]**

1. Create a project on your dev site (your choice of name and key).
2. Create real issues there and move them to statuses that cover every case. Write the keys in the table in `docs/DEMO_SCRIPT.md`:
   - two issues in Done, one In Progress (or In Review), one To Do;
   - one issue in a project your **second, non-admin test user** cannot browse (use a permission scheme or issue security), to show the private case.
3. Open the project, choose **ShipCheck** in the project sidebar. The first time, Jira shows an **Allow access** screen because the app reads as you (`asUser`); accept it **[APPROVAL]**.
4. Paste the text from `docs/DEMO_SCRIPT.md` section 2 with your keys filled in, select **Check claims**, and confirm:
   - all-done line -> linked work complete
   - mixed or In Progress line -> open work
   - no-key, missing-key and private-key lines -> needs review, issue shown as "Not found or no access"
   - issue links open the right issues
5. Move the In Progress issue to Done, select **Refresh statuses**, confirm the line changes.
6. Check **Draft for human review** copies cleanly.

## 7. Deploy to production **[AUTH] [APPROVAL]**

The installation link only works for the **production** environment.
```powershell
forge deploy -e production
```
Optionally install it on your own site too, to test the production build:
```powershell
forge install -e production --site your-site.atlassian.net --product jira
```

## 8. Create the judge installation link **[AUTH] [APPROVAL]**

Follows Atlassian's "Start sharing your app" guide (https://developer.atlassian.com/platform/forge/distribute-your-apps/#start-sharing-your-app):

1. Open the developer console: https://developer.atlassian.com/console/myapps/
2. Select **ShipCheck**.
3. In the left menu choose **Distribution**, then **Distribution controls > Edit**.
4. Choose **Sharing** (not "Sharing within organization": judges are outside your org). Fill in the app details it asks for (name, description, your contact, privacy/data answers: ShipCheck stores nothing and sends nothing outside Atlassian). **Save changes**.
5. Select **Jira** as the product it can be installed on.
6. Copy the **installation link**.

Note: an app with a `licensing` section, or one submitted to Marketplace, cannot be shared by link. ShipCheck has neither.

## 9. Verify the judge link **[AUTH]**

Do this with a site that is not your development install, so you see what a judge sees:
1. Use a second Jira Cloud site where you are admin (another dev site, or a demo site), or uninstall from your dev site first.
2. Open the installation link in a browser signed in as that site's admin, choose the site, and install **[APPROVAL]**.
3. Open any project, choose ShipCheck, accept **Allow access**, run the sample and confirm results.
4. Paste the link into the Devpost form, with the judge instructions from `docs/SUBMISSION.md`.

## 10. Demo video and Devpost submission **[AUTH] [APPROVAL]**

1. Record the Jira footage and finish the video per `video/README.md` (under 5 minutes; the cut is about 2), using your own dev-site issues and no third-party music.
2. Upload to YouTube as **Public** **[AUTH]**.
3. Fill in Devpost: text from `docs/SUBMISSION.md`, YouTube link, installation link, **App ID** (the `app.id` in `manifest.yml` after `forge register`, also shown in the developer console), category **Apps for Business Teams** with a short explanation, testing instructions, project start date (2026-12-17), the Forge feedback, AI tools and survey questions, and the eligibility checkboxes. Submit before **Dec 22, 12:00 PM PT / 2:00 PM CT** **[AUTH] [APPROVAL]**.

## Summary: everything that needs authentication

| Step | Needs |
|---|---|
| Devpost registration and submission | Devpost login |
| Atlassian account | Atlassian ID |
| Developer site / demo site | Atlassian ID (site admin) |
| API token | Atlassian ID |
| `forge login` | Email + API token |
| `forge register`, `forge deploy`, `forge install`, `forge tunnel`, `forge deploy -e production` | Forge CLI logged in |
| `forge lint` | Forge CLI logged in (CLI 16.2.0 refuses to lint without `forge login`) |
| "Allow access" in Jira the first time the page opens | Signed-in Jira user (each judge too) |
| Developer console distribution / installation link | Atlassian ID (app owner) |
| Installing via the link | Admin of the target Jira site |
| YouTube upload | Google account |

No step needs a credit card. Forge LLMs and external AI are not used.
