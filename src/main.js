import "./style.css";

const header = document.querySelector("#header");
const menuBtn = document.querySelector("#menuBtn");
const nav = document.querySelector("#nav");
const marqueeTrack = document.querySelector(".marquee-track");
const heroMedia = document.querySelector(".hero-media");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const onScroll = () => {
  header?.classList.toggle("is-scrolled", window.scrollY > 24);
  if (!reduceMotion && heroMedia) {
    heroMedia.style.transform = `translate3d(0, ${window.scrollY * 0.18}px, 0)`;
  }
};

onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

menuBtn?.addEventListener("click", () => {
  const open = nav?.classList.toggle("is-open");
  menuBtn.setAttribute("aria-expanded", String(Boolean(open)));
});

nav?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    nav.classList.remove("is-open");
    menuBtn?.setAttribute("aria-expanded", "false");
  });
});

if (marqueeTrack) {
  marqueeTrack.innerHTML += marqueeTrack.innerHTML;
}

if (!reduceMotion) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.16, rootMargin: "0px 0px -8% 0px" }
  );

  document.querySelectorAll("[data-reveal]").forEach((el, i) => {
    if (el.classList.contains("product-card")) {
      el.style.transitionDelay = `${(i % 5) * 80}ms`;
    }
    observer.observe(el);
  });

  const animateCount = (el) => {
    const end = Number(el.dataset.count);
    const decimals = Number(el.dataset.decimals || 0);
    const suffix = el.dataset.suffix || "";
    const duration = 1100;
    const start = performance.now();

    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - t) ** 3;
      const value = end * eased;
      el.textContent =
        (decimals ? value.toFixed(decimals) : Math.round(value).toLocaleString()) + suffix;
      if (t < 1) requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  };

  const stats = document.querySelectorAll("[data-count]");
  const statsObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          statsObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.6 }
  );

  stats.forEach((el) => statsObserver.observe(el));
} else {
  document.querySelectorAll("[data-reveal]").forEach((el) => el.classList.add("is-in"));
}
