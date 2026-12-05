# ShotsBySkaza News

Lives at `shotsbyskaza.com/news/`. It uses the site's own `css/style.css` (plus `css/news.css`), logo and nav, so there is nothing separate to host.

## Publish a story
1. Upload the game photos to `photos/sports/` as usual. The GitHub Action makes the web-sized versions in `display/` and `thumbs/` (the same names, ending in `.webp`).
2. Copy `news/articles/_template-recap.json` to `news/articles/<short-slug>.json` and fill it in.
   - Photo paths look like `display/sports/_F2A1136.webp` (no `../`).
   - Body items are paragraphs (text) or photo blocks (`{"img": "...", "caption": "..."}`).
3. Add one entry to `news/articles/index.json` (slug, title, summary, category, date, cover). The slug must match the file name. Newest date shows first.
4. Commit. The story is live in about a minute.

## Standards
- Only publish what you attended or confirmed. Check names, spelling and scores against the roster, stat sheet or a coach.
- Credit every photo. Fix mistakes quickly and say what changed on the story.
- The sitemap picks up new stories the next time the photo Action runs, or run it by hand from the Actions tab.
