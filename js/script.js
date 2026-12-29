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

document.querySelector("#form").onsubmit = (e) => {
  e.preventDefault();
  const d = new FormData(e.target);
  const body = `${d.get("message")}\n\n${d.get("name")}`;
  location.href = `mailto:erikdmcosta@gmail.com?subject=${encodeURIComponent(d.get("subject"))}&body=${encodeURIComponent(body)}`;
};

const root = document.documentElement;
const still = () => root.classList.contains("no-motion");

/* carousel: same settings as the original */
if (window.Swiper)
  new Swiper(".mySwiper", {
    slidesPerView: 1,
    spaceBetween: 50,
    loop: true,
    grabCursor: true,
    pagination: { el: ".swiper-pagination", clickable: true },
    navigation: {
      nextEl: ".swiper-button-next",
      prevEl: ".swiper-button-prev",
    },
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
