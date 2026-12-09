(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var fa = !/^\/en(?:\/|$)/.test(window.location.pathname);
  var motionQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  var reduce = !!(motionQuery && motionQuery.matches);

  function el(tag, attrs, kids) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    (kids || []).forEach(function (c) { n.appendChild(c); });
    return n;
  }
  function div(cls, text) {
    var d = document.createElement("div");
    d.className = cls;
    if (text) d.textContent = text;
    return d;
  }
  function stop(o, c, off) { return el("stop", { offset: off, "stop-color": c }); }
  function grad(id, type, attrs, stops) {
    return el(type, Object.assign({ id: id }, attrs), stops.map(function (s) { return stop(0, s[1], s[0]); }));
  }
  function layer(z, kids) {
    var s = el("svg", { viewBox: "0 0 400 520", width: 400, height: 520, "class": "mascot-layer", "aria-hidden": "true" }, kids);
    s.style.transform = "translateZ(" + z + "px)";
    return s;
  }

  var SKIN = "#f0c29b";
  var tufts = [];
  function tuft(x, y, base, len, wid, fill) {
    var g = el("g", {}, [el("path", {
      d: "M0 0 C " + -wid + " " + -len * 0.35 + " " + -wid * 0.7 + " " + -len * 0.75 + " 0 " + -len +
         " C " + wid * 0.7 + " " + -len * 0.75 + " " + wid + " " + -len * 0.35 + " 0 0Z",
      fill: fill || "url(#mHair)", stroke: "#b9c2dc", "stroke-width": 1.5, "stroke-linejoin": "round"
    })]);
    tufts.push({ g: g, x: x, y: y, base: base, amp: 0.6 + Math.random() * 0.9, ph: Math.random() * 6.28 });
    return g;
  }

  function build() {
    var defs = el("svg", { width: 0, height: 0, style: "position:absolute", "aria-hidden": "true" }, [el("defs", {}, [
      grad("mSkin", "radialGradient", { cx: "50%", cy: "42%", r: "62%" }, [[0, "#f8d6b6"], [0.7, "#f0c29b"], [1, "#dca077"]]),
      grad("mHair", "linearGradient", { x1: 0, y1: 0, x2: 0, y2: 1 }, [[0, "#ffffff"], [1, "#d9dff0"]]),
      grad("mCoat", "linearGradient", { x1: 0, y1: 0, x2: 0, y2: 1 }, [[0, "#ffffff"], [1, "#d8def2"]]),
      grad("mGlass", "linearGradient", { x1: 0, y1: 0, x2: 1, y2: 1 }, [[0, "rgba(186,230,253,.38)"], [1, "rgba(165,180,252,.12)"]]),
      el("clipPath", { id: "mClipL" }, [el("ellipse", { cx: 153, cy: 238, rx: 21, ry: 24 })]),
      el("clipPath", { id: "mClipR" }, [el("ellipse", { cx: 247, cy: 238, rx: 21, ry: 24 })])
    ])]);

    /* ---- body ---- */
    var body = layer(-40, [
      el("path", { d: "M168 330 L232 330 L236 410 L164 410Z", fill: "#dca077" }),
      el("path", { d: "M20 520 C30 428 105 392 200 392 C295 392 370 428 380 520Z", fill: "url(#mCoat)", stroke: "#c3cbe6", "stroke-width": 2 }),
      el("path", { d: "M160 392 L200 462 L240 392 Z", fill: "#c7d2fe" }),
      el("path", { d: "M160 392 L112 440 L158 470 L190 430Z", fill: "#fff", stroke: "#c3cbe6", "stroke-width": 2, "stroke-linejoin": "round" }),
      el("path", { d: "M240 392 L288 440 L242 470 L210 430Z", fill: "#fff", stroke: "#c3cbe6", "stroke-width": 2, "stroke-linejoin": "round" }),
      el("rect", { x: 262, y: 470, width: 64, height: 50, rx: 8, fill: "#eef1fb", stroke: "#c3cbe6", "stroke-width": 2 }),
      el("rect", { x: 284, y: 452, width: 6, height: 30, rx: 3, fill: "#6366f1" }),
      el("rect", { x: 296, y: 456, width: 6, height: 26, rx: 3, fill: "#22d3ee" }),
      el("g", { transform: "translate(200 420)" }, [
        el("path", { d: "M0 0 L-38 -18 L-38 18Z", fill: "#6366f1" }),
        el("path", { d: "M0 0 L38 -18 L38 18Z", fill: "#4f46e5" }),
        el("rect", { x: -9, y: -10, width: 18, height: 20, rx: 6, fill: "#818cf8" })
      ])
    ]);

    /* ---- head layers ---- */
    var hairBack = layer(-34, [
      el("g", { fill: "url(#mHair)", stroke: "#b9c2dc", "stroke-width": 1.5 }, [
        el("circle", { cx: 200, cy: 112, r: 66 }), el("circle", { cx: 120, cy: 128, r: 54 }), el("circle", { cx: 280, cy: 128, r: 54 }),
        el("circle", { cx: 76, cy: 188, r: 46 }), el("circle", { cx: 324, cy: 188, r: 46 }),
        el("circle", { cx: 66, cy: 252, r: 34 }), el("circle", { cx: 334, cy: 252, r: 34 }),
        el("ellipse", { cx: 200, cy: 190, rx: 138, ry: 100 })
      ])
    ]);
    var ears = layer(-10, [
      el("ellipse", { cx: 82, cy: 252, rx: 17, ry: 30, fill: "#e6ab82" }), el("ellipse", { cx: 318, cy: 252, rx: 17, ry: 30, fill: "#e6ab82" }),
      el("ellipse", { cx: 84, cy: 254, rx: 8, ry: 17, fill: "#d18f68" }), el("ellipse", { cx: 316, cy: 254, rx: 8, ry: 17, fill: "#d18f68" })
    ]);
    var face = layer(0, [
      el("path", { d: "M200 108 C285 108 322 178 320 250 C318 330 268 382 200 382 C132 382 82 330 80 250 C78 178 115 108 200 108Z", fill: "url(#mSkin)" }),
      el("g", { fill: "none", stroke: "#b97955", "stroke-width": 3, "stroke-linecap": "round", opacity: 0.28 }, [
        el("path", { d: "M138 162 Q200 148 262 162" }), el("path", { d: "M146 176 Q200 164 254 176" })
      ]),
      el("circle", { cx: 118, cy: 296, r: 24, fill: "#f08a8a", opacity: 0.32 }), el("circle", { cx: 282, cy: 296, r: 24, fill: "#f08a8a", opacity: 0.32 })
    ]);

    var pupL = el("g", {}, [el("circle", { r: 11.5, fill: "#2b1d16" }), el("circle", { cx: -4, cy: -4.5, r: 3.6, fill: "#fff" }), el("circle", { cx: 4, cy: 4, r: 1.8, fill: "#fff", opacity: 0.7 })]);
    var pupR = el("g", {}, [el("circle", { r: 11.5, fill: "#2b1d16" }), el("circle", { cx: -4, cy: -4.5, r: 3.6, fill: "#fff" }), el("circle", { cx: 4, cy: 4, r: 1.8, fill: "#fff", opacity: 0.7 })]);
    var lidL = el("rect", { x: 120, y: 0, width: 66, height: 52, fill: SKIN });
    var lidR = el("rect", { x: 214, y: 0, width: 66, height: 52, fill: SKIN });
    var eyes = layer(14, [
      el("ellipse", { cx: 153, cy: 238, rx: 21, ry: 24, fill: "#fff" }), el("ellipse", { cx: 247, cy: 238, rx: 21, ry: 24, fill: "#fff" }),
      el("g", { "clip-path": "url(#mClipL)" }, [pupL, lidL]), el("g", { "clip-path": "url(#mClipR)" }, [pupR, lidR])
    ]);
    var browL = el("path", { d: "M120 200 Q152 182 186 198", fill: "none", stroke: "#d4daea", "stroke-width": 13, "stroke-linecap": "round" });
    var browR = el("path", { d: "M214 198 Q248 182 280 200", fill: "none", stroke: "#d4daea", "stroke-width": 13, "stroke-linecap": "round" });
    var brows = layer(22, [browL, browR]);
    var glasses = layer(28, [
      el("circle", { cx: 153, cy: 238, r: 38, fill: "url(#mGlass)", stroke: "#1f2544", "stroke-width": 4.5 }),
      el("circle", { cx: 247, cy: 238, r: 38, fill: "url(#mGlass)", stroke: "#1f2544", "stroke-width": 4.5 }),
      el("path", { d: "M190 232 Q200 224 210 232", fill: "none", stroke: "#1f2544", "stroke-width": 4.5, "stroke-linecap": "round" }),
      el("path", { d: "M116 230 L86 224 M284 230 L314 224", stroke: "#1f2544", "stroke-width": 4, "stroke-linecap": "round" }),
      el("path", { d: "M128 222 Q136 212 148 210 M222 222 Q230 212 242 210", fill: "none", stroke: "#fff", "stroke-width": 4, "stroke-linecap": "round", opacity: 0.8 })
    ]);
    var mouthPath = el("path", { d: "", fill: "#7a2e35", stroke: "#7a2e35", "stroke-width": 4, "stroke-linecap": "round", "stroke-linejoin": "round" });
    var mouth = layer(30, [mouthPath]);
    var nose = layer(36, [
      el("ellipse", { cx: 200, cy: 280, rx: 19, ry: 16, fill: "#e8a47c" }),
      el("ellipse", { cx: 195, cy: 274, rx: 7, ry: 5, fill: "#f6c9a8", opacity: 0.9 }),
      el("circle", { cx: 192, cy: 288, r: 2.2, fill: "#b9704d", opacity: 0.6 }), el("circle", { cx: 208, cy: 288, r: 2.2, fill: "#b9704d", opacity: 0.6 })
    ]);
    var stache = el("g", {}, [
      el("path", {
        d: "M200 298 C182 288 150 292 128 308 C108 322 116 342 140 334 C160 327 180 320 200 320 C220 320 240 327 260 334 C284 342 292 322 272 308 C250 292 218 288 200 298Z",
        fill: "url(#mHair)", stroke: "#b9c2dc", "stroke-width": 2
      }),
      el("path", { d: "M200 300 L200 318", stroke: "#c3cbe6", "stroke-width": 2 })
    ]);
    var stacheL = layer(42, [stache]);

    var hairFront = layer(24, [
      el("path", { d: "M92 190 C80 120 140 96 200 100 C260 96 320 120 308 190 C296 150 262 128 200 128 C138 128 104 150 92 190Z", fill: "url(#mHair)", stroke: "#b9c2dc", "stroke-width": 1.5 }),
      tuft(120, 124, -38, 86, 20), tuft(160, 112, -16, 100, 22), tuft(205, 106, 4, 108, 24), tuft(250, 112, 20, 98, 22), tuft(290, 126, 42, 84, 20),
      tuft(98, 168, -66, 70, 18), tuft(304, 170, 68, 70, 18), tuft(70, 220, -88, 56, 15), tuft(330, 222, 90, 56, 15)
    ]);
    tufts.forEach(function (t) { t.g.setAttribute("transform", "translate(" + t.x + " " + t.y + ") rotate(" + t.base + ")"); });

    var head = div("mascot-head");
    [hairBack, ears, face, eyes, brows, glasses, mouth, nose, stacheL, hairFront].forEach(function (l) { head.appendChild(l); });
    var bodyWrap = div("mascot-body");
    bodyWrap.appendChild(body);

    var ch = div("mascot-char");
    ch.appendChild(defs);
    ch.appendChild(bodyWrap);
    ch.appendChild(head);
    return { char: ch, head: head, body: bodyWrap, pupL: pupL, pupR: pupR, lidL: lidL, lidR: lidR, browL: browL, browR: browR, mouth: mouthPath, stache: stache, tufts: tufts };
  }

  function Spring(k, c) { this.k = k; this.c = c; this.x = 0; this.v = 0; this.t = 0; }
  Spring.prototype.step = function (dt) {
    var a = this.k * (this.t - this.x) - this.c * this.v;
    this.v += a * dt; this.x += this.v * dt; return this.x;
  };
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  var lines = fa
    ? ["سلام! من پروفسور ویژن هستم.", "هر عمل، یک عکس‌العمل دارد!", "چگالی = جرم ÷ حجم", "پرسیدن، نیمی از فیزیک است.", "آزمایشگاه پایین‌تر منتظر توست!", "v = λ · f را یادت نره!"]
    : ["Hi! I'm Professor Vision.", "Every action has a reaction!", "Density = mass ÷ volume", "Asking is half of physics.", "The lab below is waiting for you!", "Don't forget v = λ · f!"];
  var chips = [["E = mc²", "4%", "10%", 14, 0], ["F = ma", "74%", "6%", 18, 1.2], ["v = λf", "2%", "62%", 12, 2.1], ["ΔE", "86%", "56%", 16, 0.6], ["∇·E = ρ/ε₀", "62%", "86%", 10, 1.8]];

  function mount() {
    var target = document.getElementById("professor-mascot");
    if (!target || target.getAttribute("data-mascot")) return !!(target && target.getAttribute("data-mascot"));

    var m = build();
    var stage = div("mascot-stage");
    stage.setAttribute("role", "button");
    stage.setAttribute("tabindex", "0");
    stage.setAttribute("aria-label", fa ? "استاد عطاویژن؛ برای شنیدن جملهٔ او فعال کن" : "AtaVision professor; activate to hear a message");
    stage.appendChild(div("mascot-glow"));
    stage.appendChild(div("mascot-ring"));
    chips.forEach(function (c) {
      var d = div("mascot-chip", c[0]);
      d.style.right = c[1]; d.style.top = c[2]; d.style.setProperty("--d", c[3]); d.style.animationDelay = c[4] + "s";
      d.setAttribute("aria-hidden", "true");
      stage.appendChild(d);
    });
    stage.appendChild(div("mascot-shadow"));
    stage.appendChild(m.char);
    var bubble = div("mascot-bubble");
    bubble.setAttribute("role", "status");
    bubble.setAttribute("aria-live", "polite");
    bubble.setAttribute("aria-atomic", "true");
    stage.appendChild(bubble);
    stage.appendChild(div("mascot-hint", fa ? "ماوس را حرکت بده یا روی من بزن" : "Move your pointer, or tap me"));

    target.setAttribute("data-mascot", "1");
    target.appendChild(stage);
    run(stage, m, bubble);
    return true;
  }

  function run(stage, m, bubble) {
    var yaw = new Spring(150, 15), pitch = new Spring(150, 15), hop = new Spring(260, 13), hair = new Spring(90, 5);
    var happy = new Spring(80, 14), surprise = new Spring(200, 12), look = { x: 0, y: 0, px: 0, py: 0 };
    var lastMove = 0, blink = 0, nextBlink = 1.5, blinkT = -1, visible = true, raf = 0, last = 0, prevYaw = 0, bubbleTimer = 0, reactionTimer = 0, lineIx = 0, hovering = false;

    function fit() {
      var w = stage.clientWidth, h = stage.clientHeight;
      var s = Math.min(1, w / 430, h / 590);
      stage.style.setProperty("--ms", s.toFixed(3));
      stage.style.setProperty("--r", (stage.clientWidth * 0.52) + "px");
    }
    fit();
    window.addEventListener("resize", fit);

    function aim(ev) {
      if (reduce) return;
      var r = stage.getBoundingClientRect();
      var cx = r.left + r.width / 2, cy = r.top + r.height * 0.42;
      look.x = clamp((ev.clientX - cx) / Math.max(320, window.innerWidth * 0.45), -1, 1);
      look.y = clamp((ev.clientY - cy) / Math.max(260, window.innerHeight * 0.45), -1, 1);
      look.px = clamp((ev.clientX / window.innerWidth) * 2 - 1, -1, 1);
      look.py = clamp((ev.clientY / window.innerHeight) * 2 - 1, -1, 1);
      lastMove = performance.now() / 1000;
    }
    window.addEventListener("pointermove", aim, { passive: true });
    window.addEventListener("pointerdown", aim, { passive: true });
    stage.addEventListener("pointerenter", function () { hovering = true; happy.t = 1; });
    stage.addEventListener("pointerleave", function () { hovering = false; happy.t = 0; });

    function say() {
      bubble.textContent = lines[lineIx++ % lines.length];
      bubble.classList.add("on");
      clearTimeout(bubbleTimer);
      bubbleTimer = setTimeout(function () { bubble.classList.remove("on"); }, 2800);
    }
    function respond() {
      if (!reduce) {
        surprise.v = 14; surprise.t = 0; surprise.x = 0.2;
        hop.v = -380; hair.v += 700; happy.t = 1;
        clearTimeout(reactionTimer);
        reactionTimer = setTimeout(function () { if (!hovering) happy.t = 0; }, 900);
      }
      say();
    }
    stage.addEventListener("click", respond);
    stage.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        respond();
      }
    });
    setTimeout(function () { if (!reduce) say(); }, 1800);

    function startFrame() {
      if (raf || !visible || document.hidden) return;
      last = 0;
      if (reduce) frame(performance.now());
      else raf = requestAnimationFrame(frame);
    }
    if (motionQuery && motionQuery.addEventListener) {
      motionQuery.addEventListener("change", function (event) {
        reduce = event.matches;
        if (reduce && raf) { cancelAnimationFrame(raf); raf = 0; }
        startFrame();
      });
    }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) {
        visible = es[0].isIntersecting;
        if (visible) startFrame();
      }).observe(stage);
    }
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) startFrame();
    });

    function mouthD(smile, open) {
      var w = 20 + smile * 5, y = 345, cv = 6 + smile * 14;
      if (open > 0.05) {
        var h = 6 + open * 20;
        return "M" + (200 - w) + " " + y + " Q200 " + (y + cv * 0.4) + " " + (200 + w) + " " + y + " Q200 " + (y + h * 1.6 + cv) + " " + (200 - w) + " " + y + "Z";
      }
      return "M" + (200 - w) + " " + y + " Q200 " + (y + cv) + " " + (200 + w) + " " + y;
    }

    function frame(now) {
      raf = 0;
      if (!visible || document.hidden) return;
      var t = now / 1000, dt = last ? Math.min(0.033, t - last) : 0.016; last = t;
      var idle = reduce || (t - lastMove > 3.5);
      var tx = look.x, ty = look.y;
      if (idle) { tx = reduce ? 0 : Math.sin(t * 0.55) * 0.55; ty = reduce ? 0 : Math.sin(t * 0.37 + 1) * 0.25; }
      yaw.t = tx * 30; pitch.t = -ty * 17;
      var sub = 2, h = dt / sub;
      for (var i = 0; i < sub; i++) { yaw.step(h); pitch.step(h); hop.t = 0; hop.step(h); happy.step(h); surprise.step(h); }
      var yv = (yaw.x - prevYaw) / Math.max(dt, 0.001); prevYaw = yaw.x;
      hair.t = -yv * 0.35;
      for (i = 0; i < sub; i++) hair.step(h);
      hair.x = clamp(hair.x, -22, 22);

      var breathe = reduce ? 0 : Math.sin(t * 1.8) * 0.5 + 0.5;
      m.head.style.transform = "translateY(" + (hop.x * 0.1 - breathe * 2).toFixed(2) + "px) rotateY(" + yaw.x.toFixed(2) + "deg) rotateX(" + pitch.x.toFixed(2) + "deg) rotateZ(" + (yaw.x * -0.12).toFixed(2) + "deg)";
      m.body.style.transform = "translateX(" + (yaw.x * 0.5).toFixed(2) + "px) rotateY(" + (yaw.x * 0.22).toFixed(2) + "deg) scaleY(" + (1 + breathe * 0.008).toFixed(4) + ")";

      var sur = clamp(surprise.x * 3.5, 0, 1), hp = clamp(happy.x, 0, 1);
      var ex = (yaw.x / 30) * 6 + look.x * 5 * (idle ? 0 : 1), ey = (-pitch.x / 17) * 4 + look.y * 3 * (idle ? 0 : 1);
      if (idle) { ex = (yaw.x / 30) * 8; ey = (-pitch.x / 17) * 5; }
      ex = clamp(ex, -9, 9); ey = clamp(ey, -7, 7);
      var sc = 1 - sur * 0.18;
      m.pupL.setAttribute("transform", "translate(" + (153 + ex + 1.5).toFixed(2) + " " + (238 + ey).toFixed(2) + ") scale(" + sc.toFixed(3) + ")");
      m.pupR.setAttribute("transform", "translate(" + (247 + ex - 1.5).toFixed(2) + " " + (238 + ey).toFixed(2) + ") scale(" + sc.toFixed(3) + ")");

      if (!reduce) {
        if (blinkT < 0 && t > nextBlink) blinkT = 0;
        if (blinkT >= 0) { blinkT += dt; var p = blinkT / 0.16; blink = p < 1 ? p : Math.max(0, 2 - p); if (p >= 2) { blinkT = -1; blink = 0; nextBlink = t + 2.5 + Math.random() * 3.5; } }
      }
      var lidScale = clamp(blink + hp * 0.14 - sur * 0.5, 0, 1), top = 238 - 25;
      var lt = "translate(0 " + (top - 52 * (1 - lidScale)).toFixed(2) + ")";
      m.lidL.setAttribute("transform", lt); m.lidR.setAttribute("transform", lt);
      m.lidL.setAttribute("height", 52); m.lidR.setAttribute("height", 52);
      var brow = -sur * 12 - hp * 3 + (ey < 0 ? ey * 0.8 : 0);
      m.browL.setAttribute("transform", "translate(0 " + brow.toFixed(2) + ") rotate(" + (-hp * 4 + sur * -6) + " 152 196)");
      m.browR.setAttribute("transform", "translate(0 " + brow.toFixed(2) + ") rotate(" + (hp * 4 + sur * 6) + " 248 196)");
      m.mouth.setAttribute("d", mouthD(0.35 + hp * 0.65, sur));
      m.stache.setAttribute("transform", "translate(0 " + (sur * 3).toFixed(2) + ")");

      for (i = 0; i < m.tufts.length; i++) {
        var u = m.tufts[i];
        var a = reduce ? u.base : u.base + hair.x * u.amp + Math.sin(t * 1.6 + u.ph) * 2.2 + sur * u.base * 0.35;
        u.g.setAttribute("transform", "translate(" + u.x + " " + u.y + ") rotate(" + a.toFixed(2) + ")");
      }
      stage.style.setProperty("--px", (reduce ? 0 : look.px).toFixed(3));
      stage.style.setProperty("--py", (reduce ? 0 : look.py).toFixed(3));
      if (!reduce) raf = requestAnimationFrame(frame);
    }
    startFrame();
  }

  function boot() {
    var tries = 0;
    (function wait() {
      if (mount() || ++tries > 80) return;
      setTimeout(wait, 100);
    })();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
