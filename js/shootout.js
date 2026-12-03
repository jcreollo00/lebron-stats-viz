// Shootout: a timing minigame. A marker sweeps across a bar; press Shoot (or Space, or tap the court) when it is
// inside the green sweet spot. Ten shots. The sweet spot is as wide as the shooter's REAL shooting percentage,
// so Curry's threes are easier to time than a 25% three-point shooter's, and Shaq can't take threes at all.
//
// Self-contained: it reads window.PLAYERS and adds its own section above the footer (below the Higher or Lower
// game if that is on the page). Load it after the data files. No changes to any other file.
(function () {
  if (!window.PLAYERS || !window.PLAYERS.length) return;
  var reduced = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  // Tweak the feel here
  var SHOTS = 10;          // shots per round
  var SPEED0 = 0.55;       // marker sweeps per second on shot 1 ...
  var SPEED_STEP = 0.06;   // ... and gets this much faster each shot
  var ZONE_SCALE = 0.5;    // sweet-spot width = shooting percentage x this (47% -> 23.5% of the bar)
  var ZONE_MIN = 0.07, ZONE_MAX = 0.34;

  var W = 640, H = 270;                         // drawing size (the canvas scales to fit the page)
  var BAR = { x: 50, y: 232, w: 540, h: 20 };   // the timing bar
  var HOOP = { x: 540, y: 120 };                // centre of the rim
  var START = { x: 112, y: 148 };               // where the ball leaves the shooter
  var ARC = reduced ? 1 : 850, DROP = reduced ? 1 : 380, FLASH = 750;

  var ACCENT = "#f2b134", GREEN = "#3ecf8e", RED = "#ef5350";

  // ---- helpers ----
  function byId(id) { return window.PLAYERS.filter(function (p) { return p.id === id; })[0]; }
  function seasonOf(p, s) { for (var i = 0; i < p.seasons.length; i++) if (p.seasons[i].season === s) return p.seasons[i]; return p.seasons[p.seasons.length - 1]; }
  function lastName(p) { return p.name.split(" ").slice(-1)[0]; }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function pctFor(row, type) { var v = type === "three" ? row.tp : row.fg; return typeof v === "number" && v > 0 ? v : null; }

  var best = 0;
  try { best = parseInt(localStorage.getItem("sg-best"), 10) || 0; } catch (e) {}

  // ---- state ----
  var st = {
    player: null, season: null, type: "fg",
    shot: 0, made: 0,
    phase: "aim",            // aim -> fly -> flash -> (aim | done)
    tAim: 0, zone: { c: 0.5, w: 0.2 },
    flight: null, flashT0: 0, flashText: "", flashOk: false
  };

  // ---- the section ----
  var css = document.createElement("style");
  css.textContent =
    "#shootgame{max-width:1100px;margin:16px auto;border:1px solid var(--line,#2a2f3d);border-radius:14px;background:var(--panel,#171a23);padding:20px 22px;box-sizing:border-box;text-align:center;position:relative;z-index:9999}" +
    "#shootgame h2{margin:0;font-size:1.05rem;letter-spacing:.08em;text-transform:uppercase;color:var(--muted,#9aa1b5);border:0;padding:0;align-self:auto}" +
    "#shootgame .sg-sub{margin:6px 0 12px;color:var(--muted,#9aa1b5);font-size:.9rem}" +
    "#shootgame .sg-pick{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-bottom:12px}" +
    "#shootgame select{background:#0f1117;color:var(--text,#eef0f6);border:1px solid var(--line,#2a2f3d);border-radius:8px;padding:8px 10px;font-size:.95rem}" +
    "#shootgame canvas{display:block;width:100%;max-width:700px;height:auto;margin:0 auto;border-radius:12px;border:1px solid var(--line,#2a2f3d);background:#0f1117;touch-action:manipulation;cursor:pointer}" +
    "#shootgame canvas:focus-visible{outline:2px solid var(--accent,#f2b134);outline-offset:3px}" +
    "#shootgame .sg-info{margin:10px 0 0;color:var(--muted,#9aa1b5);font-size:.85rem}" +
    "#shootgame .sg-btns{display:flex;gap:12px;justify-content:center;margin:12px 0 4px;flex-wrap:wrap}" +
    "#shootgame button{border:0;border-radius:999px;padding:10px 30px;font:700 1rem system-ui,sans-serif;cursor:pointer;background:var(--accent,#f2b134);color:#0f1117}" +
    "#shootgame button:hover:not(:disabled){filter:brightness(1.1)}" +
    "#shootgame button:disabled{opacity:.45;cursor:default}" +
    "#shootgame button:focus-visible{outline:2px solid var(--text,#eef0f6);outline-offset:3px}" +
    "#shootgame .sg-msg{min-height:1.5em;margin-top:6px;font-weight:700;color:var(--text,#eef0f6)}";
  document.head.appendChild(css);

  var root = el("section"); root.id = "shootgame"; root.setAttribute("aria-label", "Shootout minigame");
  root.appendChild(el("h2", null, "🎯 Shootout"));
  root.appendChild(el("p", "sg-sub", "Time your release in the green zone. The better the shooter, the wider the zone."));

  var pick = el("div", "sg-pick");
  var pSel = el("select"), sSel = el("select"), tSel = el("select");
  pSel.setAttribute("aria-label", "Shooter"); sSel.setAttribute("aria-label", "Season"); tSel.setAttribute("aria-label", "Shot type");
  window.PLAYERS.forEach(function (p) { var o = el("option", null, p.name); o.value = p.id; pSel.appendChild(o); });
  [["fg", "Field goal (FG%)"], ["three", "Three-pointer (3P%)"]].forEach(function (t) { var o = el("option", null, t[1]); o.value = t[0]; tSel.appendChild(o); });
  pick.appendChild(pSel); pick.appendChild(sSel); pick.appendChild(tSel);
  root.appendChild(pick);

  var canvas = el("canvas");
  canvas.width = W; canvas.height = H; canvas.tabIndex = 0;
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", "Shooting timing game. Press Space or the Shoot button when the marker is inside the green zone.");
  root.appendChild(canvas);

  var info = el("p", "sg-info");
  var btns = el("div", "sg-btns");
  var shootBtn = el("button", null, "🏀 Shoot"), againBtn = el("button", null, "↻ Play again");
  shootBtn.type = againBtn.type = "button"; againBtn.style.display = "none";
  btns.appendChild(shootBtn); btns.appendChild(againBtn);
  var msg = el("div", "sg-msg"); msg.setAttribute("aria-live", "polite");
  root.appendChild(info); root.appendChild(btns); root.appendChild(msg);

  var mg = document.getElementById("minigame"), footer = document.querySelector("footer");
  if (mg && mg.parentNode) mg.parentNode.insertBefore(root, mg.nextSibling);
  else if (footer && footer.parentNode) footer.parentNode.insertBefore(root, footer);
  else document.body.appendChild(root);

  // ---- picking the shooter ----
  function fillSeasons() {
    var p = st.player;
    sSel.innerHTML = "";
    p.seasons.forEach(function (s) { var o = el("option", null, s.season); o.value = s.season; sSel.appendChild(o); });
  }
  function syncType() {
    var row = seasonOf(st.player, st.season);
    var threeOk = !!pctFor(row, "three");
    tSel.options[1].disabled = !threeOk;
    if (!threeOk && st.type === "three") st.type = "fg";
    tSel.value = st.type;
  }
  function describe() {
    var row = seasonOf(st.player, st.season), pc = pctFor(row, st.type);
    var zw = clamp((pc || 40) / 100 * ZONE_SCALE, ZONE_MIN, ZONE_MAX);
    info.textContent = lastName(st.player) + " " + st.season + " shot " + (pc != null ? pc.toFixed(1) + "%" : "n/a") +
      (st.type === "three" ? " from three" : " from the field") + ", so the sweet spot is " + Math.round(zw * 100) + "% of the bar.";
    return zw;
  }

  function newZone() {
    var zw = describe();
    var margin = 0.04 + zw / 2;
    st.zone = { w: zw, c: margin + Math.random() * (1 - 2 * margin) };
  }

  function start() {
    st.shot = 0; st.made = 0; st.phase = "aim"; st.flight = null;
    againBtn.style.display = "none"; shootBtn.style.display = ""; shootBtn.disabled = false;
    msg.textContent = "Shot 1 of " + SHOTS + ". Press Shoot, Space, or tap the court when the marker is in the green.";
    msg.style.color = "";
    newZone();
    st.tAim = performance.now();
  }

  pSel.onchange = function () {
    st.player = byId(pSel.value);
    fillSeasons();
    st.season = st.player.seasons[st.player.seasons.length - 1].season;
    sSel.value = st.season;
    syncType(); start();
  };
  sSel.onchange = function () { st.season = sSel.value; syncType(); start(); };
  tSel.onchange = function () { st.type = tSel.value; start(); };

  // ---- the marker ----
  function markerPos(now) {
    var speed = SPEED0 + SPEED_STEP * st.shot;
    var x = ((now - st.tAim) / 1000) * speed;
    var f = x - Math.floor(x);
    return 1 - Math.abs(2 * f - 1);          // sweeps 0 -> 1 -> 0
  }

  // ---- a shot ----
  function shoot() {
    if (st.phase !== "aim") return;
    var now = performance.now(), m = markerPos(now);
    var made = Math.abs(m - st.zone.c) <= st.zone.w / 2;
    st.phase = "fly";
    st.flight = { t0: now, made: made, side: m < st.zone.c ? -1 : 1 };
    st.markerFrozen = m;                       // the marker stays where you released it
    shootBtn.disabled = true;
  }

  function finishShot(now) {
    var f = st.flight;
    st.shot++;
    if (f.made) st.made++;
    st.phase = "flash"; st.flashT0 = now;
    st.flashText = f.made ? "SWISH!" : (f.side < 0 ? "TOO EARLY" : "TOO LATE");
    st.flashOk = f.made;
    msg.style.color = f.made ? GREEN : RED;
    msg.textContent = (f.made ? "Good! " : "Missed. ") + st.made + "/" + st.shot + " made.";
  }

  function afterFlash() {
    if (st.shot >= SHOTS) {
      st.phase = "done";
      var isBest = st.made > best;
      if (isBest) { best = st.made; try { localStorage.setItem("sg-best", String(best)); } catch (e) {} }
      msg.style.color = "";
      msg.textContent = "Final: " + st.made + "/" + SHOTS + (isBest && st.made > 0 ? " — new best!" : "") + " (best " + best + "/" + SHOTS + ")";
      shootBtn.style.display = "none"; againBtn.style.display = ""; againBtn.focus({ preventScroll: true });
    } else {
      st.phase = "aim"; newZone(); st.tAim = performance.now(); shootBtn.disabled = false;
    }
  }

  shootBtn.onclick = function () { shoot(); canvas.focus({ preventScroll: true }); };
  againBtn.onclick = start;
  canvas.addEventListener("pointerdown", function (e) { e.preventDefault(); shoot(); });
  canvas.addEventListener("keydown", function (e) {
    if (e.key === " " || e.key === "Enter" || e.code === "Space") { e.preventDefault(); shoot(); }
  });

  // ---- drawing ----
  var ctx = canvas.getContext("2d");
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = W * dpr; canvas.height = H * dpr;

  function ballAt(ctx, x, y, r) {
    ctx.fillStyle = "#e8742a"; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#7a3510"; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.moveTo(x - r, y); ctx.lineTo(x + r, y); ctx.moveTo(x, y - r); ctx.lineTo(x, y + r); ctx.stroke();
  }

  function ballPos(now) {
    var f = st.flight, e = now - f.t0;
    var R = HOOP;
    if (e < ARC) {                                   // up and over to the rim
      var t = e / ARC, tx = f.made ? R.x : R.x + f.side * -6, ty = f.made ? R.y - 4 : R.y - 8;
      return { x: START.x + (tx - START.x) * t, y: START.y + (ty - START.y) * t - 4 * 95 * t * (1 - t), done: false };
    }
    var u = Math.min(1, (e - ARC) / DROP);
    if (f.made) return { x: R.x, y: R.y - 4 + 52 * u * u, done: e >= ARC + DROP };      // straight down through the net
    var dir = f.side < 0 ? -1 : 1;                                                       // rattles off the rim
    return { x: R.x - 6 + dir * 70 * u, y: R.y - 8 + 150 * u * u - 80 * u * (1 - u), done: e >= ARC + DROP };
  }

  function frame(now) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // floor
    ctx.fillStyle = "#1a1d28"; ctx.fillRect(0, 196, W, 28);
    ctx.fillStyle = "#2a2f3d"; ctx.fillRect(0, 196, W, 2);

    // hoop: backboard, rim
    ctx.fillStyle = "#cfd3e0"; ctx.fillRect(HOOP.x + 28, 56, 7, 88);
    ctx.strokeStyle = "#e8742a"; ctx.lineWidth = 4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(HOOP.x - 24, HOOP.y); ctx.lineTo(HOOP.x + 28, HOOP.y); ctx.stroke();
    ctx.strokeStyle = "#cfd3e0"; ctx.lineWidth = 1;
    for (var i = 0; i <= 4; i++) {                       // net
      var nx = HOOP.x - 22 + i * 12.5;
      ctx.beginPath(); ctx.moveTo(nx, HOOP.y + 2); ctx.lineTo(HOOP.x - 12 + i * 6, HOOP.y + 34); ctx.stroke();
    }

    // shooter (a simple figure)
    var holding = st.phase === "aim";
    ctx.strokeStyle = ACCENT; ctx.fillStyle = ACCENT; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(START.x - 18, 104, 10, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(START.x - 18, 116); ctx.lineTo(START.x - 18, 160);            // body
    ctx.moveTo(START.x - 18, 160); ctx.lineTo(START.x - 30, 196); ctx.moveTo(START.x - 18, 160); ctx.lineTo(START.x - 6, 196);   // legs
    ctx.moveTo(START.x - 18, 128); ctx.lineTo(holding ? START.x + 2 : START.x + 8, holding ? 140 : 112);  // arm
    ctx.stroke();

    // ball
    if (st.phase === "fly") {
      var bp = ballPos(now);
      ballAt(ctx, bp.x, bp.y, 9);
      if (bp.done) finishShot(now);
    } else if (st.phase === "flash" && st.flight) {
      if (st.flight.made) ballAt(ctx, HOOP.x, 176, 9); else ballAt(ctx, HOOP.x + (st.flight.side < 0 ? -70 : 70) - 6, 196 - 9, 9);
    } else if (holding) {
      ballAt(ctx, START.x + 8, 140 + Math.sin(now / 220) * 2, 9);
    }

    // scoreboard
    ctx.fillStyle = "#9aa1b5"; ctx.font = "700 14px system-ui,sans-serif"; ctx.textAlign = "left";
    ctx.fillText("SHOT " + Math.min(st.shot + (st.phase === "done" ? 0 : 1), SHOTS) + " / " + SHOTS, 16, 26);
    ctx.textAlign = "right"; ctx.fillStyle = ACCENT;
    ctx.fillText("MADE " + st.made, W - 16, 26);

    // flash text
    if (st.phase === "flash") {
      var k = (now - st.flashT0) / FLASH;
      if (k >= 1) { afterFlash(); }
      else {
        ctx.globalAlpha = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;
        ctx.fillStyle = st.flashOk ? GREEN : RED; ctx.font = "800 30px system-ui,sans-serif"; ctx.textAlign = "center";
        ctx.fillText(st.flashText, W / 2, 80 - (reduced ? 0 : k * 12));
        ctx.globalAlpha = 1;
      }
    }
    if (st.phase === "done") {
      ctx.fillStyle = "rgba(15,17,23,.72)"; ctx.fillRect(0, 0, W, 196);
      ctx.fillStyle = "#eef0f6"; ctx.font = "800 40px system-ui,sans-serif"; ctx.textAlign = "center";
      ctx.fillText(st.made + " / " + SHOTS, W / 2, 112);
      ctx.fillStyle = "#9aa1b5"; ctx.font = "600 15px system-ui,sans-serif";
      ctx.fillText(lastName(st.player) + " " + st.season + (st.type === "three" ? " (threes)" : " (field goals)"), W / 2, 142);
    }

    // timing bar
    ctx.fillStyle = "#0b0d13"; ctx.strokeStyle = "#2a2f3d"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.rect(BAR.x, BAR.y, BAR.w, BAR.h); ctx.fill(); ctx.stroke();
    if (st.phase !== "done") {
      var zx = BAR.x + (st.zone.c - st.zone.w / 2) * BAR.w;
      ctx.fillStyle = "rgba(62,207,142,.85)"; ctx.fillRect(zx, BAR.y, st.zone.w * BAR.w, BAR.h);
      var m = st.phase === "aim" ? markerPos(now) : (st.markerFrozen != null ? st.markerFrozen : 0.5);
      var mx = BAR.x + m * BAR.w;
      ctx.fillStyle = "#fff"; ctx.fillRect(mx - 2, BAR.y - 6, 4, BAR.h + 12);
      ctx.beginPath(); ctx.moveTo(mx - 6, BAR.y - 10); ctx.lineTo(mx + 6, BAR.y - 10); ctx.lineTo(mx, BAR.y - 2); ctx.fill();
    }
  }

  // The loop only runs while the game is on screen.
  var running = false, visible = true;
  function loop(now) {
    frame(performance.now());
    if (running) requestAnimationFrame(loop);
  }
  function setRunning(on) {
    if (on && !running) { running = true; requestAnimationFrame(loop); }
    else if (!on) running = false;
  }
  if (window.IntersectionObserver) {
    new IntersectionObserver(function (es) {
      visible = es[es.length - 1].isIntersecting;
      setRunning(visible && !document.hidden);
    }, { threshold: 0.01 }).observe(root);
    document.addEventListener("visibilitychange", function () { setRunning(visible && !document.hidden); });
  } else setRunning(true);

  // ---- go ----
  var first = byId("stephen-curry") || window.PLAYERS[0];
  st.player = first;
  pSel.value = first.id;
  fillSeasons();
  st.season = first.seasons.length > 7 ? first.seasons[6].season : first.seasons[first.seasons.length - 1].season;
  sSel.value = st.season;
  st.type = pctFor(seasonOf(first, st.season), "three") ? "three" : "fg";
  syncType();
  start();
  frame(performance.now());
  root._state = st;      // read-only hook for testing
})();
