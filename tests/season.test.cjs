const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const code = ["results.js", "season.js"]
  .map((file) => fs.readFileSync(path.join(__dirname, "..", file), "utf8"))
  .join("\n");
const { weeks, seasonHistory, seasonRecords } = vm.runInNewContext(
  code + "\n;({weeks,seasonHistory,seasonRecords})",
);

test("published events have unique dates, brackets and teams, with every ninth-place tie included", () => {
  assert.equal(new Set(weeks.map((w) => w.date)).size, weeks.length);
  assert.equal(new Set(weeks.map((w) => w.bracket)).size, weeks.length);
  for (const w of weeks) {
    assert.equal(new Date(w.date).getUTCDay(), 2, w.date);
    assert.equal(w.rows.length, 16, w.date);
    assert.equal(new Set(w.rows.map((r) => r.key)).size, 16, w.date);
    assert.equal(w.rows.filter((r) => r.place === 9 && r.points === 1).length, 8, w.date);
    assert.equal(
      w.rows.reduce((sum, r) => sum + r.points, 0),
      38,
      w.date,
    );
    assert.equal(
      w.standings.reduce((sum, t) => sum + t.points, 0),
      38 * w.number,
    );
  }
});
test("8 December standings and records remain reproducible after later updates", () => {
  const history = weeks.filter((w) => w.date <= "2026-12-08");
  const current = history[0];
  assert.equal(history.length, 9);
  assert.equal(current.teams.size, 118);
  assert.equal(current.teams.get("finning").points, 22);
  assert.equal(current.teams.get("tsougrana").points, 16);
  assert.equal(current.teams.get("gin tonic").change, -1);
  assert.equal(current.teams.get("cigi ciganyok").change, 1);
  assert.equal(current.teams.get("sturm graz").change, null);
  assert.equal(current.standings.filter((t) => t.rank === 4).length, 6);
  assert.equal(history[1].standings.filter((t) => t.rank <= 10).length, 18);
  assert.equal(history[1].teams.get("finning").points, 20);
  const records = seasonRecords(history);
  assert.equal(records.winners.length, 9);
  assert.equal(records.climbs[0].change, 17);
  assert.equal(records.climbs[0].key, "tsougrana");
});
test("events sort by date, names ignore case, ties skip ranks and first scores aren't climbs", () => {
  const [now, then] = seasonHistory([
    { date: "2026-12-08", places: { 1: ["b"], 2: ["A"], 3: ["c"] } },
    { date: "2026-12-01", places: { 1: ["a"], 2: ["B"] } },
  ]);
  assert.equal(then.teams.get("a").points, 10);
  assert.equal(now.teams.get("b").change, 1);
  assert.equal(now.teams.get("a").rank, 1);
  assert.equal(now.teams.get("c").rank, 3);
  assert.equal(now.teams.get("c").change, null);
  assert.equal(seasonRecords([then]).climbs.length, 0);
});
