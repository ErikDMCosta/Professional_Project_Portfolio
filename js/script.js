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

/* Dracula by default, Alucard on toggle */
theme.onclick = () => {
  const light = document.body.classList.toggle("light-mode");
  theme.classList.toggle("bx-moon", light);
  theme.classList.toggle("bx-sun", !light);
  $('meta[name="theme-color"]').content = light ? "#fffbeb" : "#282a36";
};

document.querySelector("#form").onsubmit = (e) => {
  e.preventDefault();
  const d = new FormData(e.target);
  const body = `${d.get("message")}\n\n${d.get("name")}`;
  location.href = `mailto:erikdmcosta@gmail.com?subject=${encodeURIComponent(d.get("subject"))}&body=${encodeURIComponent(body)}`;
};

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

/* section transitions: replay the page-load animation each time a block comes back into view */
const reveals = {
  top: ".home-content, .heading",
  bottom:
    ".home-img img, .cards, .timeline, .portfolio-box, .slider-wrapper, .contact form",
  left: ".home-content h1, .about-img img",
  right: ".home-content p, .about-content",
};
if ("IntersectionObserver" in window) {
  const watcher = new IntersectionObserver(
    (entries) =>
      entries.forEach(({ target, isIntersecting, intersectionRatio }) => {
        if (intersectionRatio >= 0.1) target.classList.add("show");
        else if (!isIntersecting) target.classList.remove("show");
      }),
    { threshold: [0, 0.1] },
  );
  Object.entries(reveals).forEach(([side, selector]) =>
    document.querySelectorAll(selector).forEach((el) => {
      el.classList.add("reveal", `from-${side}`);
      watcher.observe(el);
    }),
  );
}
