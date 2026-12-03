// Stephen Curry. Per-game regular-season stats through the completed 2025-26 season.
// FG% and 3P% are stored as percentages. Source: Basketball-Reference.com.
// Honors: Wikipedia, "List of career achievements by Stephen Curry".
registerPlayer({
  id: "stephen-curry",
  name: "Stephen Curry",
  initials: "SC",
  active: true,   // currently playing: the live stat box looks for this player in today's NBA games
  born: "1988-03-14",
  bref: "https://www.basketball-reference.com/players/c/curryst01.html",
  seasons: [
    { season: "2009-10", team: "Golden State Warriors", gp: 80, pts: 17.5, reb: 4.5, ast: 5.9, fg: 46.2, tp: 43.7, blk: 0.2 },
    { season: "2010-11", team: "Golden State Warriors", gp: 74, pts: 18.6, reb: 3.9, ast: 5.8, fg: 48.0, tp: 44.2, blk: 0.3 },
    { season: "2011-12", team: "Golden State Warriors", gp: 26, pts: 14.7, reb: 3.4, ast: 5.3, fg: 49.0, tp: 45.5, blk: 0.3 },
    { season: "2012-13", team: "Golden State Warriors", gp: 78, pts: 22.9, reb: 4.0, ast: 6.9, fg: 45.1, tp: 45.3, blk: 0.2 },
    { season: "2013-14", team: "Golden State Warriors", gp: 78, pts: 24.0, reb: 4.3, ast: 8.5, fg: 47.1, tp: 42.4, blk: 0.2 },
    { season: "2014-15", team: "Golden State Warriors", gp: 80, pts: 23.8, reb: 4.3, ast: 7.7, fg: 48.7, tp: 44.3, blk: 0.2 },
    { season: "2015-16", team: "Golden State Warriors", gp: 79, pts: 30.1, reb: 5.4, ast: 6.7, fg: 50.4, tp: 45.4, blk: 0.2 },
    { season: "2016-17", team: "Golden State Warriors", gp: 79, pts: 25.3, reb: 4.5, ast: 6.6, fg: 46.8, tp: 41.1, blk: 0.2 },
    { season: "2017-18", team: "Golden State Warriors", gp: 51, pts: 26.4, reb: 5.1, ast: 6.1, fg: 49.5, tp: 42.3, blk: 0.2 },
    { season: "2018-19", team: "Golden State Warriors", gp: 69, pts: 27.3, reb: 5.3, ast: 5.2, fg: 47.2, tp: 43.7, blk: 0.4 },
    { season: "2019-20", team: "Golden State Warriors", gp: 5, pts: 20.8, reb: 5.2, ast: 6.6, fg: 40.2, tp: 24.5, blk: 0.4 },
    { season: "2020-21", team: "Golden State Warriors", gp: 63, pts: 32.0, reb: 5.5, ast: 5.8, fg: 48.2, tp: 42.1, blk: 0.1 },
    { season: "2021-22", team: "Golden State Warriors", gp: 64, pts: 25.5, reb: 5.2, ast: 6.3, fg: 43.7, tp: 38.0, blk: 0.4 },
    { season: "2022-23", team: "Golden State Warriors", gp: 56, pts: 29.4, reb: 6.1, ast: 6.3, fg: 49.3, tp: 42.7, blk: 0.4 },
    { season: "2023-24", team: "Golden State Warriors", gp: 74, pts: 26.4, reb: 4.5, ast: 5.1, fg: 45.0, tp: 40.8, blk: 0.4 },
    { season: "2024-25", team: "Golden State Warriors", gp: 70, pts: 24.5, reb: 4.4, ast: 6.0, fg: 44.8, tp: 39.7, blk: 0.4 },
    { season: "2025-26", team: "Golden State Warriors", gp: 43, pts: 26.6, reb: 3.6, ast: 4.7, fg: 46.8, tp: 39.3, blk: 0.4 }
  ],
    // Playoff per-game stats, one row per season he made the playoffs (source: Land of Basketball).
  playoffs: [
    { season: "2012-13", team: "Golden State Warriors", gp: 12, pts: 23.4, reb: 3.8, ast: 8.1, fg: 43.4, tp: 39.6, blk: 0.2 },
    { season: "2013-14", team: "Golden State Warriors", gp: 7, pts: 23.0, reb: 3.6, ast: 8.4, fg: 44.0, tp: 38.6, blk: 0.1 },
    { season: "2014-15", team: "Golden State Warriors", gp: 21, pts: 28.3, reb: 5.0, ast: 6.4, fg: 45.6, tp: 42.2, blk: 0.1 },
    { season: "2015-16", team: "Golden State Warriors", gp: 18, pts: 25.1, reb: 5.5, ast: 5.2, fg: 43.8, tp: 40.4, blk: 0.3 },
    { season: "2016-17", team: "Golden State Warriors", gp: 17, pts: 28.1, reb: 6.2, ast: 6.7, fg: 48.4, tp: 41.9, blk: 0.2 },
    { season: "2017-18", team: "Golden State Warriors", gp: 15, pts: 25.5, reb: 6.1, ast: 5.4, fg: 45.1, tp: 39.5, blk: 0.7 },
    { season: "2018-19", team: "Golden State Warriors", gp: 22, pts: 28.2, reb: 6.0, ast: 5.7, fg: 44.1, tp: 37.7, blk: 0.2 },
    { season: "2021-22", team: "Golden State Warriors", gp: 22, pts: 27.4, reb: 5.2, ast: 5.9, fg: 45.9, tp: 39.7, blk: 0.4 },
    { season: "2022-23", team: "Golden State Warriors", gp: 13, pts: 30.5, reb: 5.2, ast: 6.1, fg: 46.6, tp: 36.3, blk: 0.5 },
    { season: "2024-25", team: "Golden State Warriors", gp: 8, pts: 22.6, reb: 5.3, ast: 5.1, fg: 47.7, tp: 40.0, blk: 0.8 }
  ],
  accolades: {
    mvp: ["2014-15", "2015-16"],
    champion: ["2014-15", "2016-17", "2017-18", "2021-22"],
    finals_mvp: ["2021-22"],
    wcf_mvp: ["2021-22"],
    scoring: ["2015-16", "2020-21"],
    clutch: ["2023-24"],
    allstar: ["2013-14", "2014-15", "2015-16", "2016-17", "2017-18", "2018-19", "2020-21", "2021-22", "2022-23", "2023-24", "2024-25", "2025-26"],
    asg_mvp: ["2021-22", "2024-25"],
    olympic: ["2023-24"]
  }
});
