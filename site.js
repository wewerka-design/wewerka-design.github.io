// site.js: what all three pages do. Each section runs only on the page that has its parts.
//
// Contents (search for the number, like "// 4." or "// 3b.", to jump there):
//   1. Projects: the list every page is built from
//   2. Helpers
//   3. Home page: the project wheel (parts 3a to 3e)
//   4. Work page: one row per project
//   5. Project page: header, gallery, previous and next


// 1. Projects


// To add a project: put its images in img/<slug>/ as 01.jpg, 02.jpg, ...
// (01 is the cover), then add an entry below. Order here = order on the site.
// cols: gallery columns on the project page. thumbs: images shown on the Work page.
const PROJECTS = [
  {
    slug: "shadmoors",
    title: "Shadmoor's",
    type: "Logo design and brand identity",
    text: "A seafood restaurant on the harbor in Montauk, New York, run by a family that has "
      + "fished there for four generations. Logo, signage, menu, merchandise and takeout "
      + "packaging.",
    count: 13, cols: 2, thumbs: [1, 4, 11],
  },
  {
    slug: "dilly-pickle",
    title: "Dilly Pickle Company",
    type: "Brand identity and packaging",
    text: "A Lancaster, PA pickle company with a retro cartoon spirit: playful, memorable and "
      + "shelf-ready. “Kind of a big dill!”",
    count: 14, cols: 1, thumbs: [1, 9, 11],
  },
  {
    slug: "meadowly",
    title: "Meadowly",
    type: "Logo design and brand identity",
    text: "Crafted in the heart of Middlebury, Vermont, Meadowly is a family-owned business "
      + "making high-quality, all-natural dairy products, from rich ice creams to small-batch "
      + "favorites, rooted in timeless Vermont traditions.",
    count: 13, cols: 2, thumbs: [4, 9, 13],
  },
  {
    slug: "woodford",
    title: "Woodford Reserve",
    type: "Logo redesign, concept",
    text: "A conceptual brand identity overhaul for Woodford Reserve bourbon, created strictly "
      + "as a portfolio project. It balances classic craft tradition with a modern, high-end "
      + "look: custom typographic refinements, bespoke label layouts and premium glass "
      + "bottle mockups.",
    count: 9, cols: 2, thumbs: [1, 2, 5],
  },
  {
    slug: "advertisements",
    title: "Advertisements",
    type: "Mock ads and posters",
    text: "Mock advertisements and posters for brands like Nike, Cartier, National Geographic, "
      + "Pepsi and OnePlus.",
    count: 32, cols: 3, thumbs: [1, 6, 14],
  },
];


// 2. Helpers


const pad = (n) => String(n).padStart(2, "0");
const img = (p, i) => `img/${p.slug}/${pad(i)}.jpg`;
const link = (p) => `project.html?p=${p.slug}`;
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));


// 3. Home page: the project wheel, a drum that turns as you scroll


const drum = document.getElementById("drum");
if (drum) {
  // 3a. Build a card for each of the first four projects.
  const shown = PROJECTS.slice(0, 4);
  const last = shown.length - 1;
  drum.innerHTML = shown.map((p, i) => `
    <a class="face" href="${link(p)}" style="--i: ${i}" data-i="${i}" draggable="false">
      <img src="${img(p, 1)}" alt="" draggable="false">
      <div>
        <span class="label">${pad(i + 1)} / ${pad(shown.length)}</span>
        <h3>${p.title}</h3>
        <p class="type">${p.type}</p>
        <span class="go">View project &rarr;</span>
      </div>
    </a>`).join("");

  if (!still) {
    const view = drum.parentElement;
    let at = 0;

    // 3b. Rolling
    // Roll to project i; the CSS transition animates it and lands with a little settle.
    const roll = (i, ms = 450) => {
      at = clamp(Math.round(i), 0, last);
      drum.style.transitionDuration = `${ms}ms`;
      drum.style.setProperty("--turn", at);
    };

    // 3c. Scroll wheel
    // Scroll wheel or trackpad over the drum: one project per notch, and the page stays put.
    // Past the first or last project the page scrolls on, so the drum never traps you.
    let pending = 0;
    let busy = false;
    view.addEventListener("wheel", (e) => {
      const dir = Math.sign(e.deltaY);
      if (!dir || (!busy && (at + dir < 0 || at + dir > last))) return;

      e.preventDefault();
      if (busy) return;

      pending += e.deltaY;
      if (Math.abs(pending) < 40) return;

      pending = 0;
      roll(at + dir);
      busy = true;
      setTimeout(() => { busy = false; }, 380);
    }, { passive: false });

    // 3d. Drag and flick
    // Grab and drag to spin (mouse or pen; on touch screens a swipe still scrolls the page).
    // A flick carries on past where you let go, then lands on the nearest project.
    let drag = null;
    let dragged = false;
    view.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "touch" || e.button) return;
      drag = { y0: e.clientY, y: e.clientY, t: e.timeStamp, v: 0, from: at, moved: false };
    });
    addEventListener("pointermove", (e) => {
      if (!drag) return;

      const dy = e.clientY - drag.y0;
      if (!drag.moved && Math.abs(dy) < 6) return;

      drag.moved = true;
      drag.v = (e.clientY - drag.y) / Math.max(1, e.timeStamp - drag.t);
      drag.y = e.clientY;
      drag.t = e.timeStamp;

      drum.classList.add("spinning");
      drum.style.setProperty("--turn", clamp(drag.from - dy / drum.offsetHeight, -.3, last + .3));
    });
    addEventListener("pointerup", (e) => {
      if (drag?.moved) {
        const now = Number(drum.style.getPropertyValue("--turn"));
        const v = e.timeStamp - drag.t > 80 ? 0 : drag.v;  // held still before letting go
        const to = now - (v * 300) / drum.offsetHeight;

        drum.classList.remove("spinning");
        roll(to, 450 + 150 * Math.abs(clamp(Math.round(to), 0, last) - now));

        dragged = true;
        setTimeout(() => { dragged = false; });
      }
      drag = null;
    });

    // 3e. Click, Tab and the arrow buttons
    // Clicking the front project opens it; clicking one above or below rolls it to the front.
    drum.addEventListener("click", (e) => {
      const face = e.target.closest(".face");
      if (!face || (!dragged && Number(face.dataset.i) === at)) return;
      e.preventDefault();
      if (!dragged) roll(face.dataset.i);
    });

    // Tabbing to a project rolls it to the front (mouse clicks are handled above).
    drum.addEventListener("focusin", (e) => {
      if (e.target.matches(":focus-visible")) roll(e.target.dataset.i);
    });
    view.nextElementSibling.querySelectorAll("button").forEach((b) =>
      b.addEventListener("click", () => roll(at + Number(b.dataset.turn))));
  }
}


// 4. Work page: one row per project


const list = document.getElementById("work-list");
if (list) {
  list.innerHTML = PROJECTS.map((p, i) => `
    <li>
      <a class="row" href="${link(p)}">
        <span class="label">${pad(i + 1)}</span>
        <div><h2>${p.title}</h2><p class="type">${p.type}</p></div>
        <div class="thumbs">
          ${p.thumbs.map((t) => `<img src="${img(p, t)}" alt="" loading="lazy">`).join("")}
        </div>
      </a>
    </li>`).join("");
}


// 5. Project page: header, gallery, previous and next


const gallery = document.getElementById("gallery");
const slug = new URLSearchParams(location.search).get("p");
const at = PROJECTS.findIndex((p) => p.slug === slug);
if (gallery && at < 0) location.replace("work.html");
if (gallery && at >= 0) {
  const p = PROJECTS[at];
  const prev = PROJECTS[(at - 1 + PROJECTS.length) % PROJECTS.length];
  const next = PROJECTS[(at + 1) % PROJECTS.length];

  document.title = `${p.title} | Wewerka Design`;
  document.getElementById("project-head").innerHTML = `
    <a class="back" href="work.html">&larr; All work</a>
    <p class="label">${pad(at + 1)} &middot; ${p.type}</p>
    <h1>${p.title}</h1>
    <p>${p.text}</p>`;

  gallery.style.setProperty("--cols", p.cols);
  gallery.innerHTML = Array.from({ length: p.count }, (_, k) =>
    `<img src="${img(p, k + 1)}" alt="${p.title}, image ${k + 1} of ${p.count}"
      ${k > 1 ? 'loading="lazy"' : ""}>`).join("");

  document.getElementById("pager").innerHTML = `
    <a href="${link(prev)}">&larr; ${prev.title}</a>
    <a href="${link(next)}">${next.title} &rarr;</a>`;
}
