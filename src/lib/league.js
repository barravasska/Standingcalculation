import { SPORTS, SPORT_ORDER } from "./sports.js";

export const STORAGE_KEY = "sport_league_astro_v1";

export function createInitialState() {
  const state = {};

  SPORT_ORDER.forEach((sportId) => {
    const sport = SPORTS[sportId];

    state[sportId] = {
      teams: [...sport.defaultTeams],
      mode: sport.defaultMode,
      shuffle: false,
      matches: []
    };
  });

  return state;
}

export function createRoundRobinMatches(teams, mode = "single", shuffle = false) {
  let matches = [];

  for (let i = 0; i < teams.length; i += 1) {
    for (let j = i + 1; j < teams.length; j += 1) {
      matches.push({
        id: `${i}-${j}-leg-1`,
        home: teams[i],
        away: teams[j],
        homeScore: "",
        awayScore: ""
      });
    }
  }

  if (mode === "double") {
    const secondLeg = matches.map((match, index) => ({
      id: `${match.id}-leg-2-${index}`,
      home: match.away,
      away: match.home,
      homeScore: "",
      awayScore: ""
    }));

    matches = [...matches, ...secondLeg];
  }

  if (shuffle) {
    // Fisher-Yates Shuffle
    for (let i = matches.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const temp = matches[i];
      matches[i] = matches[j];
      matches[j] = temp;
    }
  }

  return matches;
}

export function normalizeScore(value) {
  if (value === "" || value === null || value === undefined) return null;

  const numberValue = Number(value);

  if (!Number.isFinite(numberValue)) return null;
  if (numberValue < 0) return null;

  return numberValue;
}

export function isCompletedMatch(match) {
  return normalizeScore(match.homeScore) !== null && normalizeScore(match.awayScore) !== null;
}

function createEmptyStanding(team, sportConfig) {
  return {
    team,
    played: 0,
    win: 0,
    draw: sportConfig.hasDraw ? 0 : undefined,
    lose: 0,
    scoreFor: 0,
    scoreAgainst: 0,
    scoreDiff: 0,
    points: 0
  };
}

export function calculateStandings(sportId, teams, matches) {
  const sportConfig = SPORTS[sportId];

  const standingsMap = teams.reduce((acc, team) => {
    acc[team] = createEmptyStanding(team, sportConfig);
    return acc;
  }, {});

  matches.forEach((match) => {
    if (!isCompletedMatch(match)) return;

    const homeScore = normalizeScore(match.homeScore);
    const awayScore = normalizeScore(match.awayScore);

    const home = standingsMap[match.home];
    const away = standingsMap[match.away];

    if (!home || !away) return;

    home.played += 1;
    away.played += 1;

    home.scoreFor += homeScore;
    home.scoreAgainst += awayScore;
    away.scoreFor += awayScore;
    away.scoreAgainst += homeScore;

    if (homeScore > awayScore) {
      home.win += 1;
      away.lose += 1;
      home.points += sportConfig.winPoint;
    } else if (homeScore < awayScore) {
      away.win += 1;
      home.lose += 1;
      away.points += sportConfig.winPoint;
    } else if (sportConfig.hasDraw) {
      home.draw += 1;
      away.draw += 1;
      home.points += sportConfig.drawPoint;
      away.points += sportConfig.drawPoint;
    }
  });

  return Object.values(standingsMap)
    .map((row) => ({
      ...row,
      scoreDiff: row.scoreFor - row.scoreAgainst
    }))
    .sort(sortStandingRows);
}

export function sortStandingRows(a, b) {
  return (
    b.points - a.points ||
    b.scoreDiff - a.scoreDiff ||
    b.scoreFor - a.scoreFor ||
    b.win - a.win ||
    a.team.localeCompare(b.team)
  );
}

export function updateTeamNameInMatches(matches, oldName, newName) {
  return matches.map((match) => ({
    ...match,
    home: match.home === oldName ? newName : match.home,
    away: match.away === oldName ? newName : match.away
  }));
}

export function standingsToCsv(sportId, standings) {
  const sportConfig = SPORTS[sportId];

  const header = ["Rank", "Tim", ...sportConfig.columns.map((column) => column.label)];

  const rows = standings.map((row, index) => [
    index + 1,
    row.team,
    ...sportConfig.columns.map((column) => row[column.key] ?? "")
  ]);

  return [header, ...rows]
    .map((row) => row.map(escapeCsvCell).join(","))
    .join("\n");
}

function escapeCsvCell(value) {
  return `"${String(value).replaceAll('"', '""')}"`;
}
