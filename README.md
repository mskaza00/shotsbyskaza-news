# Shots by Skaza News (news.shotsbyskaza.com)

Plain HTML/CSS/JS. No build step.

## Put it on GitHub Pages
1. Create a new repo (e.g. `shotsbyskaza-news`) and upload everything in this folder to the repo root.
2. Repo > Settings > Pages > Deploy from branch > `main` / root.
3. Under Custom domain enter `news.shotsbyskaza.com` (the included `CNAME` file does this too). Tick Enforce HTTPS once available.
4. At your domain registrar add a DNS record: type `CNAME`, host `news`, value `mskaza00.github.io`.
5. Until the domain is live, the site works at `https://mskaza00.github.io/<repo-name>/`.

## Publish a story (about 5 minutes)
1. Add photos to `images/` (resize to ~2000px wide so pages load fast).
2. Copy `articles/welcome.json` to `articles/<new-slug>.json` and edit it.
   - `body` items are paragraphs (strings) or photo blocks: `{"img":"images/x.jpg","caption":"..."}`
   - optional: `cover`, `coverAlt`, `coverCaption`, `gallery` (list of image paths)
3. Add one entry to `articles/index.json` (slug, title, summary, category, date, cover).
4. Commit. The site updates in about a minute.

## Edit these
- `app.js` top: `SITE` (parent site URL, Instagram link, email).
- Category links in `layout()` in `app.js`, to match what you actually cover.
- `about.html`: keep it factual and current.
