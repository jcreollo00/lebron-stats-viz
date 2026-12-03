// Kevin Durant. Per-game regular-season stats through the completed 2025-26 season. FG% and 3P% are percentages.
// Stats and honors: Basketball-Reference.com and Wikipedia. Playoff stats have not been added yet.
// 2022-23: traded from Brooklyn to Phoenix mid-season. This file uses the combined (2TM) line and lists Phoenix, where he finished the year.
// He missed 2019-20 (Achilles injury), so that season has no row.
registerPlayer({
  id: "kevin-durant",
  name: "Kevin Durant",
  initials: "KD",
  active: true,   // currently playing: the live stat box looks for this player in today's NBA games
  born: "1988-09-29",
  bref: "https://www.basketball-reference.com/players/d/duranke01.html",
  seasons: [
    { season: "2007-08", team: "Seattle SuperSonics", gp: 80, pts: 20.3, reb: 4.4, ast: 2.4, fg: 43.0, tp: 28.8, blk: 0.9 },
    { season: "2008-09", team: "Oklahoma City Thunder", gp: 74, pts: 25.3, reb: 6.5, ast: 2.8, fg: 47.6, tp: 42.2, blk: 0.7 },
    { season: "2009-10", team: "Oklahoma City Thunder", gp: 82, pts: 30.1, reb: 7.6, ast: 2.8, fg: 47.6, tp: 36.5, blk: 1.0 },
    { season: "2010-11", team: "Oklahoma City Thunder", gp: 78, pts: 27.7, reb: 6.8, ast: 2.7, fg: 46.2, tp: 35.0, blk: 1.0 },
    { season: "2011-12", team: "Oklahoma City Thunder", gp: 66, pts: 28.0, reb: 8.0, ast: 3.5, fg: 49.6, tp: 38.7, blk: 1.2 },
    { season: "2012-13", team: "Oklahoma City Thunder", gp: 81, pts: 28.1, reb: 7.9, ast: 4.6, fg: 51.0, tp: 41.6, blk: 1.3 },
    { season: "2013-14", team: "Oklahoma City Thunder", gp: 81, pts: 32.0, reb: 7.4, ast: 5.5, fg: 50.3, tp: 39.1, blk: 0.7 },
    { season: "2014-15", team: "Oklahoma City Thunder", gp: 27, pts: 25.4, reb: 6.6, ast: 4.1, fg: 51.0, tp: 40.3, blk: 0.9 },
    { season: "2015-16", team: "Oklahoma City Thunder", gp: 72, pts: 28.2, reb: 8.2, ast: 5.0, fg: 50.5, tp: 38.7, blk: 1.2 },
    { season: "2016-17", team: "Golden State Warriors", gp: 62, pts: 25.1, reb: 8.3, ast: 4.8, fg: 53.7, tp: 37.5, blk: 1.6 },
    { season: "2017-18", team: "Golden State Warriors", gp: 68, pts: 26.4, reb: 6.8, ast: 5.4, fg: 51.6, tp: 41.9, blk: 1.8 },
    { season: "2018-19", team: "Golden State Warriors", gp: 78, pts: 26.0, reb: 6.4, ast: 5.9, fg: 52.1, tp: 35.3, blk: 1.1 },
    { season: "2020-21", team: "Brooklyn Nets", gp: 35, pts: 26.9, reb: 7.1, ast: 5.6, fg: 53.7, tp: 45.0, blk: 1.3 },
    { season: "2021-22", team: "Brooklyn Nets", gp: 55, pts: 29.9, reb: 7.4, ast: 6.4, fg: 51.8, tp: 38.3, blk: 0.9 },
    { season: "2022-23", team: "Phoenix Suns", gp: 47, pts: 29.1, reb: 6.7, ast: 5.0, fg: 56.0, tp: 40.4, blk: 1.4 },
    { season: "2023-24", team: "Phoenix Suns", gp: 75, pts: 27.1, reb: 6.6, ast: 5.0, fg: 52.3, tp: 41.3, blk: 1.2 },
    { season: "2024-25", team: "Phoenix Suns", gp: 62, pts: 26.6, reb: 6.0, ast: 4.2, fg: 52.7, tp: 43.0, blk: 1.2 },
    { season: "2025-26", team: "Houston Rockets", gp: 78, pts: 26.0, reb: 5.5, ast: 4.8, fg: 52.0, tp: 41.3, blk: 0.9 }
  ],
  accolades: {
    roy: ["2007-08"],
    mvp: ["2013-14"],
    champion: ["2016-17", "2017-18"],
    finals_mvp: ["2016-17", "2017-18"],
    scoring: ["2009-10", "2010-11", "2011-12", "2013-14"],
    allstar: ["2009-10", "2010-11", "2011-12", "2012-13", "2013-14", "2014-15", "2015-16", "2016-17", "2017-18", "2018-19", "2020-21", "2021-22", "2022-23", "2023-24", "2024-25", "2025-26"],
    asg_mvp: ["2011-12", "2018-19"],
    olympic: ["2011-12", "2015-16", "2020-21", "2023-24"]
  }
});
