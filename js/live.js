// Live stat box. Shows the selected player's in-game line and the full box score while his team is playing.
// Data: ESPN's public (unofficial) NBA JSON feed. If a browser ever blocks it (CORS), point LIVE_API_BASE
// at a small proxy: <script>window.LIVE_API_BASE = "https://your-proxy.example/nba";</script> before this file.
(function () {
  var BASE = window.LIVE_API_BASE || "https://site.api.espn.com/apis/site/v2/sports/basketball/nba";
  var POLL_LIVE = 20000, POLL_IDLE = 60000, SCAN_EVERY = 60000;
  var root = document.getElementById("live");
  if (!root) return;

  var demo = /[?&]liveDemo=1/.test(location.search);
  var cache = {};                 // eventId -> { t, model }
  var found = { left: null, right: null };   // eventId where each side's player was last seen
  var lastScan = { left: 0, right: 0 };
  var boxOpen = { left: false, right: false };
  var timer = null, busy = false;

  function el(tag, attrs, kids) {
    var e = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { if (k === "text") e.textContent = attrs[k]; else e.setAttribute(k, attrs[k]); });
    (kids || []).forEach(function (c) { if (c) e.appendChild(c); });
    return e;
  }
  function norm(s) { return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z ]/g, "").trim(); }
  // active = flagged in the data file, or his latest season in the data is the current one (2025-26 or later)
  function isActive(p) {
    if (!p) return false;
    if (p.active) return true;
    var last = p.seasons && p.seasons[p.seasons.length - 1];
    return !!last && parseInt(last.season.slice(0, 4), 10) >= 2025;
  }
  function sidePlayer(side) {
    var sel = document.querySelector("#" + side + " select");
    if (!sel) return null;
    return (window.PLAYERS || []).filter(function (p) { return p.id === sel.value; })[0] || null;
  }
  function getJSON(url) {
    var ctl = window.AbortController ? new AbortController() : null;
    var to = setTimeout(function () { if (ctl) ctl.abort(); }, 10000);
    return fetch(url, ctl ? { signal: ctl.signal } : {}).then(function (r) {
      clearTimeout(to);
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    });
  }

  // ---------- turn ESPN JSON into one simple model ----------
  function parseGame(ev, sum) {
    var comp = (sum && sum.header && sum.header.competitions && sum.header.competitions[0]) || (ev.competitions && ev.competitions[0]) || {};
    var st = (comp.status || ev.status || {}).type || {};
    var teams = (comp.competitors || []).map(function (c) {
      return { id: String(c.team.id), abbr: c.team.abbreviation, name: c.team.displayName || c.team.name, score: c.score, home: c.homeAway === "home" };
    });
    var tables = ((sum && sum.boxscore && sum.boxscore.players) || []).map(function (tp) {
      var s = (tp.statistics && tp.statistics[0]) || {};
      var labels = s.labels || s.names || [];
      return {
        teamId: String(tp.team.id), abbr: tp.team.abbreviation, labels: labels, totals: s.totals || [],
        rows: (s.athletes || []).map(function (a) {
          return { name: a.athlete.displayName, starter: a.starter, dnp: a.didNotPlay, stats: a.stats || [] };
        })
      };
    });
    return { id: ev.id, state: st.state, detail: st.shortDetail || st.detail || "", teams: teams, tables: tables };
  }
  function findPlayer(model, player) {
    var want = norm(player.name);
    for (var t = 0; t < model.tables.length; t++) {
      for (var r = 0; r < model.tables[t].rows.length; r++) {
        if (norm(model.tables[t].rows[r].name) === want) return { table: model.tables[t], row: model.tables[t].rows[r] };
      }
    }
    return null;
  }
  function loadGame(ev) {
    var state = (ev.status && ev.status.type && ev.status.type.state) || "";
    var c = cache[ev.id];
    if (c && (c.model.state === "post" || Date.now() - c.t < 10000)) return Promise.resolve(c.model);
    return getJSON(BASE + "/summary?event=" + encodeURIComponent(ev.id)).then(function (sum) {
      var model = parseGame(ev, sum);
      cache[ev.id] = { t: Date.now(), model: model };
      return model;
    });
  }

  // ---------- find each side's game ----------
  function resolveSide(side, player, events) {
    if (!isActive(player)) return Promise.resolve({ kind: "retired", player: player });
    var cand = events.filter(function (e) { var s = e.status.type.state; return s === "in" || s === "post"; });
    cand.sort(function (a, b) { return (a.status.type.state === "in" ? 0 : 1) - (b.status.type.state === "in" ? 0 : 1); });
    var known = found[side] && cand.filter(function (e) { return e.id === found[side]; })[0];
    var scan = !known && Date.now() - lastScan[side] > SCAN_EVERY;
    var list = known ? [known] : (scan ? cand : []);
    if (scan) lastScan[side] = Date.now();
    var i = 0;
    function next() {
      if (i >= list.length) {
        if (known) found[side] = null;
        return Promise.resolve({ kind: "none", player: player, anyEvents: events.length > 0 });
      }
      return loadGame(list[i++]).then(function (m) {
        var hit = findPlayer(m, player);
        if (hit) { found[side] = m.id; return { kind: "game", player: player, model: m, hit: hit }; }
        return next();
      });
    }
    return next();
  }

  function sampleResult(player) {
    var mine = (player.seasons[player.seasons.length - 1] || {}).team || "Home";
    function row(n, pts, reb, ast, st) {
      return { name: n, starter: st, stats: ["32", String(pts), String(reb), String(ast), "1", "0", "2", "7-14", "2-5", "2-2", "+6"] };
    }
    var labels = ["MIN", "PTS", "REB", "AST", "STL", "BLK", "TO", "FG", "3PT", "FT", "+/-"];
    var mineRows = [row(player.name, 21, 6, 8, true), row("Sample Player A", 14, 4, 2, true), row("Sample Player B", 9, 7, 1, true), row("Sample Player C", 6, 2, 3, false)];
    var oppRows = [row("Sample Player D", 18, 5, 4, true), row("Sample Player E", 12, 9, 2, true), row("Sample Player F", 8, 3, 6, false)];
    var m = {
      id: "sample", state: "in", detail: "5:42 - 3rd Quarter", sample: true,
      teams: [{ id: "1", abbr: "YOU", name: mine, score: "78", home: true }, { id: "2", abbr: "OPP", name: "Sample Opponent", score: "74", home: false }],
      tables: [
        { teamId: "1", abbr: "YOU", labels: labels, totals: ["240", "78", "30", "20", "6", "3", "9", "28-60", "8-21", "14-18", ""], rows: mineRows },
        { teamId: "2", abbr: "OPP", labels: labels, totals: ["240", "74", "28", "19", "5", "2", "11", "27-61", "9-24", "11-15", ""], rows: oppRows }
      ]
    };
    return { kind: "game", player: player, model: m, hit: { table: m.tables[0], row: mineRows[0] } };
  }

  // ---------- drawing ----------
  var TILES = ["PTS", "REB", "AST", "STL", "BLK", "TO"];
  var SMALL = ["MIN", "FG", "3PT", "FT", "+/-"];
  function val(labels, row, label) { var i = labels.indexOf(label); return i < 0 || row.stats[i] == null || row.stats[i] === "" ? "–" : row.stats[i]; }

  function boxTable(t, highlightName) {
    var cols = ["MIN", "PTS", "REB", "AST", "STL", "BLK", "TO", "FG", "3PT", "FT", "+/-"].filter(function (c) { return t.labels.indexOf(c) >= 0; });
    var head = el("tr", {}, [el("th", { text: t.abbr })].concat(cols.map(function (c) { return el("th", { text: c }); })));
    var body = t.rows.map(function (r) {
      var tr = el("tr", { "class": norm(r.name) === norm(highlightName) ? "me" : "" });
      tr.appendChild(el("td", { "class": "nm", text: r.name + (r.starter ? "" : "") }));
      if (r.dnp) { var td = el("td", { text: "DNP" }); td.colSpan = cols.length; tr.appendChild(td); }
      else cols.forEach(function (c) { tr.appendChild(el("td", { text: val(t.labels, r, c) })); });
      return tr;
    });
    if (t.totals && t.totals.length) {
      var tr = el("tr", { "class": "tot" }, [el("td", { "class": "nm", text: "Team" })]);
      cols.forEach(function (c) { var i = t.labels.indexOf(c); tr.appendChild(el("td", { text: t.totals[i] == null || t.totals[i] === "" ? "" : t.totals[i] })); });
      body.push(tr);
    }
    return el("div", { "class": "lv-scroll" }, [el("table", {}, [el("thead", {}, [head]), el("tbody", {}, body)])]);
  }

  function renderSide(side, res) {
    var box = document.getElementById("live" + (side === "left" ? "Left" : "Right"));
    var host = document.getElementById(side);
    var color = (host && host.style.getPropertyValue("--c")) || "#888";
    box.style.setProperty("--c", color);
    box.innerHTML = "";
    var p = res.player;
    var chip, body = [];
    if (!p) { box.appendChild(el("p", { "class": "lv-msg", text: "Pick a player." })); return; }
    if (res.kind === "retired") {
      chip = el("span", { "class": "lv-chip", text: "Not an active player" });
      body.push(el("p", { "class": "lv-msg", text: p.name + " isn’t playing anymore, so there’s no live game. Pick an active player (like LeBron or Curry) to see live stats." }));
    } else if (res.kind === "error") {
      chip = el("span", { "class": "lv-chip", text: "Unavailable" });
      body.push(el("p", { "class": "lv-msg", text: "Couldn’t reach the live data service. It will retry automatically." }));
    } else if (res.kind === "none") {
      chip = el("span", { "class": "lv-chip", text: "Not playing" });
      body.push(el("p", { "class": "lv-msg", text: res.anyEvents ? p.name + " isn’t in a game right now. His live line and box score appear here during games." : "No NBA games are on right now. His live line and box score appear here during games." }));
    } else {
      var m = res.model, live = m.state === "in";
      chip = el("span", { "class": "lv-chip " + (live ? "live" : "final"), text: live ? "● LIVE · " + m.detail : (m.sample ? "SAMPLE" : "FINAL") });
      var teams = m.teams.slice().sort(function (a, b) { return (a.id === res.hit.table.teamId ? 0 : 1) - (b.id === res.hit.table.teamId ? 0 : 1); });
      body.push(el("div", { "class": "lv-score" }, teams.map(function (t, i) {
        return el("div", { "class": "lv-team" + (i === 0 ? " mine" : "") }, [el("small", { text: t.abbr }), el("b", { text: t.score == null ? "–" : String(t.score) })]);
      })));
      var L = res.hit.table.labels, R = res.hit.row;
      if (R.dnp) body.push(el("p", { "class": "lv-msg", text: p.name + " did not play in this game." }));
      else {
        body.push(el("div", { "class": "lv-tiles" }, TILES.map(function (k) { return el("div", { "class": "lv-tile" }, [el("b", { text: val(L, R, k) }), el("small", { text: k })]); })));
        body.push(el("div", { "class": "lv-small" }, SMALL.filter(function (k) { return L.indexOf(k) >= 0; }).map(function (k) { return el("span", {}, [el("small", { text: k }), document.createTextNode(" " + val(L, R, k))]); })));
      }
      var det = el("details", { "class": "lv-box" }, [el("summary", { text: "Full box score" })]);
      if (boxOpen[side]) det.setAttribute("open", "");
      det.addEventListener("toggle", function () { boxOpen[side] = det.open; });
      [res.hit.table].concat(m.tables.filter(function (t) { return t !== res.hit.table; })).forEach(function (t) { det.appendChild(boxTable(t, p.name)); });
      body.push(det);
      if (m.sample) body.push(el("p", { "class": "lv-note warn", text: "Sample data for previewing the layout. These are not real game numbers." }));
    }
    box.appendChild(el("div", { "class": "lv-head" }, [el("span", { "class": "lv-name", text: p.name }), chip]));
    body.forEach(function (b) { box.appendChild(b); });
  }

  // ---------- refresh loop ----------
  function refresh() {
    if (busy) return Promise.resolve();
    busy = true;
    var players = { left: sidePlayer("left"), right: sidePlayer("right") };
    var anyActive = [players.left, players.right].some(function (p) { return isActive(p); });
    var stamp = document.getElementById("liveStamp");
    var work;
    if (demo) {
      work = Promise.resolve(["left", "right"].map(function (s) { return isActive(players[s]) ? sampleResult(players[s]) : { kind: "retired", player: players[s] }; }));
    } else if (!anyActive) {
      work = Promise.resolve(["left", "right"].map(function (s) { return { kind: "retired", player: players[s] }; }));
    } else {
      work = getJSON(BASE + "/scoreboard").then(function (sb) {
        var events = sb.events || [];
        return Promise.all(["left", "right"].map(function (s) { return resolveSide(s, players[s], events); }));
      }).catch(function () { return ["left", "right"].map(function (s) { return isActive(players[s]) ? { kind: "error", player: players[s] } : { kind: "retired", player: players[s] }; }); });
    }
    return work.then(function (results) {
      renderSide("left", results[0]); renderSide("right", results[1]);
      var anyLive = results.some(function (r) { return r.kind === "game" && r.model.state === "in"; });
      if (stamp) stamp.textContent = demo ? "Showing sample data" : (anyActive ? "Updated " + new Date().toLocaleTimeString() + " · refreshes automatically · Source: ESPN" : "");
      busy = false;
      schedule(anyLive ? POLL_LIVE : POLL_IDLE);
    }).catch(function () { busy = false; schedule(POLL_IDLE); });
  }
  function schedule(ms) { clearTimeout(timer); timer = setTimeout(function () { if (!document.hidden) refresh(); else schedule(ms); }, ms); }

  // ---------- page wiring ----------
  root.innerHTML = "";
  var btn = el("button", { type: "button", id: "liveDemo", "class": "lv-demo", text: demo ? "Show real data" : "Preview with sample game" });
  btn.onclick = function () { demo = !demo; btn.textContent = demo ? "Show real data" : "Preview with sample game"; found = { left: null, right: null }; lastScan = { left: 0, right: 0 }; refresh(); };
  root.appendChild(el("div", { "class": "lv-top" }, [el("h2", { text: "Live stat box" }), el("span", { "class": "lv-stamp", id: "liveStamp" }), btn]));
  root.appendChild(el("div", { "class": "lv-grid" }, [el("div", { "class": "lv-card", id: "liveLeft" }), el("div", { "class": "lv-card", id: "liveRight" })]));

  // re-check when a dropdown changes (capture phase: the page redraws the sides during its own handler)
  document.addEventListener("change", function (e) {
    if (e.target && e.target.tagName === "SELECT" && e.target.closest && e.target.closest("#left, #right")) {
      found = { left: null, right: null }; lastScan = { left: 0, right: 0 };
      setTimeout(refresh, 60);
    }
  }, true);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) refresh(); });
  setTimeout(refresh, 80);
})();
