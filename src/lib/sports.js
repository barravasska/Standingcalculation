export const SPORTS = {
  futsal: {
    id: "futsal",
    name: "Futsal",
    badge: "Liga Futsal",
    defaultTeams: ["Tim A", "Tim B", "Tim C", "Tim D"],
    defaultMode: "single",
    hasDraw: true,
    winPoint: 3,
    drawPoint: 1,
    scoreUnit: "Gol",
    columns: [
      { key: "played", label: "T" },
      { key: "win", label: "M" },
      { key: "draw", label: "D" },
      { key: "lose", label: "K" },
      { key: "scoreFor", label: "GM" },
      { key: "scoreAgainst", label: "GK" },
      { key: "scoreDiff", label: "GD" },
      { key: "points", label: "Poin" }
    ],
    note:
      "Menang = 3 poin, seri = 1 poin, kalah = 0 poin. Urutan klasemen: poin, GD, gol memasukkan, jumlah menang."
  }
};

export const SPORT_ORDER = ["futsal"];
