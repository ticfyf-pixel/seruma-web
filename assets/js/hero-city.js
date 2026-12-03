(function () {
  const NS = "http://www.w3.org/2000/svg";
  const hero = document.getElementById("hero");
  const far = document.getElementById("skyFar");
  const mid = document.getElementById("skyMid");
  const near = document.getElementById("skyNear");
  const canvas = document.getElementById("heroFx");
  const dust = document.getElementById("dust");
  if (!hero || !far || !mid || !near) return;

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const light =
    matchMedia("(max-width: 720px)").matches ||
    matchMedia("(orientation: portrait) and (max-width: 1024px)").matches;

  const FAR = [
    { x: 0.04, w: 0.1, h: 0.3 }, { x: 0.16, w: 0.07, h: 0.38 },
    { x: 0.26, w: 0.12, h: 0.32 }, { x: 0.4, w: 0.08, h: 0.42 },
    { x: 0.52, w: 0.11, h: 0.3 }, { x: 0.7, w: 0.09, h: 0.36 }, { x: 0.84, w: 0.12, h: 0.28 }
  ];
  const MID = [
    { x: 0.08, w: 0.11, h: 0.48, spire: 0.04 }, { x: 0.22, w: 0.065, h: 0.58 },
    { x: 0.32, w: 0.14, h: 0.42 }, { x: 0.5, w: 0.08, h: 0.62, spire: 0.05 },
    { x: 0.62, w: 0.13, h: 0.5 }, { x: 0.8, w: 0.1, h: 0.54 }
  ];
  const NEAR = [
    { x: 0.12, w: 0.1, h: 0.56 }, { x: 0.26, w: 0.06, h: 0.72, spire: 0.06 },
    { x: 0.36, w: 0.14, h: 0.48 }, { x: 0.54, w: 0.075, h: 0.78, spire: 0.07 },
    { x: 0.66, w: 0.12, h: 0.6 }, { x: 0.82, w: 0.1, h: 0.68, spire: 0.04 }
  ];

  function stop(parent, off, color, opacity) {
    const s = document.createElementNS(NS, "stop");
    s.setAttribute("offset", off);
    s.setAttribute("stop-color", color);
    if (opacity != null) s.setAttribute("stop-opacity", String(opacity));
    parent.appendChild(s);
  }
  function paintDefs(svg, id, top, bot) {
    const defs = document.createElementNS(NS, "defs");
    const body = document.createElementNS(NS, "linearGradient");
    body.setAttribute("id", id + "-body");
    body.setAttribute("x1", "0");
    body.setAttribute("y1", "0");
    body.setAttribute("x2", "0");
    body.setAttribute("y2", "1");
    stop(body, "0%", top);
    stop(body, "100%", bot);
    const edge = document.createElementNS(NS, "linearGradient");
    edge.setAttribute("id", id + "-edge");
    edge.setAttribute("x1", "0");
    edge.setAttribute("y1", "0");
    edge.setAttribute("x2", "1");
    edge.setAttribute("y2", "0");
    stop(edge, "0%", "#CDB873", 0);
    stop(edge, "72%", "#E8D7A0", 0.15);
    stop(edge, "100%", "#F3E6B8", 0.95);
    defs.appendChild(body);
    defs.appendChild(edge);
    svg.appendChild(defs);
  }

  function addBuilding(svg, b, layerId) {
    const vbW = 720;
    const vbH = 720;
    const ground = 700;
    const bw = b.w * vbW;
    const bh = b.h * vbH;
    const x = b.x * vbW;
    const y = ground - bh;
    const g = document.createElementNS(NS, "g");
    const body = document.createElementNS(NS, "rect");
    body.setAttribute("x", x.toFixed(1));
    body.setAttribute("y", y.toFixed(1));
    body.setAttribute("width", bw.toFixed(1));
    body.setAttribute("height", bh.toFixed(1));
    body.setAttribute("fill", "url(#" + layerId + "-body)");
    g.appendChild(body);
    const face = document.createElementNS(NS, "rect");
    face.setAttribute("x", x.toFixed(1));
    face.setAttribute("y", y.toFixed(1));
    face.setAttribute("width", Math.max(4, bw * 0.2).toFixed(1));
    face.setAttribute("height", bh.toFixed(1));
    face.setAttribute("fill", "rgba(232,215,160,0.14)");
    g.appendChild(face);
    const cap = document.createElementNS(NS, "rect");
    cap.setAttribute("x", x.toFixed(1));
    cap.setAttribute("y", y.toFixed(1));
    cap.setAttribute("width", bw.toFixed(1));
    cap.setAttribute("height", "3.2");
    cap.setAttribute("fill", "rgba(232,215,160,0.22)");
    g.appendChild(cap);
    const edge = document.createElementNS(NS, "rect");
    edge.setAttribute("x", (x + bw - 3.4).toFixed(1));
    edge.setAttribute("y", y.toFixed(1));
    edge.setAttribute("width", "3.4");
    edge.setAttribute("height", bh.toFixed(1));
    edge.setAttribute("fill", "url(#" + layerId + "-edge)");
    g.appendChild(edge);
    const rim = document.createElementNS(NS, "rect");
    rim.setAttribute("x", (x + bw - 1.1).toFixed(1));
    rim.setAttribute("y", y.toFixed(1));
    rim.setAttribute("width", "1.1");
    rim.setAttribute("height", bh.toFixed(1));
    rim.setAttribute("fill", "#F3E6B8");
    rim.setAttribute("opacity", "0.7");
    g.appendChild(rim);
    if (b.spire) {
      const sp = document.createElementNS(NS, "rect");
      sp.setAttribute("x", (x + bw / 2 - 1.3).toFixed(1));
      sp.setAttribute("y", (y - b.spire * vbH).toFixed(1));
      sp.setAttribute("width", "2.6");
      sp.setAttribute("height", (b.spire * vbH).toFixed(1));
      sp.setAttribute("fill", "url(#" + layerId + "-body)");
      g.appendChild(sp);
    }
    const ww = 6.5;
    const wh = 9;
    const gapX = 8.5;
    const gapY = 11;
    const pad = 9;
    const cols = Math.max(2, Math.min(5, Math.floor((bw - pad * 2) / (ww + gapX))));
    const rows = Math.max(4, Math.min(11, Math.floor((bh - pad * 2) / (wh + gapY))));
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        const wr = document.createElementNS(NS, "rect");
        const roll = Math.random();
        let kind = "win-off";
        if (roll > 0.82) kind = "win-on";
        else if (roll > 0.42) kind = "win-dim";
        wr.setAttribute("class", "win " + kind);
        wr.setAttribute("x", (x + pad + col * (ww + gapX)).toFixed(1));
        wr.setAttribute("y", (y + pad + row * (wh + gapY)).toFixed(1));
        wr.setAttribute("width", ww);
        wr.setAttribute("height", wh);
        wr.setAttribute("rx", "0.4");
        g.appendChild(wr);
      }
    }
    svg.appendChild(g);
  }

  far.replaceChildren();
  mid.replaceChildren();
  near.replaceChildren();
  paintDefs(far, "far", "#4A74C4", "#1A448C");
  paintDefs(mid, "mid", "#183C84", "#0E1C3A");
  paintDefs(near, "near", "#12325F", "#071018");
  FAR.forEach((b) => addBuilding(far, b, "far"));
  MID.forEach((b) => addBuilding(mid, b, "mid"));
  NEAR.forEach((b) => addBuilding(near, b, "near"));

  const lit = Array.from(hero.querySelectorAll(".win-dim, .win-on"));
  if (reduce || light) {
    lit.forEach((w) => w.classList.add("on"));
  } else {
    const order = lit.slice().sort(() => Math.random() - 0.5);
    order.forEach((w, i) => {
      window.setTimeout(() => w.classList.add("on"), (i / Math.max(1, order.length)) * 2000);
    });
  }
  if (!reduce) {
    const blinkable = Array.from(hero.querySelectorAll(".win-on")).sort(() => Math.random() - 0.5).slice(0, 3);
    blinkable.forEach((w, i) => {
      w.classList.add("win-blink");
      w.style.animationDelay = (i * 1.7).toFixed(1) + "s";
    });
  }

  if (dust) {
    const n = light || reduce ? 16 : 40;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < n; i += 1) {
      const d = document.createElement("i");
      d.style.left = (10 + Math.random() * 82).toFixed(1) + "%";
      d.style.top = (8 + Math.random() * 68).toFixed(1) + "%";
      d.style.opacity = (0.12 + Math.random() * 0.22).toFixed(2);
      d.style.animationDelay = (Math.random() * 8).toFixed(1) + "s";
      d.style.animationDuration = (10 + Math.random() * 10).toFixed(1) + "s";
      if (reduce) d.style.animation = "none";
      frag.appendChild(d);
    }
    dust.appendChild(frag);
  }

  if (reduce || light || !canvas) return;

  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;

  let dpr = 1;
  let w = 0;
  let h = 0;
  let vis = true;
  let running = false;
  let mx = 0.5;
  let my = 0.4;
  let smx = 0.5;
  let smy = 0.4;

  function size() {
    dpr = Math.min(1.5, window.devicePixelRatio || 1);
    w = Math.max(1, hero.clientWidth);
    h = Math.max(1, canvas.clientHeight || Math.round(hero.clientHeight * 0.32));
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawSilk(t) {
    const mouse = (smx - 0.5) * 22;
    const ribs = [
      { y: h * 0.42, amp: 7, len: 0.012, speed: 0.0004, thick: 16, color: [42, 82, 160], a: 0.22 },
      { y: h * 0.62, amp: 6, len: 0.015, speed: 0.00054, thick: 8, color: [232, 215, 160], a: 0.38, glow: true },
      { y: h * 0.8, amp: 5, len: 0.01, speed: 0.0003, thick: 12, color: [24, 60, 132], a: 0.18 }
    ];
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ribs.forEach((rib, i) => {
      const grd = ctx.createLinearGradient(0, 0, w, 0);
      const cr = rib.color[0];
      const cg = rib.color[1];
      const cb = rib.color[2];
      grd.addColorStop(0, "rgba(" + cr + "," + cg + "," + cb + ",0)");
      grd.addColorStop(0.18, "rgba(" + cr + "," + cg + "," + cb + "," + (rib.a * 0.55).toFixed(3) + ")");
      grd.addColorStop(0.5, "rgba(" + cr + "," + cg + "," + cb + "," + rib.a.toFixed(3) + ")");
      grd.addColorStop(0.82, "rgba(" + cr + "," + cg + "," + cb + "," + (rib.a * 0.55).toFixed(3) + ")");
      grd.addColorStop(1, "rgba(" + cr + "," + cg + "," + cb + ",0)");
      ctx.beginPath();
      for (let x = -40; x <= w + 40; x += 8) {
        const y =
          rib.y +
          Math.sin(x * rib.len + t * rib.speed + i * 1.1) * rib.amp +
          Math.sin(x * 0.004 + t * 0.00018) * 5 +
          mouse * Math.sin(x * 0.0035 + i);
        if (x === -40) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      if (rib.glow) {
        ctx.shadowColor = "rgba(205,184,115,0.45)";
        ctx.shadowBlur = 16;
      } else {
        ctx.shadowBlur = 0;
      }
      ctx.strokeStyle = grd;
      ctx.lineWidth = rib.thick;
      ctx.globalAlpha = 1;
      ctx.stroke();
      if (rib.glow) {
        ctx.shadowBlur = 0;
        ctx.lineWidth = 5;
        ctx.strokeStyle = "rgba(232,215,160,0.28)";
        ctx.stroke();
      }
    });
    ctx.shadowBlur = 0;
  }

  function parallax() {
    const sy = Math.min(1, window.scrollY / Math.max(1, hero.clientHeight));
    const tx = smx - 0.5;
    const ty = smy - 0.4;
    far.style.transform = "translate3d(" + (tx * -10).toFixed(1) + "px," + (ty * -5 + sy * 8).toFixed(1) + "px,0)";
    mid.style.transform = "translate3d(" + (tx * -20).toFixed(1) + "px," + (ty * -9 + sy * 16).toFixed(1) + "px,0)";
    near.style.transform = "translate3d(" + (tx * -34).toFixed(1) + "px," + (ty * -13 + sy * 26).toFixed(1) + "px,0)";
  }

  function tick(t) {
    if (!vis || document.hidden) {
      running = false;
      return;
    }
    running = true;
    smx += (mx - smx) * 0.06;
    smy += (my - smy) * 0.06;
    ctx.clearRect(0, 0, w, h);
    drawSilk(t);
    parallax();
    requestAnimationFrame(tick);
  }

  function start() {
    if (!running && vis && !document.hidden) requestAnimationFrame(tick);
  }

  size();
  addEventListener("resize", size, { passive: true });
  addEventListener("pointermove", (e) => {
    const r = hero.getBoundingClientRect();
    if (!r.width || !r.height) return;
    mx = (e.clientX - r.left) / r.width;
    my = (e.clientY - r.top) / r.height;
  }, { passive: true });
  document.addEventListener("visibilitychange", start);
  new IntersectionObserver((entries) => {
    vis = entries[0] && entries[0].isIntersecting;
    start();
  }, { threshold: 0.02 }).observe(hero);
  start();
})();
