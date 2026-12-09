// site.js: what all three pages do. Each section runs only on the page that has its parts.
//
// Contents (search for the number, like "// 4." or "// 3b.", to jump there):
//   1. Projects: the list every page is built from
//   2. Helpers
//   3. Home page: the project wheel (parts 3a to 3e)
//   4. Work page: one row per project
//   5. Project page: header, gallery, previous and next
//   6. Home page: the reviews, three quotes on a ring you can turn (swipe cards on phones)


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


// 6. Home page: the reviews, three quotes on a ring you can turn


const reviews = document.querySelector(".reviews");
const stage = reviews && reviews.querySelector(".quote-stage");
if (stage) {
  const ring = stage.querySelector(".quotes");
  const quotes = [...ring.children];
  const STEP = 60;      // degrees between neighbours: six faces round the ring
  const DRIFT = 12;     // degrees a second while it drifts
  const SPIN_FOR = 6000; // how long it drifts once it is in view, in ms
  const K = 90;         // stiffness of the spring that settles a card in front
  const wide = matchMedia("(min-width: 701px) and (prefers-reduced-motion: no-preference)");
  let cards = [];
  let on = false, seen = false, hover = false, focus = false, drag = null, running = false;
  let ang = 0, vel = 0, goal = null, hold = 0, until = 0, last = 0;

  // 6a. Turn on and off: the ring needs room and motion; otherwise the plain quotes show.
  // The three quotes appear again after themselves, hidden from screen readers.
  const toggle = () => {
    if (wide.matches === on) return;
    on = wide.matches;
    reviews.classList.toggle("ring-on", on);

    if (on) {
      const copies = quotes.map((q) => {
        const c = q.cloneNode(true);
        c.setAttribute("aria-hidden", "true");
        return c;
      });
      cards = [...quotes, ...copies];
      ring.append(...copies);
      cards.forEach((c, i) => c.style.setProperty("--i", i));
      stage.tabIndex = 0;
      stage.setAttribute("role", "group");
      stage.setAttribute("aria-label", "Client quotes, left and right arrow keys turn them");
      if (seen) until = performance.now() + SPIN_FOR;
      wake();
    } else {
      cards.slice(quotes.length).forEach((c) => c.remove());
      cards = [];
      ring.style.transform = "";
      stage.removeAttribute("tabindex");
      stage.removeAttribute("role");
      stage.removeAttribute("aria-label");
    }
  };

  // 6b. The loop: it runs only while something moves.
  const wake = () => {
    if (running || !on) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(tick);
  };

  function tick(t) {
    const dt = Math.min((t - last) / 1000 || 0.016, 0.05);
    const now = performance.now();
    const spin = seen && !hover && !focus && now < until;
    last = t;

    if (!drag) {
      if (goal !== null) {
        // The spring pulls the ring to the card it is heading for.
        vel += ((goal - ang) * K - vel * 2 * Math.sqrt(K)) * dt;
        ang += vel * dt;
        if (Math.abs(goal - ang) < 0.02 && Math.abs(vel) < 0.2) {
          ang = goal;
          vel = 0;
          goal = null;
        }
      } else if (spin) {
        vel += (DRIFT - vel) * Math.min(1, dt * 1.5);
        ang += vel * dt;
      } else if (now > hold) {
        // Let go: coast, then settle on the card it is heading for.
        vel *= Math.exp(-dt * 5);
        ang += vel * dt;
        const g = Math.round((ang + vel * 0.2) / STEP) * STEP;
        if (Math.abs(vel) < 40) {
          if (Math.abs(g - ang) > 0.02 || Math.abs(vel) > 0.2) goal = g;
          else { ang = g; vel = 0; }
        }
      }
    }

    const s = `translateZ(var(--zr)) rotateX(var(--tilt)) rotateY(${ang.toFixed(2)}deg)`;
    ring.style.transform = s;

    const busy = on && (drag || goal !== null || vel !== 0 || spin || now < hold);
    if (busy) requestAnimationFrame(tick);
    else running = false;
  }

  // 6c. Turn by one card, from where it is heading.
  const nudge = (d) => {
    until = 0;
    goal = (goal !== null ? goal : Math.round(ang / STEP) * STEP) + d * STEP;
    wake();
  };

  reviews.querySelectorAll("[data-step]").forEach((b) =>
    b.addEventListener("click", () => nudge(Number(b.dataset.step))));

  stage.addEventListener("keydown", (e) => {
    const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!on || !d || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    nudge(d);
  });

  // 6d. Drag: a fling coasts, then settles. Hover and focus pause the drift.
  const up = () => {
    if (!drag) return;
    drag = null;
    wake();
  };

  stage.addEventListener("pointerdown", (e) => {
    if (!on || e.button) return;
    const gap = parseFloat(getComputedStyle(ring).getPropertyValue("--gap"));
    drag = { x: e.clientX, t: e.timeStamp, k: STEP / (quotes[0].offsetWidth + gap) };
    vel = 0;
    until = 0;
    goal = null;
    stage.setPointerCapture(e.pointerId);
    wake();
  });

  stage.addEventListener("pointermove", (e) => {
    if (!drag) return;
    if (!e.buttons) { up(); return; }
    const d = -(e.clientX - drag.x) * drag.k;
    const dt = Math.max(8, e.timeStamp - drag.t);
    ang += d;
    vel = vel * 0.5 + d / dt * 500;   // degrees a second, smoothed, for the coast
    drag.x = e.clientX;
    drag.t = e.timeStamp;
    wake();
  });

  stage.addEventListener("pointerup", up);
  stage.addEventListener("pointercancel", up);

  stage.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse") { hover = true; wake(); }
  });

  stage.addEventListener("pointerleave", () => { hover = false; wake(); });

  stage.addEventListener("focus", () => { focus = true; wake(); });

  stage.addEventListener("blur", () => { focus = false; wake(); });

  // A sideways wheel (or Shift and wheel) turns it. An up and down wheel scrolls the page.
  stage.addEventListener("wheel", (e) => {
    const side = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
    if (!on || !side) return;
    e.preventDefault();
    until = 0;
    goal = null;
    vel = 0;
    ang += side * 0.15;
    hold = performance.now() + 160;   // settle once the wheel stops
    wake();
  }, { passive: false });

  // 6e. It drifts for a while once 40% of it is in view.
  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen && on) {
      until = performance.now() + SPIN_FOR;
      wake();
    }
  }, { threshold: 0.4 }).observe(stage);

  wide.addEventListener("change", toggle);
  toggle();

  // 6f. Phones: the quotes are swipe cards (style.css part 8). A dot for each quote shows which
  // one is in front, and tapping a dot slides to that quote.
  const dots = document.createElement("div");
  dots.className = "dots";
  dots.innerHTML = quotes.map((q, i) =>
    `<button type="button" aria-label="Quote ${i + 1} of ${quotes.length}"></button>`).join("");
  stage.after(dots);

  const dotButtons = [...dots.children];
  const slide = { behavior: still ? "auto" : "smooth", block: "nearest", inline: "start" };
  dotButtons.forEach((b, i) => b.addEventListener("click", () => quotes[i].scrollIntoView(slide)));

  const mark = () => {
    const step = quotes[1].offsetLeft - quotes[0].offsetLeft;
    const front = clamp(Math.round(ring.scrollLeft / step), 0, quotes.length - 1);
    dotButtons.forEach((b, i) => b.toggleAttribute("aria-current", i === front));
  };

  ring.addEventListener("scroll", mark);
  mark();
}
