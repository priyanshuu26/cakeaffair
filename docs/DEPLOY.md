# Deploying to Netlify

Short, practical guide for this project and for any new static site (portfolio, another client, …).

## One-time setup
- The Netlify CLI is a dev dependency (`npx netlify …`).
- Log in once: `npx netlify login`, then click **Authorize** in the browser.

## Update this site (the usual case)
```bash
npm run build                                   # makes the dist/ folder
npx netlify deploy --dir dist --no-build        # DRAFT: gives a private preview link to check first
npx netlify deploy --prod --dir dist --no-build # LIVE: replaces the production site
```
Always check the draft link before the `--prod` deploy. Building locally (`--no-build`) means Netlify doesn't spend build minutes.

## Put a brand-new site on Netlify (portfolio, another client)
From inside the new project's folder:
```bash
npm run build
npx netlify sites:create --name my-portfolio    # pick any free name → my-portfolio.netlify.app
npx netlify link --name my-portfolio
npx netlify deploy --prod --dir dist --no-build
```
For a plain HTML site with no build step, use the folder that contains `index.html` instead of `dist`.

**No terminal option:** go to https://app.netlify.com/drop and drag the `dist` folder onto the page.

## Auto-deploy from GitHub (optional)
In Netlify: **Add new project → Import an existing project → GitHub** → choose the repo.
- Build command: `npm run build`
- Publish directory: `dist`

Every `git push` to the main branch then redeploys automatically. Pull requests get their own preview links.

## Order form (Netlify Forms)
Orders only arrive once this is set up:
1. In the Netlify project, open **Forms** and choose **Enable form detection**.
2. Deploy again. Netlify only finds forms during a deploy made after detection is on.
3. Check that a form called `cake-order` is listed under **Forms**.
4. In the project's notification settings, add an **email notification** for form submissions on `cake-order`, sent to the bakery's Gmail.
5. Send a test order from the live site and check the Gmail inbox and its spam folder. If it is missing, look in **Forms**, including the spam submissions.

Submissions are also kept in **Forms** in the dashboard. Sending never works on `localhost`; the form shows an error there on purpose.

## Private vs public
New projects may start **protected** (visitors see a Netlify login). To make a site public:
**Project configuration → Access & security → Visitor access → turn protection off.**

## Names and domains
- **Rename the free address:** Project configuration → General → Project details → **Change project name** (free; changes `xxx.netlify.app`).
- **Custom domain** (e.g. `bakery.com`):
  1. Buy it at a registrar (~$10–15/year).
  2. In Netlify: **Domain management → Add a domain**.
  3. Follow the DNS steps.

  HTTPS is free and automatic. After it's connected, update `site` in `astro.config.mjs` to the new domain and redeploy.

## Free plan notes
The free plan has a monthly allowance shared by all your projects; every production deploy and visitor traffic use some of it. Check **Team → Usage** now and then.

## Useful commands
| Command | What it does |
|---|---|
| `npx netlify status` | which account/project you're linked to |
| `npx netlify open` | open this project's Netlify dashboard |
| `npx netlify sites:list` | all your projects |
| `npx netlify deploy --dir dist --no-build` | draft preview deploy |
| `npx netlify deploy --prod --dir dist --no-build` | live deploy |
