// site.js: what all three pages do. Each section runs only on the page that has its parts.
//
// Contents (search for the number, like "// 4." or "// 4b.", to jump there):
//   1. Projects: the list every page is built from
//   2. Helpers
//   3. Home page: the project wheel (parts 3a to 3e)
//   4. Home page: Hunter's particle portrait (parts 4a to 4g)
//   5. Work page: one row per project
//   6. Project page: header, gallery, previous and next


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


// 4. Home page: Hunter's particle portrait. The cursor sweeps him away like blown snow


// Effect 4 of the "10 website effects" reel (igloo.inc's particle disintegration), in 2D.
// A canvas redraws his photo, unchanged, as a grid of 3 px particles. Particles near the
// pointer get caught and swept along with it, so a swipe drags a thick stream of him behind
// the cursor; once let go, each one flows back home.
// It works without reading the photo's pixels (a canvas read is blocked from file://); on the
// real site it reads them once, to skip the empty cells around him.
// Touch: a tap bursts him where you tap. Reduced motion: the plain photo, no canvas.

const portrait = document.querySelector(".portrait");
if (portrait && !still) {
  // 4a. The canvas and each particle's state
  const photo = portrait.querySelector("img");
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  const src = document.createElement("canvas");  // the photo at canvas size, drawn once
  const base = document.createElement("canvas");  // the same, with holes where loose ones go
  const baseCtx = base.getContext("2d");
  let C, R, cols, rows, n, x, y, vx, vy, fly, on, solid;
  let live = [];
  let raf = 0;
  let last = 0;
  let prev = null;  // the last pointer position and time

  const homeX = (i) => (i % cols) * C;
  const homeY = (i) => ((i / cols) | 0) * C;

  // 4b. Drawing
  // He is the copy with holes; then each loose particle, one draw each, a little fainter
  // the further it is from home.
  const draw = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(base, 0, 0);
    for (const i of live) {
      const hx = homeX(i);
      const hy = homeY(i);
      ctx.globalAlpha = clamp(1 - Math.hypot(x[i], y[i]) / (R * 6), .7, 1);
      ctx.drawImage(src, hx, hy, C, C, Math.round(hx + x[i]), Math.round(hy + y[i]), C, C);
    }
    ctx.globalAlpha = 1;
  };

  // A particle leaving or reaching home cuts or fills its hole in the base copy.
  const leave = (i) => baseCtx.clearRect(homeX(i), homeY(i), C, C);
  const land = (i) => baseCtx.drawImage(src, homeX(i), homeY(i), C, C, homeX(i), homeY(i), C, C);

  // 4c. Setup
  // Size the canvas to the photo plus room above and beside it for the stream to fly into
  // (none below: he stands on the rule), then draw the photo, all particles home.
  const setup = () => {
    const w = portrait.clientWidth;
    const h = portrait.clientHeight;
    if (!w) return;

    const pad = Math.round(w * .25);
    const dpr = devicePixelRatio || 1;
    Object.assign(canvas.style, {
      left: `${-pad}px`, top: `${-pad}px`, width: `${w + 2 * pad}px`, height: `${h + pad}px`,
    });

    const W = Math.round((w + 2 * pad) * dpr);
    const H = Math.round((h + pad) * dpr);
    for (const c of [canvas, src, base]) Object.assign(c, { width: W, height: H });

    C = Math.max(2, Math.round(3 * dpr));
    R = w * dpr * .13;
    cols = Math.ceil(W / C);
    rows = Math.ceil(H / C);
    n = cols * rows;
    [x, y, vx, vy, fly] = Array.from({ length: 5 }, () => new Float32Array(n));
    on = new Uint8Array(n);
    live = [];

    // His photo, and which cells hold part of him (unknown from file://: then all of them).
    const g = src.getContext("2d", { willReadFrequently: true });
    g.imageSmoothingQuality = "high";
    g.drawImage(photo, pad * dpr, pad * dpr, w * dpr, h * dpr);
    solid = null;
    try {
      const alpha = g.getImageData(0, 0, W, H).data;
      const mid = C >> 1;
      solid = new Uint8Array(n);
      for (let i = 0; i < n; i++) {
        const sx = Math.min(W - 1, homeX(i) + mid);
        const sy = Math.min(H - 1, homeY(i) + mid);
        solid[i] = alpha[(sy * W + sx) * 4 + 3] > 8;
      }
    } catch { /* tainted canvas */ }

    // The base copy, with no holes yet.
    baseCtx.drawImage(src, 0, 0);
    draw();
  };

  // 4d. Motion, once per frame
  // Swept particles carry on in a slow swirl, slowing fast and tied home by a stretchy pull,
  // so the stream stays wrapped around him. When a particle's flight time is up, a stiffer
  // spring flows it home, where it slots back into its hole.
  const tick = (t) => {
    const dt = last ? Math.min((t - last) / 1000, .05) : 1 / 60;
    last = t;
    const s = t / 1000;
    const drag = Math.exp(-3 * dt);

    live = live.filter((i) => {
      if (fly[i] > 0) {
        fly[i] -= dt;
        const swirlX = Math.sin(homeY(i) * .008 + s * 2.1) * R * 2;
        const swirlY = (Math.cos(homeX(i) * .008 + s * 1.7) * 2 - .8) * R;
        vx[i] = vx[i] * drag + (swirlX - 18 * x[i]) * dt;
        vy[i] = vy[i] * drag + (swirlY - 18 * y[i]) * dt;
      } else {
        vx[i] += (-45 * x[i] - 12 * vx[i]) * dt;
        vy[i] += (-45 * y[i] - 12 * vy[i]) * dt;
        if (Math.abs(x[i]) + Math.abs(y[i]) < .5 && Math.abs(vx[i]) + Math.abs(vy[i]) < 10) {
          x[i] = y[i] = vx[i] = vy[i] = on[i] = 0;
          land(i);
          return false;
        }
      }

      x[i] += vx[i] * dt;
      y[i] += vy[i] * dt;
      return true;
    });

    draw();
    raf = live.length ? requestAnimationFrame(tick) : 0;
    if (!raf) last = 0;
  };

  // 4e. Catching particles
  // Catch the particles within reach of a point on the pointer's path. They take on most of
  // the pointer's motion (mx, my), pushed a little outward and scattered; fewer get caught
  // towards the edge, so he thins out there. Loose ones get caught again, so the stream
  // follows the cursor for as long as it keeps moving.
  const sweep = (cx, cy, mx, my, reach = R) => {
    const grab = (i, px, py) => {
      const dx = px - cx;
      const dy = py - cy;
      const d = Math.hypot(dx, dy) || 1;
      if (d > reach * Math.sqrt(Math.random())) return false;

      const f = 1 - (d / reach) ** 2;
      const a = Math.random() * 2 * Math.PI;
      vx[i] += (mx - vx[i]) * f * .35 + ((dx / d) + Math.cos(a) * .6) * R * f;
      vy[i] += (my - vy[i]) * f * .35 + ((dy / d) + Math.sin(a) * .6) * R * f;
      fly[i] = .3 + Math.random() * .5;
      return true;
    };
    for (const i of live) grab(i, homeX(i) + x[i] + C / 2, homeY(i) + y[i] + C / 2);

    const c0 = Math.max(0, Math.floor((cx - reach) / C));
    const c1 = Math.min(cols - 1, Math.floor((cx + reach) / C));
    const r0 = Math.max(0, Math.floor((cy - reach) / C));
    const r1 = Math.min(rows - 1, Math.floor((cy + reach) / C));
    for (let row = r0; row <= r1; row++) {
      for (let col = c0; col <= c1; col++) {
        const i = row * cols + col;
        if (on[i] || (solid && !solid[i])) continue;
        if (grab(i, (col + .5) * C, (row + .5) * C)) {
          on[i] = 1;
          live.push(i);
          leave(i);
        }
      }
    }
    if (!raf) raf = requestAnimationFrame(tick);
  };

  // 4f. Pointer
  // Pointer: canvas pixels from a pointer event.

  const at = (e) => {
    const b = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - b.left) * canvas.width) / b.width,
      y: ((e.clientY - b.top) * canvas.height) / b.height,
      t: e.timeStamp,
    };
  };

  // Mouse: sweep along the whole path since the last move, so a fast swipe leaves no gaps.
  portrait.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch" || !n) return;

    const p = at(e);
    if (prev) {
      const dx = p.x - prev.x;
      const dy = p.y - prev.y;
      const dt = Math.max(8, p.t - prev.t) / 1000;
      const top = R * 8;  // a hard flick still keeps the stream near him
      const steps = Math.ceil(Math.hypot(dx, dy) / (R / 3)) || 1;
      for (let k = 1; k <= steps; k++) {
        sweep(prev.x + (dx * k) / steps, prev.y + (dy * k) / steps,
          clamp(dx / dt, -top, top), clamp(dy / dt, -top, top));
      }
    }
    prev = p;
  });
  portrait.addEventListener("pointerleave", () => { prev = null; });
  portrait.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "touch" || !n) return;
    const p = at(e);
    sweep(p.x, p.y, 0, 0, R * 1.3);
  });

  // 4g. Start
  // The canvas takes over from the photo once it has loaded; the photo stays for its alt text.
  photo.decode().then(() => {
    portrait.append(canvas);
    portrait.classList.add("dust");
    new ResizeObserver(setup).observe(portrait);
  });
}


// 5. Work page: one row per project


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


// 6. Project page: header, gallery, previous and next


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
