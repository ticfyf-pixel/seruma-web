(function () {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mobile =
    matchMedia("(max-width: 720px)").matches ||
    matchMedia("(orientation: portrait) and (max-width: 1024px)").matches;
  const gsapOk = typeof gsap !== "undefined";
  if (gsapOk && typeof ScrollTrigger !== "undefined") gsap.registerPlugin(ScrollTrigger);
  if (reduce) document.documentElement.classList.add("reduce");

  const WORDS = ["conjunto", "empresa", "edificio", "oficina"];

  function onceIn(el, fn, opt) {
    if (!el) return;
    new IntersectionObserver((entries, obs) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        fn(en.target);
        obs.unobserve(en.target);
      });
    }, opt || { threshold: 0.35 }).observe(el);
  }

  function heroIn() {
    const title = document.querySelector(".hero-title");
    const words = Array.from(document.querySelectorAll(".mask-word > span"));
    const late = Array.from(document.querySelectorAll(".hero-late"));
    if (!title) return;
    if (reduce) {
      title.classList.add("is-in");
      late.forEach((el) => el.classList.add("is-in"));
      return;
    }
    words.forEach((el, i) => {
      el.style.transitionDelay = i * 60 + "ms";
    });
    requestAnimationFrame(() => title.classList.add("is-in"));
    window.setTimeout(() => {
      late.forEach((el) => el.classList.add("is-in"));
    }, words.length * 60 + 380);
  }

  function heroFlip() {
    const root = document.getElementById("heroFlip");
    if (!root) return;
    const live = root.querySelector("[data-flip]");
    if (!live) return;
    if (reduce) return;
    live.classList.add("sr-only");
    const longest = WORDS.reduce((a, b) => (a.length >= b.length ? a : b));
    const sizer = document.createElement("span");
    sizer.className = "flip-sizer";
    sizer.setAttribute("aria-hidden", "true");
    sizer.textContent = longest;
    const board = document.createElement("span");
    board.className = "flip-board";
    board.setAttribute("aria-hidden", "true");
    root.appendChild(sizer);
    root.appendChild(board);

    function makeRow(word) {
      const row = document.createElement("span");
      row.className = "flip-row";
      Array.from(word).forEach((ch) => {
        const s = document.createElement("span");
        s.className = "flip-ch";
        s.textContent = ch;
        row.appendChild(s);
      });
      return row;
    }

    let i = 0;
    let current = makeRow(WORDS[0]);
    board.appendChild(current);
    live.textContent = WORDS[0];
    let busy = false;

    function cycle() {
      if (busy) return;
      busy = true;
      const nextI = (i + 1) % WORDS.length;
      const incoming = makeRow(WORDS[nextI]);
      Array.from(incoming.children).forEach((ch) => {
        ch.style.transform = "rotateX(-90deg)";
      });
      board.appendChild(incoming);
      const outChars = Array.from(current.children);
      const inChars = Array.from(incoming.children);
      const n = Math.max(outChars.length, inChars.length);
      for (let k = 0; k < n; k += 1) {
        window.setTimeout(() => {
          const ease = "transform .45s cubic-bezier(.22,1,.36,1)";
          if (outChars[k]) {
            outChars[k].style.transition = ease;
            outChars[k].style.transform = "rotateX(90deg)";
          }
          if (inChars[k]) {
            inChars[k].style.transition = ease;
            inChars[k].style.transform = "rotateX(0deg)";
          }
        }, k * 32);
      }
      window.setTimeout(() => {
        current.remove();
        current = incoming;
        i = nextI;
        live.textContent = WORDS[i];
        busy = false;
      }, n * 32 + 460);
    }

    window.setInterval(cycle, 2500);
  }

  function tape() {
    const track = document.getElementById("tapeTrack");
    if (!track || reduce) return;
    if (!gsapOk) return;
    track.style.animation = "none";
    const tween = gsap.to(track, { xPercent: -50, duration: 28, ease: "none", repeat: -1 });
    if (typeof ScrollTrigger === "undefined") return;
    ScrollTrigger.create({
      trigger: "#servicios",
      start: "top bottom",
      end: "bottom top",
      onUpdate: (self) => {
        tween.timeScale(1 + Math.min(2.4, Math.abs(self.getVelocity()) / 1600));
      }
    });
  }

  function lightCopy() {
    const p = document.getElementById("lightCopy");
    if (!p) return;
    const raw = p.textContent.trim().split(/(\s+)/);
    p.textContent = "";
    raw.forEach((part) => {
      if (!part.trim()) {
        p.appendChild(document.createTextNode(part));
        return;
      }
      const s = document.createElement("span");
      s.className = "w";
      s.textContent = part;
      p.appendChild(s);
    });
    const words = Array.from(p.querySelectorAll(".w"));
    if (reduce) {
      words.forEach((w) => w.classList.add("on"));
      return;
    }
    if (gsapOk && typeof ScrollTrigger !== "undefined") {
      gsap.to(words, {
        color: "#181818",
        stagger: 0.1,
        ease: "none",
        scrollTrigger: {
          trigger: p,
          start: "top 80%",
          end: "bottom 38%",
          scrub: 0.65
        }
      });
      return;
    }
    onceIn(p, () => {
      words.forEach((w, i) => window.setTimeout(() => w.classList.add("on"), i * 70));
    }, { threshold: 0.35 });
  }

  function comoPin() {
    const section = document.getElementById("como");
    const pinEl = document.getElementById("comoPin");
    const steps = Array.from(document.querySelectorAll("#comoSteps .step"));
    if (!section || !pinEl || steps.length < 2) return;
    if (reduce || mobile || !gsapOk || typeof ScrollTrigger === "undefined") return;
    section.classList.add("is-pin");
    gsap.set(steps, { autoAlpha: 0, y: 30 });
    gsap.set(steps[0], { autoAlpha: 1, y: 0 });
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: "top top",
        end: "+=220%",
        pin: pinEl,
        pinSpacing: true,
        scrub: 0.6,
        invalidateOnRefresh: true
      }
    });
    steps.forEach((step, i) => {
      if (i === 0) return;
      tl.to(steps[i - 1], { autoAlpha: 0, y: -28, duration: 0.45 }, i);
      tl.to(step, { autoAlpha: 1, y: 0, duration: 0.45 }, i);
    });
  }

  function titles() {
    document.querySelectorAll(".title-fx").forEach((el) => {
      if (reduce) {
        el.classList.add("is-in");
        return;
      }
      onceIn(el, (node) => node.classList.add("is-in"), { threshold: 0.4 });
    });
  }

  function always() {
    const num = document.getElementById("alwaysNum");
    if (!num) return;
    if (reduce) {
      num.classList.add("is-in");
      return;
    }
    onceIn(num, (node) => node.classList.add("is-in"), { threshold: 0.45 });
  }

  function magnetic() {
    if (reduce || matchMedia("(pointer: coarse)").matches) return;
    document.querySelectorAll(".btn, .nav-cta").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.2;
        const y = (e.clientY - r.top - r.height / 2) * 0.24;
        btn.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)";
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });
  }

  const fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  Promise.race([
    fontsReady,
    new Promise((res) => window.setTimeout(res, 450))
  ]).then(() => {
    heroIn();
    heroFlip();
  });
  tape();
  lightCopy();
  comoPin();
  titles();
  always();
  magnetic();
  if (typeof ScrollTrigger !== "undefined") {
    requestAnimationFrame(() => ScrollTrigger.refresh());
    addEventListener("load", () => ScrollTrigger.refresh());
  }
})();
