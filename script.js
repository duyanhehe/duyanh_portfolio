const root = document.documentElement;
const I18N = window.I18N;

// Footer year
document.getElementById("year").textContent = new Date().getFullYear();

const save = (key, value) => {
  try { localStorage.setItem(key, value); } catch {}
};

// ---------- Theme (dark / light) ----------
const themeBtn = document.querySelector(".theme-toggle");
themeBtn.addEventListener("click", () => {
  const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
  root.setAttribute("data-theme", next);
  save("theme", next);
});

// ---------- Language (English / Vietnamese) ----------
// Capture the English text from the HTML so it can be restored.
document.querySelectorAll("[data-i18n]").forEach((el) => {
  I18N.en[el.dataset.i18n] = el.textContent.trim().replace(/\s+/g, " ");
});
document.querySelectorAll("[data-i18n-html]").forEach((el) => {
  I18N.en[el.dataset.i18nHtml] = el.innerHTML.trim().replace(/\s+/g, " ");
});

const t = (key) => {
  const lang = root.lang === "vi" ? "vi" : "en";
  return I18N[lang][key] ?? I18N.en[key];
};

const applyLanguage = (lang) => {
  root.lang = lang;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-html]").forEach((el) => {
    el.innerHTML = t(el.dataset.i18nHtml);
  });
  document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    el.setAttribute("aria-label", t(el.dataset.i18nAria));
  });
  document.title = t("meta.title");
  restartTyping();
};

document.querySelector(".lang-toggle").addEventListener("click", () => {
  const next = root.lang === "vi" ? "en" : "vi";
  save("lang", next);
  applyLanguage(next);
});

// ---------- Nav: border on scroll + mobile toggle ----------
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

// ---------- Reveal on scroll ----------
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

// ---------- Project filters ----------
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

// ---------- Email links: keep mailto, but also copy the address ----------
const toast = document.createElement("div");
toast.className = "toast";
toast.setAttribute("role", "status");
toast.setAttribute("aria-live", "polite");
document.body.appendChild(toast);
let toastTimer;

const showToast = (msg) => {
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2500);
};

const copyText = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  }
};

document.querySelectorAll('a[href^="mailto:"]').forEach((a) =>
  a.addEventListener("click", async () => {
    const email = a.getAttribute("href").replace("mailto:", "").split("?")[0];
    const ok = await copyText(email);
    showToast(ok ? `${t("ui.copied")} ${email}` : email);
  })
);

// ---------- Typing effect ----------
const typed = document.querySelector(".typed");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let typingTimer;

function restartTyping() {
  clearTimeout(typingTimer);
  const words = t("hero.words");
  typed.textContent = words[0];
  if (reduceMotion) return;

  let w = 0;
  let c = words[0].length;
  let deleting = true;

  const tick = () => {
    typed.textContent = words[w].slice(0, c);
    if (deleting) {
      c--;
      if (c < 0) {
        deleting = false;
        w = (w + 1) % words.length;
        c = 0;
      }
      typingTimer = setTimeout(tick, 40);
    } else {
      c++;
      if (c > words[w].length) {
        deleting = true;
        c = words[w].length;
        typingTimer = setTimeout(tick, 1800);
        return;
      }
      typingTimer = setTimeout(tick, 80);
    }
  };
  typingTimer = setTimeout(tick, 2200);
}

applyLanguage(root.lang === "vi" ? "vi" : "en");
