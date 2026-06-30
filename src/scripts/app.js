import {
  calculateStandings,
  createInitialState,
  createRoundRobinMatches,
  standingsToCsv,
  STORAGE_KEY,
  updateTeamNameInMatches
} from "../lib/league.js";

import { SPORTS, SPORT_ORDER } from "../lib/sports.js";

let activeSport = SPORT_ORDER[0];
let state = createInitialState();

const elements = {
  activeSportTitle: document.querySelector("[data-active-sport-title]"),
  sportBadge: document.querySelector("[data-sport-badge]"),
  teamInputs: document.querySelector("[data-team-inputs]"),
  modeSelect: document.querySelector("[data-mode-select]"),
  generateMatches: document.querySelector("[data-generate-matches]"),
  exportCsv: document.querySelector("[data-export-csv]"),
  printPage: document.querySelector("[data-print-page]"),
  resetSport: document.querySelector("[data-reset-sport]"),
  resetAll: document.querySelector("[data-reset-all]"),
  sportNote: document.querySelector("[data-sport-note]"),
  matchCount: document.querySelector("[data-match-count]"),
  matchList: document.querySelector("[data-match-list]"),
  standingTitle: document.querySelector("[data-standing-title]"),
  standingHead: document.querySelector("[data-standing-head]"),
  standingBody: document.querySelector("[data-standing-body]"),
  standingLegend: document.querySelector("[data-standing-legend]"),
  shuffleCheckbox: document.querySelector("[data-shuffle-checkbox]")
};

init();

function init() {
  loadState();
  bindEvents();
  render();
}

function bindEvents() {
  elements.modeSelect.addEventListener("change", (event) => {
    state[activeSport].mode = event.target.value;
    saveState();
    render();
  });

  elements.shuffleCheckbox.addEventListener("change", (event) => {
    state[activeSport].shuffle = event.target.checked;
    saveState();
  });

  elements.generateMatches.addEventListener("click", () => {
    const sportState = state[activeSport];
    sportState.matches = createRoundRobinMatches(sportState.teams, sportState.mode, sportState.shuffle);
    saveState();
    render();
  });

  elements.exportCsv.addEventListener("click", () => {
    const standings = getCurrentStandings();
    const csv = standingsToCsv(activeSport, standings);

    downloadTextFile(`klasemen-${activeSport}.csv`, csv);
  });

  elements.printPage.addEventListener("click", () => {
    window.print();
  });

  elements.resetSport.addEventListener("click", () => {
    const confirmed = window.confirm(`Reset semua data ${SPORTS[activeSport].name}?`);
    if (!confirmed) return;

    const freshState = createInitialState();
    state[activeSport] = freshState[activeSport];

    saveState();
    render();
  });

  elements.resetAll.addEventListener("click", () => {
    const confirmed = window.confirm("Reset semua data klasemen?");
    if (!confirmed) return;

    state = createInitialState();
    activeSport = SPORT_ORDER[0];

    saveState();
    render();
  });
}

function loadState() {
  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (!saved) return;

  try {
    const parsed = JSON.parse(saved);
    state = {
      ...createInitialState(),
      ...parsed
    };
  } catch {
    state = createInitialState();
  }
}

function saveState() {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function getCurrentStandings() {
  const sportState = state[activeSport];
  return calculateStandings(activeSport, sportState.teams, sportState.matches);
}

function render() {
  const sportConfig = SPORTS[activeSport];
  const sportState = state[activeSport];
  const standings = getCurrentStandings();

  renderSetup(sportConfig, sportState);
  renderMatches(sportState);
  renderStandings(sportConfig, standings);
}

function renderSetup(sportConfig, sportState) {
  elements.activeSportTitle.textContent = sportConfig.name;
  elements.sportBadge.textContent = sportConfig.badge;
  elements.modeSelect.value = sportState.mode;
  elements.shuffleCheckbox.checked = sportState.shuffle || false;
  elements.sportNote.textContent = sportConfig.note;

  elements.teamInputs.innerHTML = sportState.teams
    .map((team, index) => {
      return `
        <label class="field">
          <span>Nama Tim ${index + 1}</span>
          <input
            value="${escapeHtml(team)}"
            data-team-index="${index}"
            aria-label="Nama Tim ${index + 1}"
          />
        </label>
      `;
    })
    .join("");

  elements.teamInputs.querySelectorAll("[data-team-index]").forEach((input) => {
    input.addEventListener("input", (event) => {
      const index = Number(event.target.dataset.teamIndex);
      const oldName = sportState.teams[index];
      const newName = event.target.value || `Tim ${index + 1}`;

      sportState.teams[index] = newName;
      sportState.matches = updateTeamNameInMatches(sportState.matches, oldName, newName);

      saveState();
      renderMatches(sportState);
      renderStandings(sportConfig, getCurrentStandings());
    });
  });
}

function renderMatches(sportState) {
  elements.matchCount.textContent = `${sportState.matches.length} Match`;

  if (sportState.matches.length === 0) {
    elements.matchList.innerHTML = `
      <div class="emptyState">
        Belum ada jadwal. Isi nama tim di atas lalu klik <strong>Generate Jadwal</strong>.
      </div>
    `;
    return;
  }

  elements.matchList.innerHTML = sportState.matches
    .map((match, index) => {
      return `
        <article class="matchCard">
          <div class="matchNumber">#${index + 1}</div>
          <div class="teamWrapper homeTeam">
            ${getTeamBadgeHtml(match.home)}
            <div class="teamName" title="${escapeHtml(match.home)}">${escapeHtml(match.home)}</div>
          </div>
          <input
            type="number"
            min="0"
            value="${escapeHtml(match.homeScore)}"
            data-match-id="${escapeHtml(match.id)}"
            data-score-field="homeScore"
            aria-label="Skor ${escapeHtml(match.home)}"
            placeholder="-"
          />
          <span class="versus">vs</span>
          <input
            type="number"
            min="0"
            value="${escapeHtml(match.awayScore)}"
            data-match-id="${escapeHtml(match.id)}"
            data-score-field="awayScore"
            aria-label="Skor ${escapeHtml(match.away)}"
            placeholder="-"
          />
          <div class="teamWrapper awayTeam">
            <div class="teamName alignRight" title="${escapeHtml(match.away)}">${escapeHtml(match.away)}</div>
            ${getTeamBadgeHtml(match.away)}
          </div>
        </article>
      `;
    })
    .join("");

  elements.matchList.querySelectorAll("[data-match-id]").forEach((input) => {
    input.addEventListener("input", (event) => {
      const matchId = event.target.dataset.matchId;
      const field = event.target.dataset.scoreField;

      const match = sportState.matches.find((item) => item.id === matchId);
      if (!match) return;

      match[field] = event.target.value;

      saveState();
      renderStandings(SPORTS[activeSport], getCurrentStandings());
    });
  });
}

function renderStandings(sportConfig, standings) {
  elements.standingTitle.textContent = `Klasemen ${sportConfig.name}`;

  elements.standingHead.innerHTML = `
    <tr>
      <th class="rankTh">Rank</th>
      <th>Tim</th>
      ${sportConfig.columns.map((column) => `<th>${column.label}</th>`).join("")}
    </tr>
  `;

  elements.standingBody.innerHTML = standings
    .map((row, index) => {
      const cells = sportConfig.columns
        .map((column) => {
          const value = row[column.key] ?? "";
          const className =
            column.key === "points"
              ? "points"
              : column.key === "scoreDiff" && value < 0
                ? "negative"
                : column.key === "scoreDiff" && value > 0
                  ? "positive"
                  : "";

          return `<td class="${className}">${value}</td>`;
        })
        .join("");

      const isRankOne = index === 0;
      const rankDisplay = isRankOne ? `<span class="goldTrophy">🏆</span>` : `${index + 1}`;
      const rowClass = isRankOne ? "rankOneRow" : "";

      return `
        <tr class="${rowClass}">
          <td class="rankCell">${rankDisplay}</td>
          <td class="teamCell">
            <div class="teamWrapper flexLeft">
              ${getTeamBadgeHtml(row.team)}
              <span class="teamNameLabel">${escapeHtml(row.team)}</span>
            </div>
          </td>
          ${cells}
        </tr>
      `;
    })
    .join("");

  elements.standingLegend.innerHTML = `
    <span>T = Tanding</span>
    <span>M = Menang</span>
    ${sportConfig.hasDraw ? "<span>D = Draw/Seri</span>" : ""}
    <span>K = Kalah</span>
    <span>GM = Gol/Game Menang</span>
    <span>GK = Gol/Game Kalah</span>
    <span>GD = Selisih</span>
  `;
}

function downloadTextFile(filename, content) {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;
  link.click();

  URL.revokeObjectURL(url);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function getTeamBadgeHtml(teamName) {
  const name = teamName ? String(teamName).trim() : "";
  const char = name ? name.charAt(0).toUpperCase() : "?";
  
  // Hash name to get a consistent unique color
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  const summerColors = [
    "#e28b7e", // Dusty Terracotta
    "#8ca189", // Soft Sage/Palm Green
    "#d9a779", // Muted Sand/Wheat
    "#7e94ac", // Light Sky Denim
    "#9d8fa9", // Dusty Lavender
    "#cca19b"  // Soft Peach/Rose
  ];
  
  const index = Math.abs(hash) % summerColors.length;
  const color = summerColors[index];
  
  return `<span class="teamAvatar" style="background: ${color}">${char}</span>`;
}
