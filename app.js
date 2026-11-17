const pointsByPlace = [0, 10, 7, 5, 3, 2, 1, 1, 1, 1, 1];
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "short", year: "numeric", timeZone: "UTC"
});
const byId = (id) => document.getElementById(id);
const teamKey = (name) => name.trim().toLowerCase();
const teams = new Map();
const weeks = [...tournaments].sort((a, b) => b.date.localeCompare(a.date));
const formatDate = (date) => dateFormat.format(new Date(date));

function weeklyRows(week) {
  return Object.entries(week.places).flatMap(([place, names]) =>
    names.map((name) => ({ place: Number(place), name, points: pointsByPlace[place] ?? 0 }))
  );
}

for (const week of weeks) {
  for (const result of weeklyRows(week)) {
    const key = teamKey(result.name);
    const team = teams.get(key) ?? { name: result.name, points: 0, nights: 0 };
    team.points += result.points;
    team.nights += Number(result.points > 0);
    teams.set(key, team);
  }
}

const standings = [...teams.values()].sort((a, b) =>
  b.points - a.points || a.name.localeCompare(b.name)
);
standings.forEach((team, index) => {
  const previous = standings[index - 1];
  team.rank = previous?.points === team.points ? previous.rank : index + 1;
});

function element(tag, content, className) {
  const el = document.createElement(tag);
  el.textContent = content;
  if (className) el.className = className;
  return el;
}

function tableRow(values) {
  const row = document.createElement("tr");
  row.append(...values.map((value) => element("td", value)));
  return row;
}

const podium = byId("podium");
for (const team of standings.filter((team) => team.rank <= 3)) {
  const card = element("article", "", "podium-card");
  card.dataset.rank = team.rank;
  card.append(
    element("span", "Rank " + team.rank, "eyebrow"),
    element("h3", team.name),
    element("p", team.points + " pts", "podium-points")
  );
  podium.append(card);
}
byId("season-summary").textContent = weeks.length + " tournaments · " + teams.size + " scoring teams";

const search = byId("team-search");
const toggle = byId("show-all");
let showAll = false;

function showStandings() {
  const query = teamKey(search.value);
  const matches = standings.filter((team) => teamKey(team.name).includes(query));
  const visible = query || showAll ? matches : matches.slice(0, 10);
  byId("season-rows").replaceChildren(...visible.map((team) =>
    tableRow([team.rank, team.name, team.nights, team.points])
  ));
  const status = byId("search-status");
  status.textContent = visible.length
    ? "Showing " + visible.length + " of " + matches.length + " teams"
    : "No teams match your search.";
  toggle.hidden = Boolean(query) || standings.length <= 10;
  toggle.textContent = showAll ? "Show fewer teams" : "Show all teams";
  toggle.setAttribute("aria-expanded", String(showAll));
}

search.addEventListener("input", showStandings);
toggle.addEventListener("click", () => {
  showAll = !showAll;
  showStandings();
  if (!showAll) search.focus();
});
showStandings();

const weekSelect = byId("week");
for (const week of weeks) {
  weekSelect.add(new Option(formatDate(week.date), week.date));
}

function showWeek() {
  const week = weeks.find((item) => item.date === weekSelect.value) ?? weeks[0];
  byId("week-title").textContent = formatDate(week.date);
  byId("bracket-link").href = "https://challonge.com/" + week.bracket;
  byId("week-rows").replaceChildren(...weeklyRows(week).map((result) =>
    tableRow([result.place, result.name, result.points])
  ));
}

weekSelect.addEventListener("change", showWeek);
showWeek();
