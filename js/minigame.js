// Higher or Lower: a minigame at the bottom of the page, built from your own player data.
// One player-season is shown with a stat; a second one is hidden. Is the hidden season's stat HIGHER or LOWER?
// Every right guess adds to your streak and the hidden card slides in as the next one to beat.
// Your best streak is remembered in this browser.
//
// Self-contained: it reads window.PLAYERS (every player you register is included automatically) and adds its own
// section just above the footer. Load it last, after the data files and app.js. No changes to other files.
(function () {
  if (!window.PLAYERS || window.PLAYERS.length < 1) return;
  var reduced = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  // Which stats can come up, and how to show them
  var STATS = [
    { key: "pts", label: "points per game", short: "PTS", fmt: function (v) { return v.toFixed(1); } },
    { key: "reb", label: "rebounds per game", short: "REB", fmt: function (v) { return v.toFixed(1); } },
    { key: "ast", label: "assists per game", short: "AST", fmt: function (v) { return v.toFixed(1); } },
    { key: "blk", label: "blocks per game", short: "BLK", fmt: function (v) { return v.toFixed(1); } },
    { key: "fg",  label: "field goal percentage", short: "FG%", fmt: function (v) { return v.toFixed(1) + "%"; } }
  ];
  var MIN_GAMES = 40;       // skip injury-shortened seasons, which are too noisy to be a fair question
  var NEXT_DELAY = 1500;    // ms the answer stays on screen before the next round

  // ---- every player-season we can ask about ----
  var pool = [];
  window.PLAYERS.forEach(function (p) {
    (p.seasons || []).forEach(function (s) {
      if (s.gp != null && s.gp < MIN_GAMES) return;
      pool.push({ p: p, s: s });
    });
  });
  if (pool.length < 2) return;

  function has(item, key) { return typeof item.s[key] === "number" && !isNaN(item.s[key]) && (key !== "blk" || item.s[key] > 0); }
  function rand(n) { return Math.floor(Math.random() * n); }
  function lastName(p) { return p.name.split(" ").slice(-1)[0]; }

  // ---- state ----
  var a = null, b = null, stat = null;
  var streak = 0, best = 0, locked = false, over = false, timer = null, raf = 0;
  try { best = parseInt(localStorage.getItem("hol-best"), 10) || 0; } catch (e) {}

  function pickPair(prevB) {
    for (var tries = 0; tries < 200; tries++) {
      var st = STATS[rand(STATS.length)];
      var first = prevB && has(prevB, st.key) ? prevB : pool[rand(pool.length)];
      var second = pool[rand(pool.length)];
      if (first === second || !has(first, st.key) || !has(second, st.key)) continue;
      if (first.p === second.p && first.s.season === second.s.season) continue;
      if (first.s[st.key] === second.s[st.key]) continue;        // a tie has no right answer
      return { a: first, b: second, stat: st };
    }
    return null;
  }

  // ---- the section ----
  var css = document.createElement("style");
  css.textContent =
    "#minigame{max-width:1100px;margin:16px auto;border:1px solid var(--line,#2a2f3d);border-radius:14px;background:var(--panel,#171a23);padding:20px 22px;box-sizing:border-box;text-align:center;position:relative;z-index:9999}" +
    "#minigame h2{margin:0;font-size:1.05rem;letter-spacing:.08em;text-transform:uppercase;color:var(--muted,#9aa1b5);border:0;padding:0;align-self:auto}" +
    "#minigame .mg-sub{margin:6px 0 0;color:var(--muted,#9aa1b5);font-size:.9rem}" +
    "#minigame .mg-score{display:flex;justify-content:center;gap:28px;margin:14px 0 4px;font-variant-numeric:tabular-nums}" +
    "#minigame .mg-score b{display:block;font-size:1.6rem;color:var(--accent,#f2b134)}" +
    "#minigame .mg-score span{font-size:.75rem;letter-spacing:.08em;text-transform:uppercase;color:var(--muted,#9aa1b5)}" +
    "#minigame .mg-q{margin:10px 0 14px;font-size:1rem;color:var(--text,#eef0f6);min-height:1.5em}" +
    "#minigame .mg-q b{color:var(--accent,#f2b134)}" +
    "#minigame .mg-cards{display:grid;grid-template-columns:1fr auto 1fr;gap:14px;align-items:stretch;max-width:760px;margin:0 auto}" +
    "#minigame .mg-card{background:#0f1117;border:2px solid var(--line,#2a2f3d);border-radius:12px;padding:16px 12px;display:flex;flex-direction:column;justify-content:center;gap:4px;transition:border-color .25s,box-shadow .25s}" +
    "#minigame .mg-card.good{border-color:#3ecf8e;box-shadow:0 0 0 3px rgba(62,207,142,.25)}" +
    "#minigame .mg-card.bad{border-color:#ef5350;box-shadow:0 0 0 3px rgba(239,83,80,.25)}" +
    "#minigame .mg-name{font-weight:700;font-size:1.05rem}" +
    "#minigame .mg-meta{color:var(--muted,#9aa1b5);font-size:.82rem}" +
    "#minigame .mg-val{font-size:2.4rem;font-weight:800;font-variant-numeric:tabular-nums;color:var(--text,#eef0f6);margin-top:6px}" +
    "#minigame .mg-val small{display:block;font-size:.72rem;font-weight:700;letter-spacing:.08em;color:var(--muted,#9aa1b5)}" +
    "#minigame .mg-vs{align-self:center;color:var(--muted,#9aa1b5);font-weight:700}" +
    "#minigame .mg-btns{display:flex;justify-content:center;gap:12px;margin:16px 0 4px;flex-wrap:wrap}" +
    "#minigame button{border:0;border-radius:999px;padding:10px 26px;font:700 1rem system-ui,sans-serif;cursor:pointer;background:var(--accent,#f2b134);color:#0f1117}" +
    "#minigame button:hover:not(:disabled){filter:brightness(1.1)}" +
    "#minigame button:disabled{opacity:.45;cursor:default}" +
    "#minigame button:focus-visible{outline:2px solid var(--text,#eef0f6);outline-offset:3px}" +
    "#minigame .mg-msg{min-height:1.5em;margin-top:8px;font-weight:700}" +
    "@media(max-width:700px){#minigame .mg-cards{grid-template-columns:1fr}#minigame .mg-vs{display:none}#minigame .mg-val{font-size:2rem}}";
  document.head.appendChild(css);

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  var root = el("section"); root.id = "minigame";
  root.setAttribute("aria-label", "Higher or Lower minigame");
  var title = el("h2", null, "🏀 Higher or Lower");
  var sub = el("p", "mg-sub", "Is the hidden season's stat higher or lower? Keep your streak alive.");
  var score = el("div", "mg-score");
  var streakB = el("b", null, "0"), bestB = el("b", null, String(best));
  var s1 = el("div"); s1.appendChild(streakB); s1.appendChild(el("span", null, "Streak"));
  var s2 = el("div"); s2.appendChild(bestB); s2.appendChild(el("span", null, "Best"));
  score.appendChild(s1); score.appendChild(s2);
  var q = el("p", "mg-q"); q.setAttribute("aria-live", "polite");

  var cards = el("div", "mg-cards");
  function makeCard() {
    var c = el("div", "mg-card"), n = el("div", "mg-name"), m = el("div", "mg-meta"), v = el("div", "mg-val");
    c.appendChild(n); c.appendChild(m); c.appendChild(v);
    return { c: c, n: n, m: m, v: v };
  }
  var cardA = makeCard(), cardB = makeCard();
  cards.appendChild(cardA.c); cards.appendChild(el("div", "mg-vs", "VS")); cards.appendChild(cardB.c);

  var btns = el("div", "mg-btns");
  var upBtn = el("button", null, "▲ Higher"), downBtn = el("button", null, "▼ Lower"), againBtn = el("button", null, "↻ Play again");
  upBtn.type = downBtn.type = againBtn.type = "button";
  againBtn.style.display = "none";
  btns.appendChild(upBtn); btns.appendChild(downBtn); btns.appendChild(againBtn);
  var msg = el("div", "mg-msg"); msg.setAttribute("aria-live", "polite");

  [title, sub, score, q, cards, btns, msg].forEach(function (n) { root.appendChild(n); });

  var footer = document.querySelector("footer");
  if (footer && footer.parentNode) footer.parentNode.insertBefore(root, footer); else document.body.appendChild(root);

  // ---- drawing ----
  function fill(card, item, st, hidden) {
    card.n.textContent = item.p.name;
    card.m.textContent = item.s.season + " · " + (item.s.team || "");
    card.v.textContent = "";
    var big = document.createTextNode(hidden ? "?" : st.fmt(item.s[st.key]));
    card.v.appendChild(big);
    card.v.appendChild(el("small", null, st.short));
    card.big = big;
    card.c.classList.remove("good", "bad");
  }

  function setQuestion() {
    q.textContent = "";
    q.appendChild(document.createTextNode("Is " + lastName(b.p) + "’s " + b.s.season + " "));
    q.appendChild(el("b", null, stat.label));
    q.appendChild(document.createTextNode(" higher or lower than " + lastName(a.p) + "’s " + a.s.season + "?"));
  }

  function scoreboard() {
    streakB.textContent = String(streak);
    bestB.textContent = String(best);
  }

  function round(prevB) {
    var pr = pickPair(prevB);
    if (!pr) { q.textContent = "Not enough data for a game yet."; upBtn.disabled = downBtn.disabled = true; return; }
    a = pr.a; b = pr.b; stat = pr.stat;
    fill(cardA, a, stat, false);
    fill(cardB, b, stat, true);
    setQuestion();
    msg.textContent = "";
    locked = false;
    upBtn.disabled = downBtn.disabled = false;
  }

  function newGame() {
    streak = 0; over = false;
    againBtn.style.display = "none"; upBtn.style.display = downBtn.style.display = "";
    scoreboard();
    round(null);
    upBtn.focus({ preventScroll: true });
  }

  // ---- a guess ----
  function reveal(done) {
    var target = b.s[stat.key];
    if (reduced) { cardB.big.nodeValue = stat.fmt(target); done(); return; }
    var start = null, DUR = 700;
    function step(t) {
      if (start === null) start = t;
      var k = Math.min(1, (t - start) / DUR), e = 1 - Math.pow(1 - k, 3);
      cardB.big.nodeValue = stat.fmt(target * e);
      if (k < 1) raf = requestAnimationFrame(step); else { cardB.big.nodeValue = stat.fmt(target); done(); }
    }
    raf = requestAnimationFrame(step);
  }

  function guess(dir) {
    if (locked || over) return;
    locked = true;
    upBtn.disabled = downBtn.disabled = true;
    var av = a.s[stat.key], bv = b.s[stat.key];
    var right = dir === "higher" ? bv > av : bv < av;
    reveal(function () {
      cardB.c.classList.add(right ? "good" : "bad");
      if (right) {
        streak++;
        if (streak > best) { best = streak; try { localStorage.setItem("hol-best", String(best)); } catch (e) {} }
        scoreboard();
        msg.style.color = "#3ecf8e";
        msg.textContent = (streak >= 3 ? "🔥 " : "🏀 ") + "Swish! " + streak + " in a row.";
        if (!reduced && cardB.c.animate) cardB.c.animate([{ transform: "scale(1)" }, { transform: "scale(1.06)", offset: 0.4 }, { transform: "scale(1)" }], { duration: 380, easing: "ease-out" });
        timer = setTimeout(function () {
          var next = b;                       // the revealed card becomes the one to beat
          round(next);
          if (!reduced && cardA.c.animate) cardA.c.animate([{ transform: "translateX(28px)", opacity: 0.2 }, { transform: "none", opacity: 1 }], { duration: 380, easing: "ease-out" });
          if (!reduced && cardB.c.animate) cardB.c.animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 380, easing: "ease-out" });
        }, NEXT_DELAY);
      } else {
        over = true;
        msg.style.color = "#ef5350";
        msg.textContent = "Missed it. It was " + stat.fmt(bv) + " vs. " + stat.fmt(av) + ". Final streak: " + streak + (streak && streak === best ? " (new best!)" : "") + ".";
        if (!reduced && cardB.c.animate) cardB.c.animate([{ transform: "translateX(0)" }, { transform: "translateX(-7px)" }, { transform: "translateX(7px)" }, { transform: "translateX(-4px)" }, { transform: "translateX(0)" }], { duration: 360 });
        upBtn.style.display = downBtn.style.display = "none";
        againBtn.style.display = "";
        againBtn.focus({ preventScroll: true });
      }
    });
  }

  upBtn.onclick = function () { guess("higher"); };
  downBtn.onclick = function () { guess("lower"); };
  againBtn.onclick = function () { if (timer) clearTimeout(timer); newGame(); };

  scoreboard();
  round(null);
})();
