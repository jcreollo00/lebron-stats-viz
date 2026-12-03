// Giannis Antetokounmpo. Per-game regular-season stats through the completed 2025-26 season. FG% and 3P% are percentages.
// Stats and honors: Basketball-Reference.com and Wikipedia. Playoff stats have not been added yet.
registerPlayer({
  id: "giannis-antetokounmpo",
  name: "Giannis Antetokounmpo",
  initials: "GA",
  active: true,   // currently playing: the live stat box looks for this player in today's NBA games
  born: "1994-12-06",
  bref: "https://www.basketball-reference.com/players/a/antetgi01.html",
  seasons: [
    { season: "2013-14", team: "Milwaukee Bucks", gp: 77, pts: 6.8, reb: 4.4, ast: 1.9, fg: 41.4, tp: 34.7, blk: 0.8 },
    { season: "2014-15", team: "Milwaukee Bucks", gp: 81, pts: 12.7, reb: 6.7, ast: 2.6, fg: 49.1, tp: 15.9, blk: 1.0 },
    { season: "2015-16", team: "Milwaukee Bucks", gp: 80, pts: 16.9, reb: 7.7, ast: 4.3, fg: 50.6, tp: 25.7, blk: 1.4 },
    { season: "2016-17", team: "Milwaukee Bucks", gp: 80, pts: 22.9, reb: 8.8, ast: 5.4, fg: 52.1, tp: 27.2, blk: 1.9 },
    { season: "2017-18", team: "Milwaukee Bucks", gp: 75, pts: 26.9, reb: 10.0, ast: 4.8, fg: 52.9, tp: 30.7, blk: 1.4 },
    { season: "2018-19", team: "Milwaukee Bucks", gp: 72, pts: 27.7, reb: 12.5, ast: 5.9, fg: 57.8, tp: 25.6, blk: 1.5 },
    { season: "2019-20", team: "Milwaukee Bucks", gp: 63, pts: 29.5, reb: 13.6, ast: 5.6, fg: 55.3, tp: 30.4, blk: 1.0 },
    { season: "2020-21", team: "Milwaukee Bucks", gp: 61, pts: 28.1, reb: 11.0, ast: 5.9, fg: 56.9, tp: 30.3, blk: 1.2 },
    { season: "2021-22", team: "Milwaukee Bucks", gp: 67, pts: 29.9, reb: 11.6, ast: 5.8, fg: 55.3, tp: 29.3, blk: 1.4 },
    { season: "2022-23", team: "Milwaukee Bucks", gp: 63, pts: 31.1, reb: 11.8, ast: 5.7, fg: 55.3, tp: 27.5, blk: 0.8 },
    { season: "2023-24", team: "Milwaukee Bucks", gp: 73, pts: 30.4, reb: 11.5, ast: 6.5, fg: 61.1, tp: 27.4, blk: 1.1 },
    { season: "2024-25", team: "Milwaukee Bucks", gp: 67, pts: 30.4, reb: 11.9, ast: 6.5, fg: 60.1, tp: 22.2, blk: 1.2 },
    { season: "2025-26", team: "Milwaukee Bucks", gp: 36, pts: 27.6, reb: 9.8, ast: 5.4, fg: 62.4, tp: 33.3, blk: 0.7 }
  ],
  accolades: {
    mvp: ["2018-19", "2019-20"],
    dpoy: ["2019-20"],
    champion: ["2020-21"],
    finals_mvp: ["2020-21"],
    asg_mvp: ["2020-21"],
    cup_mvp: ["2024-25"],
    allstar: ["2016-17", "2017-18", "2018-19", "2019-20", "2020-21", "2021-22", "2022-23", "2023-24", "2024-25", "2025-26"]
  }
});
