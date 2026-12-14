// Build each Tuesday's standings once so historical graphics never include later results.
const pointsByPlace = [0, 10, 7, 5, 3, 2, 1, 1, 1, 1, 1];
const teamKey = (name) => name.trim().toLowerCase();
const byPoints = (a, b) => b.points - a.points || a.name.localeCompare(b.name, "en");
function seasonHistory(tournaments) {
  const totals = new Map(),
    snapshots = [];
  for (const event of [...tournaments].sort((a, b) => a.date.localeCompare(b.date))) {
    const rows = Object.entries(event.places)
      .flatMap(([place, names]) =>
        names.map((name) => ({
          name,
          key: teamKey(name),
          place: Number(place),
          points: pointsByPlace[place] || 0,
        })),
      )
      .filter((row) => row.points);
    const gains = new Map();
    for (const row of rows) {
      const { key, name, points, place } = row;
      const team = totals.get(key) || { key, name, points: 0, wins: 0, nights: 0 };
      team.points += points;
      team.wins += Number(place === 1);
      team.nights++;
      totals.set(key, team);
      gains.set(key, points);
    }
    const previous = snapshots.at(-1);
    const standings = Array.from(totals.values(), (team) => ({ ...team })).sort(byPoints);
    const teams = new Map();
    standings.forEach((team, i) => {
      const above = standings[i - 1];
      team.rank = above?.points === team.points ? above.rank : i + 1;
      const old = previous?.teams.get(team.key);
      team.change = old ? old.rank - team.rank : null;
      team.gain = gains.get(team.key) || 0;
      teams.set(team.key, team);
    });
    snapshots.push({
      date: event.date,
      bracket: event.bracket,
      number: snapshots.length + 1,
      rows,
      teams,
      standings,
    });
  }
  return snapshots.reverse();
}
function seasonRecords(weeks) {
  const { standings } = weeks[0];
  const wins = Math.max(...standings.map((t) => t.wins));
  const climbs = weeks.flatMap((w) =>
    w.standings.filter((t) => t.change > 0).map((t) => ({ ...t, date: w.date })),
  );
  climbs.sort((a, b) => b.change - a.change);
  return {
    winners: standings.filter((t) => t.wins === wins),
    leaders: standings.filter((t) => t.rank === 1),
    climbs: climbs.filter((t) => t.change >= (climbs[9]?.change ?? 1)),
  };
}
const weeks = seasonHistory(tournaments);
const latest = weeks[0];
const { standings, teams } = latest;
