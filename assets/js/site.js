(function () {
  document.documentElement.classList.add("js");

  const header = document.getElementById("siteHeader");
  const menuBtn = document.getElementById("menuBtn");
  const nav = document.getElementById("siteNav");

  const ronda = document.getElementById("ronda");
  const rondaPath = document.getElementById("rondaPath");
  function paintRonda() {
    if (!ronda || !rondaPath) return;
    const hideRonda = matchMedia("(max-width: 980px)").matches || matchMedia("(pointer: coarse)").matches;
    const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (hideRonda) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    if (reduceMotion) {
      rondaPath.style.strokeDasharray = "4 10";
      rondaPath.style.strokeDashoffset = "0";
      ronda.style.clipPath = "none";
      return;
    }
    rondaPath.style.strokeDasharray = "4 10";
    ronda.style.clipPath = "inset(0 0 " + ((1 - p) * 100).toFixed(2) + "% 0)";
  }

  const planBg = document.getElementById("planBg");
  const como = document.getElementById("como");
  function paintPlan() {
    if (!planBg) return;
    planBg.style.clipPath = "none";
  }

  function syncHeader() {
    header?.classList.toggle("is-solid", window.scrollY > 24);
    paintRonda();
    paintPlan();
  }
  addEventListener("scroll", syncHeader, { passive: true });
  addEventListener("resize", syncHeader, { passive: true });
  syncHeader();

  menuBtn?.addEventListener("click", () => {
    const open = !nav.classList.contains("is-open");
    nav.classList.toggle("is-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
  });
  nav?.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => {
      nav.classList.remove("is-open");
      menuBtn?.setAttribute("aria-expanded", "false");
    });
  });

  document.querySelectorAll(".rise").forEach((el) => {
    new IntersectionObserver((entries, obs) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add("in");
          obs.unobserve(en.target);
        }
      });
    }, { threshold: 0.18 }).observe(el);
  });
})();
