const byId = (id) => document.getElementById(id);
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
const formatDate = (d) => dateFormat.format(new Date(d));
function element(tag, text = "", className = "") {
  const el = document.createElement(tag);
  el.textContent = text;
  el.className = className;
  return el;
}
const display = (name) => teams.get(teamKey(name))?.name || name;
const lastRows = latest.rows;
byId("year").textContent = latest.date.slice(0, 4) + " season · Tuesdays";
const shortDate = (d) => formatDate(d).replace(/ \d{4}$/, "");
byId("last").textContent = shortDate(latest.date);
byId("winner").append(element("strong", lastRows[0].name), " won on " + shortDate(latest.date));
byId("subtitle").textContent = weeks.length + " tournaments · " + teams.size + " scoring teams";
const ordinal = (n) => n + ({ 1: "st", 2: "nd", 3: "rd" }[n] || "th");
const badge = (n) => element("span", n, n <= 3 ? "medal m" + n : "rank");
function colorFor(name) {
  const key = teamKey(name);
  const palette = [
    "#8e45c8",
    "#0e977e",
    "#a86714",
    "#2563df",
    "#007ec5",
    "#d84c32",
    "#ce3669",
    "#7755ec",
  ];
  const index = Array.from(key).reduce((a, c) => (a * 31 + c.codePointAt(0)) >>> 0, 0) % palette.length;
  return palette[index];
}
function crest(name) {
  const color = colorFor(name);
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 34 38");
  svg.setAttribute("class", "crest");
  svg.setAttribute("aria-hidden", "true");
  svg.innerHTML =
    '<path fill="' +
    color +
    '" d="M17 1 32 5v13c0 8-7 14-15 19C9 32 2 26 2 18V5z"/><path fill="#fff" opacity=".17" d="M2 5 17 1v36C9 32 2 26 2 18Z"/><path stroke="#fff" opacity=".5" stroke-width="1" fill="none" d="M17 4 29 7v11c0 6-5 11-12 16C10 29 5 24 5 18V7Z"/><text x="17" y="24" font-size="18" font-weight="900" text-anchor="middle" fill="white"></text>';
  svg.lastChild.textContent = Array.from(name)[0].toUpperCase();
  return svg;
}
function details(name, description, entries) {
  byId("pin").hidden = true;
  byId("team").textContent = name;
  byId("stats").textContent = description;
  byId("list").replaceChildren(
    ...entries.map(([a, b, c]) => {
      const row = element("div", "", "scored");
      row.append(element("strong", a), element("span", b), element("b", c));
      return row;
    }),
  );
  byId("detail").showModal();
}
for (const modal of document.querySelectorAll("dialog")) {
  modal.querySelector(".close").onclick = () => modal.close();
  modal.onclick = (e) => {
    if (e.target === modal) {
      const box = modal.getBoundingClientRect();
      if (
        e.clientX < box.left ||
        e.clientX > box.right ||
        e.clientY < box.top ||
        e.clientY > box.bottom
      )
        modal.close();
    }
  };
}
byId("guide").onclick = () =>
  details(
    "Points guide",
    "Each Tuesday, every team at a tied place gets the full points for that place. Equal totals share a rank. The Nights column counts tournaments where a team scored. Arrows compare ranks with the previous Tuesday. New marks a first scoring night.",
    [1, 2, 3, 4, 5, 6].map((n) => [
      n === 6 ? "6th–10th" : ordinal(n) + " place",
      "",
      pointsByPlace[n] + (n === 6 ? " point" : " points"),
    ]),
  );

const favouriteKey = "ela-pong-favourite";
let favourite = "";
try {
  favourite = localStorage.getItem(favouriteKey) || "";
} catch {}
function pinTeam(key) {
  favourite = key === favourite ? "" : key;
  try {
    if (favourite) localStorage.setItem(favouriteKey, favourite);
    else localStorage.removeItem(favouriteKey);
  } catch {
    byId("save-note").textContent =
      "Browser storage is off. Your choice will only last until you reload.";
  }
  updatePinned();
}
function star(team) {
  const button = element("button", "", "star");
  button.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 3.1 6.4 7.1 1-5.1 5 .9 7-6-3.3-6.2 3.3 1.1-7-5.1-5 7.1-1z"/></svg>';
  button.dataset.key = team.key;
  button.onclick = () => pinTeam(team.key);
  return button;
}
function updatePinned() {
  const team = teams.get(favourite);
  const pinned = byId("pinned");
  pinned.hidden = !team;
  pinned.replaceChildren();
  if (team) {
    const button = element("button", "", "line");
    const title = element("span");
    title.append(element("span", "My team", "label"), team.name);
    button.append(
      crest(team.name),
      title,
      element("b", "#" + team.rank + " · " + team.points + " pts"),
    );
    button.onclick = () => profile(team.key);
    pinned.append(button, star(team));
  }
  for (const button of document.querySelectorAll(".star")) {
    const key = button.dataset.key;
    button.setAttribute("aria-pressed", String(key === favourite));
    button.title = (key === favourite ? "Unpin " : "Pin ") + teams.get(key).name;
    button.setAttribute("aria-label", button.title);
  }
}
function profile(key) {
  const team = teams.get(key);
  const entries = weeks.flatMap((w) =>
    w.rows
      .filter((r) => r.key === key)
      .map((r) => [formatDate(w.date), ordinal(r.place) + " place", "+" + r.points]),
  );
  details(
    team.name,
    "Season rank #" +
      team.rank +
      " · " +
      team.points +
      " pts · " +
      team.nights +
      " scoring night" +
      (team.nights === 1 ? "" : "s"),
    entries,
  );
  const pin = byId("pin");
  pin.hidden = false;
  const label = () => (pin.textContent = key === favourite ? "Unpin favourite" : "Pin as favourite");
  label();
  pin.onclick = () => {
    pinTeam(key);
    label();
  };
}
function movement(value) {
  if (value === null) return element("span", "NEW", "move new");
  if (!value) return element("span", "–", "move dash");
  const span = element("span", Math.abs(value), "move " + (value > 0 ? "up" : "down"));
  span.insertAdjacentHTML(
    "afterbegin",
    '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 14V2M3 7l5-5 5 5"/></svg>',
  );
  span.title = (value > 0 ? "Up " : "Down ") + Math.abs(value);
  return span;
}
const search = byId("find"),
  toggle = byId("toggle");
let full = false;

function searchKey(name) {
  return teamKey(name)
    .replace(/\s*(?:&|\band\b)\s*/g, "n")
    .replace(/\s+/g, "");
}
function render() {
  const q = searchKey(search.value),
    list = standings.filter((t) => searchKey(t.name).includes(q));
  byId("all").replaceChildren(
    ...list
      .filter((t) => q || full || t.rank <= 10)
      .map((t) => {
        const line = element("div", "", "team-line");
        const row = element("button", "", "grid row" + (t.rank === 1 ? " first" : ""));
        const club = element("span", "", "club");
        club.append(crest(t.name), t.name);
        const change = movement(t.change);
        row.append(
          badge(t.rank),
          change,
          club,
          element("span", t.nights, "nights"),
          element("span", t.gain ? "+" + t.gain : "–", t.gain ? "gain" : "dash"),
          element("span", t.points, "pts"),
        );
        row.setAttribute(
          "aria-label",
          t.name +
            ", rank " +
            t.rank +
            ", " +
            (change.title || (t.change === null ? "new" : "unchanged")) +
            ", " +
            t.points +
            " points, " +
            t.gain +
            " this week. View scoring history",
        );
        row.onclick = () => profile(t.key);
        line.append(row, star(t));
        return line;
      }),
  );
  updatePinned();
  toggle.setAttribute("aria-expanded", String(full));
  byId("empty").hidden = !!list.length;
  toggle.hidden = !!q || standings.every((t) => t.rank <= 10);
  toggle.textContent = full ? "Show top 10" : "Show all " + teams.size + " teams";
}
toggle.onclick = () => {
  full = !full;
  render();
  if (!full) search.focus();
};
search.oninput = render;
render();
const date = byId("date");
for (const w of weeks) date.add(new Option(formatDate(w.date), w.date));
date.onchange = () => {
  const w = weeks.find((w) => w.date === date.value);
  byId("link").href = "https://challonge.com/" + w.bracket;
  byId("results").replaceChildren(
    ...w.rows.map((r) => {
      const row = element("button", "", "grid row");
      row.append(
        badge(r.place),
        element("span", display(r.name), "club"),
        element("span", "+" + r.points, "pts"),
      );
      row.onclick = () => profile(r.key);
      return row;
    }),
  );
};
date.onchange();

const tabs = document.querySelectorAll(".tabs button");
function showView(view) {
  document.querySelector("main").dataset.tab = view;
  tabs.forEach((t) => t.setAttribute("aria-pressed", String(t.dataset.view === view)));
  for (const id of ["records", "fame"]) byId(id).hidden = view !== id;
}
tabs.forEach((b) => (b.onclick = () => showView(b.dataset.view)));
const narrow = matchMedia("(max-width:860px)");
narrow.addEventListener("change", () => {
  if (!narrow.matches && document.querySelector("main").dataset.tab === "weekly") showView("season");
});
function openWeek(week) {
  date.value = week.date;
  date.onchange();
  showView(narrow.matches ? "weekly" : "season");
  date.focus({ preventScroll: true });
  byId("weekly").scrollIntoView({ block: "start" });
}
for (const week of weeks) {
  const card = element("article", "", "panel champion");
  const trophy = document.querySelector(".winner svg").cloneNode(true);
  trophy.classList.add("trophy");
  const more = element("button", "View results →", "more");
  more.prepend(element("span", "Tournament " + String(week.number).padStart(2, "0")));
  more.onclick = () => openWeek(week);
  card.append(trophy, element("div", formatDate(week.date), "label"));
  for (const winner of week.rows.filter((r) => r.place === 1)) {
    const button = element("button", display(winner.name), "club");
    button.prepend(crest(winner.name));
    button.onclick = () => profile(winner.key);
    card.append(button);
  }
  card.append(more);
  byId("champions").append(card);
}
byId("span").textContent =
  formatDate(weeks.at(-1).date) +
  " – " +
  formatDate(latest.date) +
  " · " +
  weeks.length +
  " tournaments";
function record(title, number, caption, entries, extra) {
  const card = element("article", "", "record panel");
  card.append(element("h3", title), element("b", number), element("p", caption));
  for (const team of entries) {
    const button = element("button", display(team.name), "entry");
    button.prepend(crest(team.name));
    button.append(element("small", extra(team)));
    if (team.date) button.title = "#" + (team.rank + team.change) + " → #" + team.rank;
    button.onclick = () => profile(team.key);
    card.append(button);
  }
  byId("highlights").append(card);
}
const { winners, leaders, climbs } = seasonRecords(weeks);
record(
  "Highest score",
  leaders[0].points + " pts",
  "Top season totals, including tied ranks.",
  standings.filter((t) => t.rank <= 10),
  (t) => t.points + " pts",
);
record(
  "Most wins",
  winners[0].wins + " win" + (winners[0].wins === 1 ? "" : "s"),
  winners.length > 1
    ? winners.length + " teams share the most tournament wins."
    : "Most tournament victories this season.",
  winners,
  (t) =>
    t.wins === 1
      ? shortDate(weeks.find((w) => w.rows.some((r) => r.key === t.key && r.place === 1)).date)
      : t.wins + " wins",
);
record(
  "Biggest climb",
  climbs.length ? "↑ " + climbs[0].change + " place" + (climbs[0].change === 1 ? "" : "s") : "—",
  climbs.length ? "Top weekly gains by returning teams." : "No returning team has moved up yet.",
  climbs,
  (t) => "↑ " + t.change + " · " + shortDate(t.date),
);
