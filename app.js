/* Shared layout + rendering. No build step: edit articles/index.json and add articles/<slug>.json */
const SITE = {
  name: "Shots by Skaza", tag: "News",
  email: "mskaza.business@gmail.com",
  parent: "https://shotsbyskaza.com",          // change to your main site URL
  instagram: "https://www.instagram.com/shotsbyskaza/" // change if different
};
const $ = (s, r = document) => r.querySelector(s);
const el = (t, props = {}, ...kids) => {
  const n = document.createElement(t);
  Object.entries(props).forEach(([k, v]) => k === "class" ? n.className = v : n.setAttribute(k, v));
  kids.flat().forEach(k => n.append(k));
  return n;
};
const fmtDate = d => new Date(d + "T12:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

function layout(active) {
  const links = [["index.html", "Latest", "home"], ["index.html#football", "Football", "football"],
    ["index.html#basketball", "Basketball", "basketball"], ["about.html", "About", "about"]];
  document.body.prepend(
    el("header", { class: "site" }, el("div", { class: "bar" },
      el("a", { class: "brand", href: "index.html" }, "SHOTS BY SKAZA ", el("span", {}, "NEWS")),
      el("nav", { class: "main", "aria-label": "Main" }, links.map(([h, t, k]) =>
        el("a", { href: h, class: k === active ? "on" : "" }, t))),
      el("a", { class: "parent", href: SITE.parent }, "Photography portfolio"))));
  document.body.append(
    el("footer", { class: "site" }, el("div", { class: "in" },
      el("div", {}, "© Matthew Skaza 2026 · Shots by Skaza"),
      el("div", {}, el("a", { href: "mailto:" + SITE.email }, SITE.email), "  ",
        el("a", { href: SITE.instagram }, "Instagram")))));
}

async function loadIndex() {
  const r = await fetch("articles/index.json", { cache: "no-cache" });
  const list = await r.json();
  return list.sort((a, b) => b.date.localeCompare(a.date));
}
const cover = a => el("div", { class: "ph" }, a.cover ? el("img", { src: a.cover, alt: a.coverAlt || "", loading: "lazy" }) : "");
const card = (a, big) => el("a", { class: "card", href: "article.html?a=" + encodeURIComponent(a.slug) },
  cover(a),
  el("div", { class: "meta" }, el("span", { class: "cat" }, a.category), "  " + fmtDate(a.date)),
  el(big ? "h2" : "h3", {}, a.title),
  el("p", {}, a.summary));

async function home() {
  layout("home");
  const root = $("#root"); const all = await loadIndex();
  const cats = ["All", ...new Set(all.map(a => a.category))];
  const draw = () => {
    const c = decodeURIComponent(location.hash.slice(1)).toLowerCase();
    const sel = cats.find(x => x.toLowerCase() === c) || "All";
    const list = sel === "All" ? all : all.filter(a => a.category === sel);
    root.replaceChildren(
      el("div", { class: "filters", role: "group", "aria-label": "Filter by category" },
        cats.map(x => { const b = el("button", { "aria-pressed": String(x === sel) }, x);
          b.onclick = () => { location.hash = x === "All" ? "" : x.toLowerCase(); }; return b; })));
    if (!list.length) { root.append(el("div", { class: "empty" }, "No stories in this category yet.")); return; }
    root.append(el("div", { class: "lead" }, card(list[0], true), el("div", { class: "side" }, list.slice(1, 3).map(a => card(a)))));
    if (list.length > 3) root.append(el("div", { class: "grid" }, list.slice(3).map(a => card(a))));
  };
  window.addEventListener("hashchange", draw); draw();
}

async function story() {
  layout("");
  const slug = new URLSearchParams(location.search).get("a");
  const root = $("#root");
  try {
    const r = await fetch("articles/" + encodeURIComponent(slug) + ".json", { cache: "no-cache" });
    if (!r.ok) throw 0;
    const a = await r.json();
    document.title = a.title + " | Shots by Skaza News";
    const body = (a.body || []).map(b => typeof b === "string" ? el("p", {}, b) :
      el("figure", {}, el("img", { src: b.img, alt: b.alt || b.caption || "", loading: "lazy" }),
        b.caption ? el("figcaption", {}, b.caption) : ""));
    root.replaceChildren(el("article", { class: "story" },
      el("div", { class: "meta" }, el("span", { class: "cat" }, a.category)),
      el("h1", {}, a.title), a.summary ? el("p", { class: "dek" }, a.summary) : "",
      el("div", { class: "byline meta" }, "By " + (a.author || "Matthew Skaza") + "  ·  " + fmtDate(a.date) +
        (a.photosBy ? "  ·  Photos: " + a.photosBy : "")),
      a.cover ? el("figure", {}, el("img", { src: a.cover, alt: a.coverAlt || "" }), a.coverCaption ? el("figcaption", {}, a.coverCaption) : "") : "",
      body,
      a.gallery && a.gallery.length ? el("div", { class: "gallery" }, a.gallery.map(g => el("img", { src: g, alt: "", loading: "lazy" }))) : ""));
  } catch (e) {
    root.replaceChildren(el("div", { class: "empty" }, "Story not found. ", el("a", { href: "index.html" }, "Back to latest stories")));
  }
}
