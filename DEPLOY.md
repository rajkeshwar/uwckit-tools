# Deploying to Vercel — one repo, five projects

One GitHub repo → **five Vercel projects**, each with its own *Root Directory* and domain.

| Vercel project (suggested name) | Root Directory   | Domain                      |
|---------------------------------|------------------|-----------------------------|
| `uwckit-website`                | `uwc-website`    | https://uwckit.com          |
| `uwckit-resume`                 | `uwc-resume`     | https://resume.uwckit.com   |
| `uwckit-bookcraft`              | `uwc-bookcraft`  | https://bookcraft.uwckit.com|
| `uwckit-pdfstudio`              | `uwc-pdfstudio`  | https://pdfstudio.uwckit.com|
| `uwckit-proshot`                | `uwc-proshot`    | https://proshot.uwckit.com  |

Each app folder has its own `vercel.json` (install, build, output, headers, and an *Ignored Build Step*
so a commit only rebuilds the projects whose files changed). **Do not create a project for the repo root.**

## Per project (repeat 5×)

1. Vercel dashboard → **Add New… → Project** → import the GitHub repo.
2. **Root Directory:** click *Edit* and pick the folder from the table.
3. **Framework Preset:** `Other`. Leave Build/Output/Install commands as they are (they come from `vercel.json`).
4. Expand **Root Directory → "Include source files outside of the Root Directory in the Build Step"** and make sure
   it is **ON** (the apps import `../shared`, `../scripts`, `../seo`, and installs run from the repo root).
5. **Node.js version:** Settings → General → `20.x` or `22.x`.
6. No environment variables are required. (`SITE_ORIGIN` / `SITE_DOMAIN` are optional overrides.)
7. **Deploy.**

> Already have projects from the earlier setup? Open each one → Settings → General and change *Root Directory*
> (and the toggle in step 4), then Deployments → *Redeploy*. The old root-level project (`site-dist`) can be deleted.

## Domains

For each project: **Settings → Domains → Add** the domain from the table.

- `uwckit.com` → add to `uwckit-website`; also add `www.uwckit.com` and set it to *Redirect to uwckit.com*.
- Subdomains → add `resume.uwckit.com`, `bookcraft.uwckit.com`, `pdfstudio.uwckit.com`, `proshot.uwckit.com` to their projects.
- **DNS:** if the domain uses Vercel nameservers nothing more is needed. Otherwise at your DNS host add
  `A  @  76.76.21.21` and `CNAME  resume|bookcraft|pdfstudio|proshot|www  cname.vercel-dns.com`
  (use the exact values Vercel shows in the Domains tab if they differ).

## After the first deploy — checklist

- `https://uwckit.com/` shows the landing page; `/sitemap.xml` and `/robots.txt` load.
- Each subdomain opens its tool, and "View page source" shows `<link rel="canonical" href="https://<tool>.uwckit.com/">`.
- BookCraft → export EPUB works (serverless function `uwc-bookcraft/api/export-epub.js`).
- Submit `https://uwckit.com/sitemap.xml` and each subdomain's sitemap in Google Search Console
  (add `uwckit.com` as a *Domain property* once; it covers all subdomains).

## Local commands

```bash
npm install                      # once, at the repo root
npm run build -w uwc-website     # → uwc-website/dist
npm run build -w uwc-resume      # same pattern for uwc-bookcraft / uwc-pdfstudio / uwc-proshot
npm run build:site               # legacy: everything under one domain in site-dist/ (sub-paths)
```
