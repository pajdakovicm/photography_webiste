// Shared layout (header, menu, footer) and page rendering.
(function () {
  const S = window.SITE;
  const page = document.body.dataset.page;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // Warm placeholder tones so empty slots still look intentional.
  const tones = [["#e2c27a", "#c08a2e"], ["#9db4cc", "#4f6f93"], ["#d9c3a0", "#a8835a"], ["#a9b48a", "#6d7a4e"], ["#cfa58a", "#94604a"]];
  let toneIdx = 0;
  // Returns an <img> for a photo (object from photos.js or a plain path), otherwise a placeholder block.
  // full = true uses the large version (lightbox, full-screen opening).
  function pic(src, alt = "", full = false, large = "") {
    if (src && typeof src === "object")
      return `<img src="${esc(full ? src.f : src.t)}" width="${src.w}" height="${src.h}" alt="${esc(alt)}" ${full ? "" : 'loading="lazy" '}decoding="async">`;
    // large: an optional 3840 px version; the browser picks it only on big high-resolution screens.
    if (src && large) return `<img src="${esc(src)}" srcset="${esc(src)} 2400w, ${esc(large)} 3840w" sizes="100vw" alt="${esc(alt)}" decoding="async">`;
    if (src) return `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" decoding="async">`;
    const [a, b] = tones[toneIdx++ % tones.length];
    return `<div class="ph" style="--c1:${a};--c2:${b}" role="img" aria-label="placeholder"></div>`;
  }
  // Attach generated photos to their galleries.
  const P = window.PHOTOS || {};
  S.categories.forEach((c) => { if (P[c.slug] && P[c.slug].length) c.photos = P[c.slug]; });
  // order: ["DSC01273", ...] in site-data.js puts those photos first, in that order; the rest follow.
  const key = (s) => String(s).toLowerCase().replace(/\.[a-z]+$/, "");
  S.categories.forEach((c) => {
    if (!Array.isArray(c.order) || !c.order.length) return;
    const pos = new Map(c.order.map((n, i) => [key(n), i]));
    const missing = c.order.filter((n) => !c.photos.some((p) => p && key(p.n) === key(n)));
    if (missing.length) console.warn(`${c.slug}: order lists photos that are not in the gallery:`, missing);
    c.photos = c.photos.map((p, i) => ({ p, i, o: p && pos.has(key(p.n)) ? pos.get(key(p.n)) : Infinity }))
      .sort((a, b) => a.o - b.o || a.i - b.i).map((x) => x.p);
  });
  // cover: photo number (7), file name ("7"), "gallery/file" ("sahara/3") or an image path.
  const coverOf = (c) => {
    const v = c.cover;
    if (typeof v === "number" && v > 0) return c.photos[v - 1] || c.photos[0];
    if (!v) return c.photos[0];
    if (/\.(webp|jpe?g|png)/i.test(v)) return v;
    const [slug, n] = String(v).includes("/") ? [v.slice(0, v.lastIndexOf("/")), v.slice(v.lastIndexOf("/") + 1)] : [c.slug, v];
    const from = (P[slug] || []).find((x) => x && key(x.n) === key(n));
    if (!from) console.warn(`${c.slug}: cover "${v}" not found`);
    return from || c.photos[0];
  };
  // Home page photos fall back to picks from the galleries when not set in site-data.js.
  const all = S.categories.filter((c) => !c.hidden).flatMap((c) => c.photos.filter((p) => p && typeof p === "object"));
  const wide = all.filter((p) => p.w > p.h * 1.3);
  const homeCover = S.home.cover || wide[0];
  const cat = (slug) => S.categories.find((c) => c.slug === slug);
  // slides: ["morocco/13_header", ...]: gallery slug and file name (or a direct image path).
  // Each entry: "gallery/file", or { photo: "gallery/file", focus: "40% 50%" } to choose which part
  // stays visible on tall phone screens (left↔right, top↔bottom).
  const heroSlides = (S.home.slides || []).map((entry) => {
    const s = typeof entry === "string" ? entry : entry.photo, focus = typeof entry === "object" ? entry.focus : "";
    if (/\.(webp|jpe?g|png)/i.test(s)) return { p: s, focus };
    const [slug, n] = [s.slice(0, s.lastIndexOf("/")), s.slice(s.lastIndexOf("/") + 1)];
    const p = cat(slug) && cat(slug).photos.find((x) => x && key(x.n) === key(n));
    if (!p) console.warn(`home slides: no photo "${s}"`);
    return p && { p, focus };
  }).filter(Boolean);
  // Crossfades the opening photos (pauses while the tab is hidden).
  function heroShow(box) {
    const slides = [...box.querySelectorAll(".slide")];
    if (slides.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let i = 0;
    setInterval(() => {
      if (document.hidden) return;
      slides[i].classList.remove("on");
      i = (i + 1) % slides.length;
      slides[i].classList.add("on");
    }, Math.max(2, Number(S.home.slideSeconds) || 6) * 1000);
  }
  // hidden: true keeps a gallery out of the menu and overviews (its photos can still be used with include).
  const shown = S.categories.filter((c) => !c.hidden);
  const stories = shown.filter((c) => c.story);
  const others = shown.filter((c) => !c.story);
  const gLink = (c) => `gallery.html?c=${c.slug}`;
  const curSlug = page === "gallery" ? new URLSearchParams(location.search).get("c") : null;
  const card = (c) => `<a class="card reveal" href="${gLink(c)}"><div class="frame r-tall"${c.coverPos || c.coverZoom || c.coverOrigin ? ` style="${c.coverPos ? `--pos:${esc(c.coverPos)};` : ""}${c.coverZoom ? `--zoom:${Number(c.coverZoom) || 1};` : ""}${c.coverOrigin ? `--origin:${esc(c.coverOrigin)};` : ""}"` : ""}>${pic(coverOf(c), c.title)}</div><div class="card-title">${esc(c.title)}</div></a>`;
  // Stories grid, then Black and White, Nature, Portraits as their own categories (no heading); used on Home and Portfolio.
  const workBlocks = () => `
    <div class="wrap section-head" id="stories"><h2 class="h-lg reveal">Stories</h2></div>
    <div class="wrap cat-grid">${stories.map(card).join("")}</div>
    <div class="wrap cat-grid cat-solo">${others.map(card).join("")}</div>`;
  const igIcon = `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none"/></svg>`;

  // ---------- header + menu + footer ----------
  document.body.classList.add(`theme-${["colour", "rose", "red", "desert"].includes(S.theme) ? S.theme : "neutral"}`);
  const cur = (key) => (key === page || (key === "portfolio" && page === "gallery") ? ' aria-current="page"' : "");
  const gItem = (c) => `<a href="${gLink(c)}"${c.slug === curSlug ? ' aria-current="page"' : ""}>${esc(c.title)}</a>`;

  document.body.insertAdjacentHTML("afterbegin", `
    <header class="site-header"><div class="wrap">
      <a class="logo" href="index.html">${esc(S.name)}</a>
      <nav class="nav" aria-label="Main">
        <a href="index.html"${cur("home")}>Home</a>
        <div class="drop">
          <a href="portfolio.html"${cur("portfolio")}>Work</a>
          <div class="drop-panel">
            <span class="drop-label">Stories</span>${stories.map(gItem).join("")}
            <span class="drop-sep"></span>${others.map(gItem).join("")}
          </div>
        </div>
        <a href="about.html"${cur("about")}>About</a>
        <a href="contact.html"${cur("contact")}>Contact</a>
      </nav>
      <button class="burger" aria-label="Menu" aria-expanded="false"><span></span><span></span></button>
    </div></header>
    <nav class="menu" aria-label="Main"><ul>
      <li><a href="index.html"${cur("home")}>Home</a></li>
      <li><a href="portfolio.html"${cur("portfolio")}>Work</a></li>
      <li class="sub">${shown.map(gItem).join("")}</li>
      <li><a href="about.html"${cur("about")}>About</a></li>
      <li><a href="contact.html"${cur("contact")}>Contact</a></li>
    </ul></nav>`);

  document.body.insertAdjacentHTML("beforeend", `
    <footer class="site-footer"><div class="wrap foot">
      <div>
        <a class="foot-name" href="index.html">${esc(S.name)}</a>
        <p class="small">${esc(S.tagline)} · © ${new Date().getFullYear()}</p>
      </div>
      <div class="foot-right">
        <a class="foot-mail" href="mailto:${esc(S.email)}">${esc(S.email)}</a>
        <div class="social"><a href="${esc(S.instagram)}" target="_blank" rel="noopener" aria-label="Instagram">${igIcon}</a></div>
      </div>
    </div></footer>`);

  const burger = document.querySelector(".burger");
  burger.addEventListener("click", () => {
    const open = document.body.classList.toggle("menu-open");
    burger.setAttribute("aria-expanded", open);
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") document.body.classList.remove("menu-open"); });

  const main = document.querySelector("main");

  // Contact band with the form; used on About and Contact.
  const contactBand = (title, text, tag = "h2") => `
    <section class="band contact-band"><div class="wrap split">
      <div class="reveal">
        <${tag} class="h-lg contact-title">${esc(title)}</${tag}>
        <p class="small">${esc(text)}</p>
        <dl class="small">
          <dt>Email</dt><dd><a class="u" href="mailto:${esc(S.email)}">${esc(S.email)}</a></dd>
          <dt>Instagram</dt><dd><a class="u" href="${esc(S.instagram)}" target="_blank" rel="noopener">${esc(S.instagram.replace(/^https?:\/\/(www\.)?/, ""))}</a></dd>
        </dl>
      </div>
      <form class="reveal" ${S.formEndpoint ? `action="${esc(S.formEndpoint)}" method="POST"` : ""}>
        <fieldset><legend>Name</legend>
          <div class="row2">
            <div><label for="f-first">First name <i>(required)</i></label><input id="f-first" name="first_name" autocomplete="given-name" required></div>
            <div><label for="f-last">Last name <i>(required)</i></label><input id="f-last" name="last_name" autocomplete="family-name" required></div>
          </div>
        </fieldset>
        <label for="f-email">Email <i>(required)</i></label><input id="f-email" name="email" type="email" autocomplete="email" required>
        <label for="f-msg">Message <i>(required)</i></label><textarea id="f-msg" name="message" required></textarea>
        <button class="pill pill-dark" type="submit">Submit</button>
        <p class="form-note small" aria-live="polite"></p>
      </form>
    </div></section>`;

  function wireForm() {
    const form = main.querySelector("form");
    if (!form) return;
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const note = form.querySelector(".form-note");
      const data = new FormData(form);
      const name = `${data.get("first_name")} ${data.get("last_name")}`.trim();
      if (!S.formEndpoint) {
        // No form service configured: open the visitor's email app.
        const body = `${data.get("message")}\n\n${name} (${data.get("email")})`;
        location.href = `mailto:${S.email}?subject=${encodeURIComponent("Photography enquiry")}&body=${encodeURIComponent(body)}`;
        return;
      }
      try {
        const r = await fetch(S.formEndpoint, { method: "POST", body: data, headers: { Accept: "application/json" } });
        if (!r.ok) throw new Error();
        form.reset(); note.textContent = "Thank you, your message was sent.";
      } catch { note.textContent = `Something went wrong. Please email me at ${S.email}.`; }
    });
  }

  // ---------- pages ----------
  const render = {
    home() {
      const h = S.home;
      main.innerHTML = `
        <section class="hero">
          <div class="hero-bg"><div class="slide on"${S.home.coverFocus ? ` style="--focus:${esc(S.home.coverFocus)}"` : ""}>${pic(homeCover, "", true, S.home.coverLarge)}</div>${heroSlides.map(({ p, focus }) => `<div class="slide"${focus ? ` style="--focus:${esc(focus)}"` : ""}>${typeof p === "object" && p.x ? pic(p.f, "", true, p.x) : pic(p, "", true)}</div>`).join("")}</div>
          <div class="hero-content">
            <h1 class="sr-only">${esc(S.name)}</h1>
            <nav class="display hero-cats" aria-label="Categories">
              <a href="#stories">Stories</a>${others.map((c) => `<a href="${gLink(c)}">${esc(c.title)}</a>`).join("")}
            </nav>
          </div>
        </section>
        <section class="work">${workBlocks()}</section>`;
      heroShow(main.querySelector(".hero-bg"));
    },

    portfolio() {
      main.innerHTML = `
        <h1 class="sr-only">Work</h1>
        <div class="work">${workBlocks()}</div>`;
    },

    gallery() {
      const slug = new URLSearchParams(location.search).get("c");
      const c = cat(slug) || shown[0];
      const i = Math.max(shown.indexOf(c), 0);
      const prev = shown[(i - 1 + shown.length) % shown.length];
      const next = shown[(i + 1) % shown.length];
      document.title = `${c.title} · ${S.name}`;
      // colors: { bg, ink, soft } in site-data.js gives this gallery its own page colours.
      if (c.colors) [["--bg", c.colors.bg], ["--ink", c.colors.ink], ["--line", c.colors.ink], ["--ink-soft", c.colors.soft || c.colors.ink]]
        .forEach(([k, v]) => v && document.body.style.setProperty(k, v));
      const grid = c.layout === "grid";
      const masonry = c.layout === "masonry";
      // include: ["sahara"] adds another gallery's photos as a new group at the end; its photo 1 becomes the group's header.
      (c.include || []).forEach((slug) => {
        const g = cat(slug), extra = g ? g.photos.filter((p) => p && typeof p === "object") : [];
        if (extra.length) c.photos = [...c.photos, { ...extra[0], hdr: true }, ...extra.slice(1)];
      });
      // columns: [[...], [...], [...]] in site-data.js sets which photos go in which column (by file name).
      // The photo order (viewer, phones) then reads the columns row by row.
      if (Array.isArray(c.columns)) {
        const listed = [], longest = Math.max(...c.columns.map((col) => col.length));
        for (let r = 0; r < longest; r++) c.columns.forEach((col) => { if (col[r] !== undefined) listed.push(String(col[r])); });
        const byName = (n) => c.photos.find((p) => p && String(p.n) === n);
        const isListed = (p) => p && listed.includes(String(p.n));
        const first = c.photos.findIndex(isListed);
        const rest = c.photos.filter((p) => !isListed(p));
        const before = rest.filter((p) => c.photos.indexOf(p) < first), after = rest.filter((p) => c.photos.indexOf(p) > first);
        c.photos = [...before, ...listed.map(byName).filter(Boolean), ...after];
      }
      // swap: [["119", "17"]] in site-data.js swaps the places of two photos (by file name).
      (c.swap || []).forEach(([x, y]) => {
        const i = c.photos.findIndex((p) => p && String(p.n) === String(x)), j = c.photos.findIndex((p) => p && String(p.n) === String(y));
        if (i > -1 && j > -1) [c.photos[i], c.photos[j]] = [c.photos[j], c.photos[i]];
      });
      // opening: true shows photo 1 large across the page, above the title; the rest follow from photo 2.
      const opening = c.opening ? c.photos[0] : null;
      const rest = opening ? c.photos.slice(1) : c.photos;
      const laid = grid || masonry ? { rows: [], order: rest } : editorial(rest);
      const rows = laid.rows, order = opening ? [opening, ...laid.order] : laid.order;
      let n = opening ? 1 : 0;
      const item = (x) => `<button class="reveal" data-i="${n++}" aria-label="Open photo ${n}"><div class="frame" ${x.p ? "" : `style="aspect-ratio:${x.por ? "2/3" : "3/2"}"`}>${pic(x.p, `${c.title} ${n}`)}</div></button>`;
      main.innerHTML = `
        <div class="wrap page-head">${c.story ? `<span class="eyebrow">Story</span>` : ""}<h1 class="h-xl">${esc(c.title)}</h1>${c.intro ? `<p class="intro">${esc(c.intro)}</p>` : ""}</div>
        ${opening ? `<div class="opening"><button data-i="0" aria-label="Open photo 1"><div class="frame">${pic(opening, `${c.title} 1`, true)}</div></button></div>` : ""}
        ${masonry ? `<div class="masonry"></div>` : grid ? gridRows(rest, c.title, n) : `<div class="ed">
          ${rows.map((r) => r.type === "trip"
            ? `<div class="ed-row ed-trip${r.land ? "" : " solo"}">${r.land ? item(r.land) : ""}<div class="ed-group n${r.por.length}">${r.por.map(item).join("")}</div></div>`
            : `<div class="ed-row ed-${r.type}">${r.items.map(item).join("")}</div>`).join("")}
        </div>`}
        <div class="wrap gallery-nav">
          <a href="gallery.html?c=${prev.slug}">← ${esc(prev.title)}</a><a href="gallery.html?c=${next.slug}">${esc(next.title)} →</a>
        </div>
        <div class="lightbox" role="dialog" aria-modal="true" aria-label="Photo viewer">
          <div class="stage"></div>
          <button class="lb-close" aria-label="Close">×</button>
          <button class="lb-prev" aria-label="Previous">‹</button>
          <button class="lb-next" aria-label="Next">›</button>
          <div class="lb-count"></div>
        </div>`;
      lightbox(order);
      if (masonry) masonryLayout(main.querySelector(".masonry"), rest, c.title, n, c.below || {}, c.chapters || {}, c.columns, c.rows || {});
    },

    about() {
      main.innerHTML = `
        <section class="about-top"><div class="wrap split">
          <div class="reveal">
            <h1 class="h-xl">${esc(S.about.title)}</h1>
            ${S.about.paragraphs.map((p) => `<p class="lead">${esc(p)}</p>`).join("")}
          </div>
          <div class="frame r-about reveal">${pic(S.about.photo, S.name)}</div>
        </div></section>
        ${contactBand("Let's get in touch", "Tell me a little about what you have in mind. I'll get back to you soon.")}`;
      wireForm();
    },

    contact() {
      main.innerHTML = contactBand("Let's get in touch", "Tell me a little about what you have in mind. I'll get back to you soon.", "h1");
      wireForm();
    },
  };

  document.title = `${document.title.split(" · ")[0]} · ${S.name}`;
  (render[page] || render.home)();

  // ---------- lightbox ----------
  // Tight grid of rows of three with varied widths (layout: "grid" in site-data.js).
  // Each row shares one height; photos are cropped to the slot shape, the viewer shows them whole.
  function gridRows(photos, title, start = 0) {
    const shapes = [[1.5, 1, 1.25], [1.5, 1.25, 1.5], [1.6, 1.05, 1.6]];
    let html = "";
    for (let i = 0, r = 0; i < photos.length; i += 3, r++) {
      const row = photos.slice(i, i + 3);
      const shape = row.length === 3 ? shapes[r % shapes.length] : row.map(() => 1.5);
      html += `<div class="gr-row">${row.map((p, j) => {
        const ratio = p && p.h > p.w ? Math.min(shape[j], 0.8) : shape[j];
        return `<button class="reveal" data-i="${start + i + j}" aria-label="Open photo ${start + i + j + 1}" style="flex:${ratio} 1 0;aspect-ratio:${ratio}"><div class="frame">${pic(p, `${title} ${i + j + 1}`)}</div></button>`;
      }).join("")}</div>`;
    }
    return `<div class="wrap gr">${html}</div>`;
  }

  // Columns of photos in their own shapes (layout: "masonry"), like a photo wall.
  // Each next photo goes into the shortest column, so the numbered order reads left to right, top to bottom.
  // below: { 15: 12 } in site-data.js pins file 15 directly under file 12 in the same column.
  // Files with "header" in the name (e.g. 13_header.jpg) are shown large, alone in their own row,
  // splitting the wall into groups. Hovering a photo in one group fades the other groups.
  // chapters: ["First", "Second"] puts a subtitle above each group in order (or { title, text } for a short text too).
  // Chapter subtitle that slides sideways in an endless loop: two identical halves, the track moves by one half.
  function ticker(t) { const half = `<span class="t-half">${Array(6).fill(`<span>${esc(t)}</span><span class="t-dot">·</span>`).join("")}</span>`;
    return `<h2 class="h-lg m-ticker" aria-label="${esc(t)}"><span class="t-track" aria-hidden="true">${half}${half}</span></h2>`; };
  function masonryLayout(box, photos, title, start, below, chapters = {}, fixed = null, rowsBy = {}) {
    const count = () => (innerWidth > 900 ? 3 : innerWidth > 520 ? 2 : 1);
    const isHeader = (p) => p && (p.hdr || /header/i.test(String(p.n)));
    const num = (i) => start + i + 1;                       // position on the page
    const file = (i) => String(photos[i] && photos[i].n);   // file name without extension, e.g. "15"
    const button = (i, frameStyle, full) => `<button data-i="${start + i}" aria-label="Open photo ${num(i)}"><div class="frame"${frameStyle}>${pic(photos[i], `${title} ${num(i)}`, full)}</div></button>`;
    let cols = 0;
    const wall = (idx) => {                                 // idx: positions in photos for one part of the wall
      const columns = Array.from({ length: cols }, () => ({ h: 0, items: [] }));
      const at = (name) => idx.find((i) => photos[i] && String(photos[i].n) === String(name));
      const put = (col, i) => {
        const p = photos[i], real = p && typeof p === "object";
        col.items.push(button(i, ` style="aspect-ratio:${real ? `${p.w} / ${p.h}` : "4 / 5"}"`));
        col.h += real ? p.h / p.w : 1.25;
        // photos pinned under this one follow straight away in the same column
        Object.entries(below).filter(([, under]) => String(under) === file(i)).forEach(([x]) => { if (at(x) !== undefined) put(col, at(x)); });
      };
      // Fixed columns from site-data.js (used only when the screen shows that many columns).
      const placed = new Set();
      if (fixed && fixed.length === cols) fixed.forEach((names, k) => names.forEach((name) => {
        const i = at(name); if (i !== undefined) { put(columns[k], i); placed.add(i); }
      }));
      idx.forEach((i) => {
        if (placed.has(i)) return;
        if (file(i) in below && at(below[file(i)]) !== undefined) return; // placed together with the photo it sits under
        put(columns.reduce((a, b) => (b.h < a.h - 0.001 ? b : a)), i);
      });
      return `<div class="m-wall">${columns.map((c) => `<div class="m-col">${c.items.join("")}</div>`).join("")}</div>`;
    };
    // rows: { "1_header": 2 } lays the group under that header in rows of 2 photos of equal height instead of a wall.
    const rowWall = (idx, per) => {
      const n = cols === 1 ? 1 : per, out = [];
      for (let k = 0; k < idx.length; k += n) out.push(`<div class="m-row">${idx.slice(k, k + n).map((i) => {
        const p = photos[i], r = p && typeof p === "object" ? p.w / p.h : 1.5;
        return `<div style="flex:${r} 1 0">${button(i, ` style="aspect-ratio:${r}"`)}</div>`;
      }).join("")}</div>`);
      return `<div class="m-rows">${out.join("")}</div>`;
    };
    const build = () => {
      if (count() === cols) return;
      cols = count();
      // Each header starts a new group: the header plus the photos up to the next header.
      const groups = [];
      const headers = photos.filter(isHeader).length;
      let part = [], per = 0, seen = 0;
      const flush = () => { if (part.length) groups[groups.length - 1].html += per ? rowWall(part, per) : wall(part); part = []; };
      photos.forEach((p, i) => {
        if (isHeader(p) || !groups.length) { flush(); groups.push({ html: "" }); per = Number(p && rowsBy[String(p.n)]) || 0; }
        // chapters: a list in group order (["…", "…"] or [{ title, text }]), or keyed by header file name
        const raw = isHeader(p) && (Array.isArray(chapters) ? chapters[groups.length - 1] : chapters[String(p.n)]);
        const ch = typeof raw === "string" ? { title: raw } : raw;
        if (isHeader(p)) seen++;
        // Chapter name sits on the header photo, with "02 / 03" above it (count of header photos).
        const over = ch && (ch.title || ch.text) ? `<div class="m-over"><p class="m-num">${String(seen).padStart(2, "0")} / ${String(headers).padStart(2, "0")}</p>${ch.title ? `<h2 class="m-title">${esc(ch.title)}</h2>` : ""}${ch.text ? `<p class="m-text">${esc(ch.text)}</p>` : ""}</div>` : "";
        if (isHeader(p)) groups[groups.length - 1].html += `<div class="m-wide${over ? " has-title" : ""}">${button(i, "", true)}${over}</div>`;
        else part.push(i);
      });
      flush();
      box.innerHTML = groups.map((g) => `<div class="m-group">${g.html}</div>`).join("");
    };
    build();
    addEventListener("resize", build);
    // Hovering a photo lights its group and fades the others (only when there are several groups).
    let undim;
    box.addEventListener("pointerover", (e) => {
      if (e.pointerType !== "mouse") return;
      const g = e.target.closest("button") && e.target.closest(".m-group");
      if (!g || box.querySelectorAll(".m-group").length < 2) return;
      clearTimeout(undim);
      box.querySelectorAll(".m-group").forEach((x) => x.classList.toggle("lit", x === g));
      box.classList.add("dimmed");
    });
    box.addEventListener("pointerout", (e) => {
      if (e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest(".m-group button")) return;
      clearTimeout(undim);
      undim = setTimeout(() => box.classList.remove("dimmed"), 250); // short delay: no flicker across the gaps
    });
  }

  // ---------- gallery layout ----------
  // Splits a gallery into editorial rows: staggered pairs, single photos at varying
  // positions, and vertical photos grouped (up to three) beside a horizontal one.
  // Photos always keep the order of the file numbering: only photos that follow
  // each other are grouped, nothing is moved forward.
  // Returns the rows and the photos in on-screen order (used by the lightbox).
  function editorial(photos) {
    const queue = photos.map((p) => ({ p, por: !!(p && typeof p === "object" && p.h > p.w) }));
    const run = (from) => { let n = 0; while (n < 3 && queue[from + n] && queue[from + n].por) n++; return n; };
    const cycle = ["pair", "one-left", "pair-rev", "one-center", "pair", "one-right"];
    const rows = [];
    let k = 0;
    while (queue.length) {
      if (queue[0].por) {                       // vertical photos in a row of their own
        rows.push({ type: "trip", land: null, por: queue.splice(0, run(0)) });
        continue;
      }
      const after = run(1);
      if (after) {                              // a horizontal photo followed by vertical ones
        const [land, ...por] = queue.splice(0, 1 + after);
        rows.push({ type: "trip", land, por });
        continue;
      }
      let type = cycle[k++ % cycle.length];
      if (type.startsWith("pair") && (queue.length < 2 || queue[1].por)) type = rows.length && rows[rows.length - 1].type === "one-center" ? "one-right" : "one-center";
      rows.push({ type, items: queue.splice(0, type.startsWith("pair") ? 2 : 1) });
    }
    const order = rows.flatMap((r) => (r.type === "trip" ? [r.land, ...r.por].filter(Boolean) : r.items)).map((x) => x.p);
    return { rows, order };
  }

  function lightbox(photos) {
    const lb = main.querySelector(".lightbox"), stage = lb.querySelector(".stage"), count = lb.querySelector(".lb-count");
    let i = 0;
    const show = (n) => { i = (n + photos.length) % photos.length; stage.innerHTML = pic(photos[i], "", true); count.textContent = `${i + 1} / ${photos.length}`; };
    const close = () => { lb.classList.remove("open"); document.body.style.overflow = ""; };
    main.addEventListener("click", (e) => {
      const b = e.target.closest(".opening button, .ed button, .gr button, .masonry button");
      if (!b) return;
      show(+b.dataset.i); lb.classList.add("open"); document.body.style.overflow = "hidden"; lb.querySelector(".lb-close").focus();
    });
    lb.querySelector(".lb-close").onclick = close;
    lb.querySelector(".lb-prev").onclick = () => show(i - 1);
    lb.querySelector(".lb-next").onclick = () => show(i + 1);
    lb.addEventListener("click", (e) => { if (e.target === lb || e.target === stage) close(); });
    document.addEventListener("keydown", (e) => {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(i - 1);
      if (e.key === "ArrowRight") show(i + 1);
    });
  }

  // ---------- fade-in on scroll ----------
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
})();
