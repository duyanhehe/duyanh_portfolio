// Footer year
document.getElementById("year").textContent = new Date().getFullYear();

// Nav: border on scroll + mobile toggle
const nav = document.querySelector(".nav");
const toggle = document.querySelector(".nav-toggle");
const links = document.querySelector(".nav-links");

window.addEventListener("scroll", () => {
  nav.classList.toggle("scrolled", window.scrollY > 10);
});

toggle.addEventListener("click", () => {
  const open = links.classList.toggle("open");
  toggle.setAttribute("aria-expanded", String(open));
});

links.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    links.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  })
);

// Reveal on scroll
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);
document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

// Project filters
const filterButtons = document.querySelectorAll(".filter");
const projects = document.querySelectorAll(".project");

filterButtons.forEach((btn) =>
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const f = btn.dataset.filter;
    projects.forEach((p) => {
      const tags = p.dataset.tags.split(" ");
      p.classList.toggle("hidden", f !== "all" && !tags.includes(f));
    });
  })
);

// Typing effect
const typed = document.querySelector(".typed");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (typed && !reduceMotion) {
  const words = JSON.parse(typed.dataset.words);
  let w = 0;
  let c = words[0].length;
  let deleting = true;

  const tick = () => {
    const word = words[w];
    typed.textContent = word.slice(0, c);

    if (deleting) {
      c--;
      if (c < 0) {
        deleting = false;
        w = (w + 1) % words.length;
        c = 0;
      }
      setTimeout(tick, 40);
    } else {
      c++;
      if (c > words[w].length) {
        deleting = true;
        c = words[w].length;
        setTimeout(tick, 1800);
        return;
      }
      setTimeout(tick, 80);
    }
  };
  setTimeout(tick, 2200);
}
