/* =============================================================
   ShotsBySkaza News — renders stories from news/articles/*.json
   No build step. To publish: add a story file + one line in
   articles/index.json (see news/README.md).
   Image paths in story files are written as they appear in the repo,
   e.g. "display/sports/_F2A1136.webp" — this file adds the "../".
   ============================================================= */

(function () {
  function fmtDate(d) {
    return new Date(d + "T12:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  }
  function asset(p) {
    if (!p) return "";
    if (/^(https?:)?\/\//.test(p)) return p;
    return "../" + p.replace(/^\.?\//, "");
  }
  // Cards use the small version of a photo when the story points at display/…
  function thumb(p) {
    return asset(p ? p.replace(/^display\//, "thumbs/") : p);
  }
  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function media(story) {
    const box = el("div", "news-media" + (story.cover ? "" : " is-empty"));
    if (story.cover) {
      const img = document.createElement("img");
      img.src = thumb(story.cover);
      img.alt = story.coverAlt || "";
      img.loading = "lazy";
      box.append(img);
    } else {
      const img = document.createElement("img");
      img.src = "../shotsbyskazalogo.png";
      img.alt = "";
      box.append(img);
    }
    return box;
  }
  function kicker(story) {
    const k = el("p", "news-kicker");
    k.append(el("span", "cat", story.category));
    k.append(el("span", "date", fmtDate(story.date)));
    return k;
  }
  function href(story) {
    return "article.html?a=" + encodeURIComponent(story.slug);
  }
  async function loadIndex() {
    const r = await fetch("articles/index.json", { cache: "no-cache" });
    if (!r.ok) throw new Error("index not found");
    const list = await r.json();
    return list.sort(function (a, b) { return b.date.localeCompare(a.date); });
  }

  /* ---------------- News home ---------------- */
  window.sbsNewsHome = async function () {
    const filters = document.getElementById("newsFilters");
    const leadBox = document.getElementById("newsLead");
    const grid = document.getElementById("newsGrid");
    let all;
    try {
      all = await loadIndex();
    } catch (e) {
      grid.append(el("div", "client-empty", "Stories couldn't be loaded right now. Please try again in a moment."));
      return;
    }
    if (!all.length) {
      grid.append(el("div", "client-empty", "No stories yet."));
      return;
    }

    const cats = ["All"].concat(Array.from(new Set(all.map(function (s) { return s.category; }))));
    function draw() {
      const wanted = decodeURIComponent(location.hash.slice(1)).toLowerCase();
      const sel = cats.find(function (c) { return c.toLowerCase() === wanted; }) || "All";

      filters.replaceChildren();
      filters.hidden = cats.length < 3;
      cats.forEach(function (c) {
        const b = el("button", "", c);
        b.type = "button";
        b.setAttribute("aria-pressed", String(c === sel));
        b.addEventListener("click", function () { location.hash = c === "All" ? "" : c.toLowerCase(); });
        filters.append(b);
      });

      const list = sel === "All" ? all : all.filter(function (s) { return s.category === sel; });
      leadBox.replaceChildren();
      grid.replaceChildren();
      if (!list.length) { grid.append(el("div", "client-empty", "No stories in this category yet.")); return; }

      const lead = list[0];
      const a = el("a", "news-lead"); a.href = href(lead);
      a.append(media(lead));
      const text = el("div", "news-lead-text");
      text.append(kicker(lead), el("h2", "", lead.title), el("p", "news-summary", lead.summary || ""));
      a.append(text);
      leadBox.append(a);

      list.slice(1).forEach(function (s) {
        const c = el("a", "client-card news-card"); c.href = href(s);
        const t = media(s); t.classList.add("thumb");
        const m = el("div", "meta");
        m.append(kicker(s), el("div", "name", s.title), el("p", "news-summary", s.summary || ""));
        c.append(t, m);
        grid.append(c);
      });
    }
    window.addEventListener("hashchange", draw);
    draw();
  };

  /* ---------------- Single story ---------------- */
  window.sbsNewsStory = async function () {
    const root = document.getElementById("story");
    const slug = new URLSearchParams(location.search).get("a");
    function missing() {
      document.title = "Story not found | ShotsBySkaza News";
      const s = el("section", "page-head wrap");
      s.append(el("p", "eyebrow", "News"), el("h1", "", "Story not found"));
      const p = el("p", "", "That story may have moved or the link may be off. ");
      const back = el("a", "back-link", "← All stories"); back.href = "index.html";
      p.append(back);
      s.append(p);
      root.replaceChildren(s);
    }
    if (!slug) return missing();

    let a;
    try {
      const r = await fetch("articles/" + encodeURIComponent(slug) + ".json", { cache: "no-cache" });
      if (!r.ok) throw new Error("nf");
      a = await r.json();
    } catch (e) { return missing(); }

    document.title = a.title + " | ShotsBySkaza News";
    const md = document.querySelector('meta[name="description"]');
    if (md && a.summary) md.setAttribute("content", a.summary);

    const head = el("section", "page-head wrap story-head");
    const back = el("a", "back-link", "← All stories"); back.href = "index.html";
    head.append(back, el("p", "eyebrow", a.category), el("h1", "", a.title));
    if (a.summary) head.append(el("p", "dek", a.summary));
    const by = el("p", "byline",
      "By " + (a.author || "Matthew Skaza") + "  |  " + fmtDate(a.date) +
      (a.photosBy ? "  |  Photos: " + a.photosBy : ""));
    head.append(by);

    const body = el("section", "wrap story-body");
    const col = el("div", "story-col");

    if (a.cover) {
      const f = el("figure", "story-fig");
      const img = document.createElement("img");
      img.src = asset(a.cover); img.alt = a.coverAlt || "";
      f.append(img);
      if (a.coverCaption) f.append(el("figcaption", "", a.coverCaption));
      col.append(f);
    }

    (a.body || []).forEach(function (b, i) {
      if (typeof b === "string") {
        const p = el("p");
        if (i === 0 && a.dateline) p.append(el("span", "dateline", a.dateline + " "));
        p.append(document.createTextNode(b));
        col.append(p);
      } else if (b && b.img) {
        const f = el("figure", "story-fig");
        const img = document.createElement("img");
        img.src = asset(b.img); img.alt = b.alt || b.caption || ""; img.loading = "lazy";
        f.append(img);
        if (b.caption) f.append(el("figcaption", "", b.caption));
        col.append(f);
      }
    });

    if (a.gallery && a.gallery.length) {
      const g = el("div", "story-gallery");
      a.gallery.forEach(function (p) {
        const link = document.createElement("a");
        link.href = asset(p); link.target = "_blank"; link.rel = "noopener";
        const img = document.createElement("img");
        img.src = thumb(p); img.alt = ""; img.loading = "lazy";
        link.append(img); g.append(link);
      });
      col.append(g);
    }

    const note = el("p", "story-note");
    note.append("Spot an error? Email ");
    const m = el("a", "", "mskaza.business@gmail.com"); m.href = "mailto:mskaza.business@gmail.com";
    note.append(m, " and it will be corrected.");
    col.append(note);

    body.append(col);
    root.replaceChildren(head, body);
  };
})();
