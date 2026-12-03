// Larry Bird. Per-game regular-season stats. FG% and 3P% are percentages.
// Stats and honors: Basketball-Reference.com and Wikipedia. Playoff stats have not been added yet.
registerPlayer({
  id: "larry-bird",
  name: "Larry Bird",
  initials: "LB",
  born: "1956-12-07",
  bref: "https://www.basketball-reference.com/players/b/birdla01.html",
  seasons: [
    { season: "1979-80", team: "Boston Celtics", gp: 82, pts: 21.3, reb: 10.4, ast: 4.5, fg: 47.4, tp: 40.6, blk: 0.6 },
    { season: "1980-81", team: "Boston Celtics", gp: 82, pts: 21.2, reb: 10.9, ast: 5.5, fg: 47.8, tp: 27.0, blk: 0.8 },
    { season: "1981-82", team: "Boston Celtics", gp: 77, pts: 22.9, reb: 10.9, ast: 5.8, fg: 50.3, tp: 21.2, blk: 0.9 },
    { season: "1982-83", team: "Boston Celtics", gp: 79, pts: 23.6, reb: 11.0, ast: 5.8, fg: 50.4, tp: 28.6, blk: 0.9 },
    { season: "1983-84", team: "Boston Celtics", gp: 79, pts: 24.2, reb: 10.1, ast: 6.6, fg: 49.2, tp: 24.7, blk: 0.9 },
    { season: "1984-85", team: "Boston Celtics", gp: 80, pts: 28.7, reb: 10.5, ast: 6.6, fg: 52.2, tp: 42.7, blk: 1.2 },
    { season: "1985-86", team: "Boston Celtics", gp: 82, pts: 25.8, reb: 9.8, ast: 6.8, fg: 49.6, tp: 42.3, blk: 0.6 },
    { season: "1986-87", team: "Boston Celtics", gp: 74, pts: 28.1, reb: 9.2, ast: 7.6, fg: 52.5, tp: 40.0, blk: 0.9 },
    { season: "1987-88", team: "Boston Celtics", gp: 76, pts: 29.9, reb: 9.3, ast: 6.1, fg: 52.7, tp: 41.4, blk: 0.8 },
    { season: "1988-89", team: "Boston Celtics", gp: 6, pts: 19.3, reb: 6.2, ast: 4.8, fg: 47.1, tp: null, blk: 0.8 },
    { season: "1989-90", team: "Boston Celtics", gp: 75, pts: 24.3, reb: 9.5, ast: 7.5, fg: 47.3, tp: 33.3, blk: 0.8 },
    { season: "1990-91", team: "Boston Celtics", gp: 60, pts: 19.4, reb: 8.5, ast: 7.2, fg: 45.4, tp: 38.9, blk: 1.0 },
    { season: "1991-92", team: "Boston Celtics", gp: 45, pts: 20.2, reb: 9.6, ast: 6.8, fg: 46.6, tp: 40.6, blk: 0.7 }
  ],
  accolades: {
    roy: ["1979-80"],
    mvp: ["1983-84", "1984-85", "1985-86"],
    champion: ["1980-81", "1983-84", "1985-86"],
    finals_mvp: ["1983-84", "1985-86"],
    asg_mvp: ["1981-82"],
    allstar: ["1979-80", "1980-81", "1981-82", "1982-83", "1983-84", "1984-85", "1985-86", "1986-87", "1987-88", "1989-90", "1990-91", "1991-92"],
    olympic: ["1991-92"]
  }
});
