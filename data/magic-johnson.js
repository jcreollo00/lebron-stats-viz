// Magic Johnson. Per-game regular-season stats. FG% and 3P% are percentages.
// Stats and honors: Basketball-Reference.com and Wikipedia. Playoff stats have not been added yet.
// He did not play 1991-92 to 1994-95. He was voted an All-Star in 1991-92 anyway and won that game's MVP.
registerPlayer({
  id: "magic-johnson",
  name: "Magic Johnson",
  initials: "MJ",
  born: "1959-08-14",
  bref: "https://www.basketball-reference.com/players/j/johnsma02.html",
  seasons: [
    { season: "1979-80", team: "Los Angeles Lakers", gp: 77, pts: 18.0, reb: 7.7, ast: 7.3, fg: 53.0, tp: 22.6, blk: 0.5 },
    { season: "1980-81", team: "Los Angeles Lakers", gp: 37, pts: 21.6, reb: 8.6, ast: 8.6, fg: 53.2, tp: 17.6, blk: 0.7 },
    { season: "1981-82", team: "Los Angeles Lakers", gp: 78, pts: 18.6, reb: 9.6, ast: 9.5, fg: 53.7, tp: 20.7, blk: 0.4 },
    { season: "1982-83", team: "Los Angeles Lakers", gp: 79, pts: 16.8, reb: 8.6, ast: 10.5, fg: 54.8, tp: 0.0, blk: 0.6 },
    { season: "1983-84", team: "Los Angeles Lakers", gp: 67, pts: 17.6, reb: 7.3, ast: 13.1, fg: 56.5, tp: 20.7, blk: 0.7 },
    { season: "1984-85", team: "Los Angeles Lakers", gp: 77, pts: 18.3, reb: 6.2, ast: 12.6, fg: 56.1, tp: 18.9, blk: 0.3 },
    { season: "1985-86", team: "Los Angeles Lakers", gp: 72, pts: 18.8, reb: 5.9, ast: 12.6, fg: 52.6, tp: 23.3, blk: 0.2 },
    { season: "1986-87", team: "Los Angeles Lakers", gp: 80, pts: 23.9, reb: 6.3, ast: 12.2, fg: 52.2, tp: 20.5, blk: 0.5 },
    { season: "1987-88", team: "Los Angeles Lakers", gp: 72, pts: 19.6, reb: 6.2, ast: 11.9, fg: 49.2, tp: 19.6, blk: 0.2 },
    { season: "1988-89", team: "Los Angeles Lakers", gp: 77, pts: 22.5, reb: 7.9, ast: 12.8, fg: 50.9, tp: 31.4, blk: 0.3 },
    { season: "1989-90", team: "Los Angeles Lakers", gp: 79, pts: 22.3, reb: 6.6, ast: 11.5, fg: 48.0, tp: 38.4, blk: 0.4 },
    { season: "1990-91", team: "Los Angeles Lakers", gp: 79, pts: 19.4, reb: 7.0, ast: 12.5, fg: 47.7, tp: 32.0, blk: 0.2 },
    { season: "1995-96", team: "Los Angeles Lakers", gp: 32, pts: 14.6, reb: 5.7, ast: 6.9, fg: 46.6, tp: 37.9, blk: 0.4 }
  ],
  accolades: {
    mvp: ["1986-87", "1988-89", "1989-90"],
    champion: ["1979-80", "1981-82", "1984-85", "1986-87", "1987-88"],
    finals_mvp: ["1979-80", "1981-82", "1986-87"],
    assists: ["1982-83", "1983-84", "1985-86", "1986-87"],
    steals: ["1980-81", "1981-82"],
    asg_mvp: ["1989-90", "1991-92"],
    allstar: ["1979-80", "1981-82", "1982-83", "1983-84", "1984-85", "1985-86", "1986-87", "1987-88", "1988-89", "1989-90", "1990-91", "1991-92"],
    olympic: ["1991-92"]
  }
});
