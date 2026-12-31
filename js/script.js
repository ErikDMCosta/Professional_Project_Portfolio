const $ = (s) => document.querySelector(s);
const header = $(".header"),
  navbar = $(".navbar"),
  menu = $("#menu-icon"),
  theme = $("#darkMode-icon");

function setMenu(open) {
  navbar.classList.toggle("active", open);
  menu.classList.toggle("bx-x", open);
  menu.setAttribute("aria-expanded", open);
}
menu.onclick = () => setMenu(!navbar.classList.contains("active"));
navbar.onclick = () => setMenu(false);
addEventListener("keydown", (e) => {
  if (e.key === "Escape") setMenu(false);
});

/* sticky header and active link, at most once per frame */
const links = [...navbar.querySelectorAll("a")];
const anchors = links.map((a) => $(a.hash));
let queued = false;
function onScroll() {
  queued = false;
  header.classList.toggle("sticky", scrollY > 100);
  const atEnd =
    innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
  let current = links.length - 1;
  while (
    !atEnd &&
    current > 0 &&
    anchors[current].getBoundingClientRect().top > 150
  )
    current--;
  links.forEach((a, i) => a.classList.toggle("active", i === current));
}
addEventListener(
  "scroll",
  () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(onScroll);
    }
  },
  { passive: true },
);
onScroll();

/* theme and language changes cross-fade; instant while animations are paused */
function smooth(change) {
  if (still()) return change();
  if (!document.startViewTransition) {
    // older browsers: fade the new content in
    change();
    return document.body.animate([{ opacity: 0.3 }, { opacity: 1 }], 450);
  }
  root.classList.add("swapping");
  document
    .startViewTransition(change)
    .finished.finally(() => root.classList.remove("swapping"));
}

/* Dracula by default, Alucard on toggle */
theme.onclick = () =>
  smooth(() => {
    const light = document.body.classList.toggle("light-mode");
    theme.classList.toggle("bx-moon", light);
    theme.classList.toggle("bx-sun", !light);
    $('meta[name="theme-color"]').content = light ? "#fffbeb" : "#282a36";
  });

/* mailto: depends on a handler in the browser or OS, and a page can't tell
   whether one opened, so every send also offers Gmail and copy */
const to = "send@erikdmcosta.com";
const fallback = $("#send-fallback");
const copyStatus = $("#copy-status");
const copyMessages = {
  "en-US": ["Copied.", "Couldn’t copy. Copy your text from the fields above."],
  "es-AR": ["Copiado.", "No se pudo copiar. Copiá el texto de los campos."],
  "pt-BR": ["Copiado.", "Não foi possível copiar. Copie o texto dos campos."],
};
let draft = "";
$("#form").onsubmit = (e) => {
  e.preventDefault();
  const d = new FormData(e.target);
  const body = `${d.get("message")}\n\n— ${d.get("name")}`.replace(
    /\r?\n/g,
    "\r\n",
  );
  const subject = encodeURIComponent(d.get("subject"));
  const text = encodeURIComponent(body);
  draft = `To: ${to}\nSubject: ${d.get("subject")}\n\n${body}`.replaceAll(
    "\r\n",
    "\n",
  );
  $("#gmail-link").href =
    `https://mail.google.com/mail/?view=cm&fs=1&to=${to}&su=${subject}&body=${text}`;
  resetCopy();
  fallback.hidden = false;
  fallback.scrollIntoView({ block: "nearest" });
  location.href = `mailto:${to}?subject=${subject}&body=${text}`;
};
/* an edited form makes the prepared draft stale */
$("#form").addEventListener("input", () => (fallback.hidden = true));
const copyButton = $("#copy-message");
let copyTimer;
const resetCopy = () => {
  clearTimeout(copyTimer);
  copyButton.classList.remove("is-done");
  copyStatus.classList.remove("is-error");
  copyStatus.textContent = "";
};
copyButton.onclick = async () => {
  resetCopy();
  let failed = 0;
  try {
    await navigator.clipboard.writeText(draft);
  } catch {
    failed = 1;
  }
  copyButton.classList.toggle("is-done", !failed);
  copyStatus.classList.toggle("is-error", !!failed);
  copyStatus.textContent = copyMessages[document.documentElement.lang][failed];
  if (!failed) copyTimer = setTimeout(resetCopy, 2500);
};

/* the envelope still opens mailto:, and also copies the address */
const emailAction = $(".email-action");
const emailBubble = $(".email-bubble");
const emailLive = $("#email-live");
const emailMessages = {
  "en-US": ["Email copied", "Couldn’t copy. Select it:"],
  "es-AR": ["Correo copiado", "No se pudo copiar. Seleccionalo:"],
  "pt-BR": ["E-mail copiado", "Não foi possível copiar. Selecione:"],
};
let emailTimer;
let resultTimer;
const closeEmail = () => {
  clearTimeout(emailTimer);
  emailAction.classList.remove("is-copied", "is-failed");
  emailLive.textContent = "";
  /* keep the message while the bubble fades, then go back to the hint */
  resultTimer = setTimeout(() => delete emailBubble.dataset.result, 200);
};
$("#email-icon").onclick = async () => {
  let ok = true;
  try {
    await navigator.clipboard.writeText(to);
  } catch {
    ok = false;
  }
  clearTimeout(emailTimer);
  clearTimeout(resultTimer);
  const title = emailMessages[document.documentElement.lang][ok ? 0 : 1];
  $("#email-result strong").textContent = title;
  $("#email-result span").textContent = to;
  emailBubble.dataset.result = ok ? "copied" : "failed";
  emailAction.classList.remove("is-dismissed");
  emailAction.classList.toggle("is-copied", ok);
  emailAction.classList.toggle("is-failed", !ok);
  emailLive.textContent = `${title} ${to}`;
  /* a failed copy stays open, so there is time to select the address */
  if (ok) emailTimer = setTimeout(closeEmail, 3000);
};
/* Escape closes the bubble; a new hover or focus brings the hint back */
addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  closeEmail();
  emailAction.classList.add("is-dismissed");
});
["mouseenter", "focusin"].forEach((type) =>
  emailAction.addEventListener(type, () =>
    emailAction.classList.remove("is-dismissed"),
  ),
);
addEventListener("pointerdown", (e) => {
  if (emailAction.matches(".is-failed") && !emailAction.contains(e.target))
    closeEmail();
});

const root = document.documentElement;
const still = () => root.classList.contains("no-motion");

/* load a file once, only when it's needed (same ?v= as this script, for long caching) */
const version = document.currentScript.src.split("?")[1] || "";
const loaded = {};
const load = (file) =>
  (loaded[file] ??= new Promise((done, fail) => {
    const css = file.endsWith(".css");
    const el = document.createElement(css ? "link" : "script");
    if (css) el.rel = "stylesheet";
    el[css ? "href" : "src"] = `${file}?${version}`;
    el.onload = done;
    el.onerror = () => {
      delete loaded[file];
      el.remove();
      fail(new Error(file));
    };
    document.head[css ? "prepend" : "append"](el); // library CSS first, so ours still wins
  }));

/* slider library: fetched only as the section approaches */
new IntersectionObserver(
  (entries, watcher) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    watcher.disconnect();
    Promise.all([
      load("vendor/swiper-bundle.min.css"),
      load("vendor/swiper-bundle.min.js"),
    ]).then(() => {
      new Swiper(".mySwiper", {
        slidesPerView: 1,
        spaceBetween: 50,
        loop: true,
        grabCursor: true,
        speed: still() ? 0 : 300,
        pagination: { el: ".swiper-pagination", clickable: true },
        navigation: {
          nextEl: ".swiper-button-next",
          prevEl: ".swiper-button-prev",
        },
      });
      document.dispatchEvent(new Event("slider:ready"));
    });
  },
  { rootMargin: "800px" },
).observe($(".mySwiper"));

/* translations: the page is English, so they load only when someone reaches for the switch */
const langBar = $(".lang");
const translations = () => load("js/i18n.js");
["pointerenter", "focusin", "touchstart"].forEach((type) =>
  langBar.addEventListener(type, translations, { once: true, passive: true }),
);
langBar.addEventListener("click", async (e) => {
  const lang = e.target.closest("button")?.dataset.lang;
  if (!lang) return;
  await translations();
  if (!document.documentElement.lang.startsWith(lang))
    smooth(() => setLang(lang));
});

const required = {
  "en-US": "Please fill out this field.",
  "es-AR": "Completá este campo.",
  "pt-BR": "Preencha este campo.",
};
document.querySelectorAll("#form input, #form textarea").forEach((f) => {
  f.oninvalid = () =>
    f.setCustomValidity(required[document.documentElement.lang]);
  f.oninput = () => f.setCustomValidity("");
});

$("#motion").onclick = (e) => {
  const off = root.classList.toggle("no-motion");
  e.currentTarget.setAttribute("aria-pressed", off);
  const swiper = $(".mySwiper").swiper;
  if (swiper) swiper.params.speed = off ? 0 : 300;
};

/* entrances: same directions as the original scroll animations */
const reveals = {
  top: ".home-content, .heading",
  bottom:
    ".home-img img, .cards, .timeline, .portfolio-box, .slider-wrapper, .contact form",
  left: ".home-content h1, .about-img img",
  right: ".home-content p, .about-content",
};
if ("IntersectionObserver" in window) {
  const enter = new IntersectionObserver((entries) =>
    entries.forEach((e) => {
      if (e.isIntersecting) e.target.classList.add("show");
    }),
  );
  /* hide only once well off screen, so the 80px offset can't make an element flicker at the edge */
  const leave = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) e.target.classList.remove("show");
      }),
    { rootMargin: "200px 0px" },
  );
  Object.entries(reveals).forEach(([side, selector]) =>
    document.querySelectorAll(selector).forEach((el) => {
      el.classList.add("reveal", `from-${side}`);
      enter.observe(el);
      leave.observe(el);
    }),
  );
  setTimeout(() => root.classList.add("replay"), 2500);
}

/* in-page links glide to their target; the real hrefs stay, for SEO and no-JS visitors */
let frame;
const stopGlide = () => cancelAnimationFrame(frame);
["wheel", "touchstart", "mousedown", "keydown"].forEach((type) =>
  addEventListener(type, stopGlide, { passive: true }),
);

function glide(target, done) {
  const from = scrollY;
  const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
  const end = () =>
    Math.max(
      0,
      Math.min(
        target.getBoundingClientRect().top + scrollY - margin,
        document.documentElement.scrollHeight - innerHeight,
      ),
    );
  const move = (top) => scrollTo({ top, behavior: "instant" });
  if (still()) {
    move(end());
    done();
    return;
  }
  const duration =
    target.id === "home"
      ? 500
      : Math.min(800, 450 + Math.abs(end() - from) * 0.1); // back to top stays quick
  let start;
  frame = requestAnimationFrame(function step(now) {
    start ??= now;
    const t = Math.min(1, (now - start) / duration);
    const eased = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
    move(from + (end() - from) * eased);
    if (t < 1) frame = requestAnimationFrame(step);
    else done();
  });
}

addEventListener("click", (e) => {
  const link = e.target.closest('a[href^="#"]');
  if (!link || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
    return;
  const target = document.getElementById(link.hash.slice(1));
  if (!target) return;
  e.preventDefault();
  stopGlide();
  history.pushState(null, "", link.hash);
  glide(target, () => {
    /* keyboard and screen reader users continue from the section they chose */
    target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  });
});
