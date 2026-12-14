// A file-only share keeps the image free of links, account names and local preferences.
(() => {
  const modal = byId("export"),
    select = byId("as-of"),
    image = byId("preview");
  const download = byId("download"),
    native = byId("native"),
    status = byId("share-status");
  for (const w of weeks) select.add(new Option(formatDate(w.date), w.date));
  const hero = new Image();
  hero.src = "assets/hero.webp";
  const logo = byId("logo");
  const cyan = "#6ae4ff",
    white = "#f6f9ff",
    muted = "#aec2e1",
    mint = "#57e7b0";
  const medals = ["", "#ffcd63", "#c4d4ec", "#f5a56e"];

  function poster(week, rows) {
    const canvas = document.createElement("canvas");
    const width = (canvas.width = 1080);
    const rowHeight = rows.length > 14 ? 74 : 82;
    const bottom = 358 + rows.length * rowHeight;
    canvas.height = bottom + 172;
    const ctx = canvas.getContext("2d");
    function rect(x, y, w, h, fill, r = 0) {
      ctx.fillStyle = fill;
      ctx.beginPath();
      if (r && ctx.roundRect) ctx.roundRect(x, y, w, h, r);
      else ctx.rect(x, y, w, h);
      ctx.fill();
    }
    function text(
      value,
      x,
      y,
      size,
      color = white,
      weight = 700,
      align = "left",
      max = 1000,
      family = "DM Sans",
    ) {
      ctx.fillStyle = color;
      ctx.font = weight + " " + size + 'px "' + family + '",Arial,sans-serif';
      ctx.textAlign = align;
      ctx.textBaseline = "middle";
      ctx.fillText(String(value), x, y, max);
    }
    function gradient(stops) {
      const g = ctx.createLinearGradient(0, 0, width, 0);
      stops.forEach(([p, c]) => g.addColorStop(p, c));
      return g;
    }
    const canDraw = location.protocol !== "file:";
    rect(0, 0, width, canvas.height, "#080f20");
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, width, 290);
    ctx.clip();
    if (canDraw && hero.naturalWidth)
      ctx.drawImage(hero, 118, -15, 1050, (1050 * hero.naturalHeight) / hero.naturalWidth);
    rect(
      0,
      0,
      width,
      290,
      gradient([
        [0, "#0e1a36"],
        [0.38, "#0a142d"],
        [0.67, "#080f2000"],
      ]),
    );
    if (canDraw && logo.naturalWidth) ctx.drawImage(logo, 52, 32, 55, 55);
    text("Erasmus Life Athens", canDraw && logo.naturalWidth ? 123 : 52, 60, 30, white, 800);
    ctx.save();
    ctx.translate(50, 150);
    ctx.transform(1, 0, -0.15, 1, 0, 0);
    text("BEER PONG", 0, 0, 120, cyan, 900, "left", 560, "Barlow Condensed");
    ctx.restore();
    text("SEASON STANDINGS", 52, 244, 28, white, 900);
    text(" /  " + formatDate(week.date).toUpperCase(), 349, 244, 27, cyan, 800);
    ctx.restore();
    rect(0, 290, width, 68, "#172641");
    for (const [name, x, align] of [
      ["RANK", 86, "center"],
      ["MOVE", 208, "center"],
      ["TEAM", 301, "left"],
      ["WEEK", 827, "center"],
      ["PTS", 1015, "right"],
    ])
      text(name, x, 325, 24, muted, 800, align);
    rows.forEach((team, i) => {
      const y = 358 + i * rowHeight,
        mid = y + rowHeight / 2;
      rect(
        0,
        y,
        width,
        rowHeight,
        team.rank === 1
          ? gradient([
              [0, "#32283a"],
              [1, "#141d32"],
            ])
          : i % 2
            ? "#0c1527"
            : "#101b31",
      );
      if (team.rank <= 3) rect(55, mid - 25, 62, 50, medals[team.rank], 11);
      text(team.rank, 86, mid + 1, 33, team.rank <= 3 ? "#080f20" : muted, 900, "center");
      const delta = team.change;
      text(
        delta === null ? "NEW" : delta === 0 ? "–" : (delta > 0 ? "↑ " : "↓ ") + Math.abs(delta),
        208,
        mid,
        delta === null ? 22 : 30,
        delta === null ? cyan : delta === 0 ? muted : delta > 0 ? mint : "#ff8790",
        800,
        "center",
        105,
      );
      ctx.save();
      ctx.translate(295, mid - 28);
      ctx.scale(1.48, 1.48);
      ctx.fillStyle = colorFor(team.name);
      ctx.fill(new Path2D("M17 1 32 5v13c0 8-7 14-15 19C9 32 2 26 2 18V5z"));
      ctx.fillStyle = "#ffffff33";
      ctx.fill(new Path2D("M2 5 17 1v36C9 32 2 26 2 18Z"));
      text(Array.from(team.name)[0].toUpperCase(), 17, 18, 19, white, 900, "center");
      ctx.restore();
      text(team.name, 363, mid, 36, white, 800, "left", 390);
      text(team.gain ? "+" + team.gain : "–", 827, mid, 33, team.gain ? mint : muted, 800, "center");
      text(team.points, 1015, mid, 42, white, 900, "right");
      rect(50, y + rowHeight - 1, 980, 1, "#2c3953");
    });
    rect(0, bottom, width, 172, "#14223e");
    rect(0, bottom, width, 3, cyan);
    text("TUESDAY PODIUM", 52, bottom + 44, 24, cyan, 900);
    for (let i = 0; i < 3; i++) {
      const x = 52 + i * 335;
      text(["1ST", "2ND", "3RD"][i], x, bottom + 102, 24, medals[i + 1], 900);
      text(
        week.rows
          .filter((r) => r.place === i + 1)
          .map((r) => r.name)
          .join(" / "),
        x + 65,
        bottom + 102,
        30,
        white,
        800,
        "left",
        238,
      );
    }
    return new Promise((resolve, reject) =>
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error("PNG unavailable"))),
        "image/png",
      ),
    );
  }

  let generation = 0,
    objectURL;
  function release() {
    if (objectURL) URL.revokeObjectURL(objectURL);
    objectURL = null;
    image.hidden = download.hidden = native.hidden = true;
    image.removeAttribute("src");
    download.removeAttribute("href");
    native.onclick = null;
  }
  async function generate() {
    const request = ++generation;
    release();
    status.textContent = "Preparing image…";
    const week = weeks.find((w) => w.date === select.value);
    const rows = week.standings.filter((t) => t.rank <= 10);
    try {
      await Promise.race([
        Promise.allSettled([document.fonts.ready, hero.decode(), logo.decode()]),
        new Promise((resolve) => setTimeout(resolve, 3000)),
      ]);
      if (generation !== request) return;
      const blob = await poster(week, rows);
      if (generation !== request) return;
      objectURL = URL.createObjectURL(blob);
      image.src = download.href = objectURL;
      image.alt =
        "Standings on " +
        formatDate(week.date) +
        ". " +
        rows.map((t) => "#" + t.rank + " " + t.name + " " + t.points + " pts").join(", ");
      download.download = "ELA-Beer-Pong-" + week.date + ".png";
      image.hidden = download.hidden = false;
      status.textContent = "Download the image and attach it in WhatsApp.";
      const files = [new File([blob], download.download, { type: blob.type })];
      if (navigator.share && navigator.canShare?.({ files })) {
        status.textContent = "Choose WhatsApp in the share menu or save the image.";
        native.hidden = false;
        native.onclick = async () => {
          try {
            await navigator.share({ files });
          } catch (e) {
            if (e.name !== "AbortError" && generation === request)
              status.textContent = "Sharing unavailable. Download the PNG and attach it in WhatsApp.";
          }
        };
      }
    } catch (e) {
      if (generation === request)
        status.textContent = objectURL
          ? "Download the PNG and attach it in WhatsApp."
          : "Could not create the image. Please reload and try again.";
    }
  }
  byId("share").onclick = () => {
    select.value = latest.date;
    modal.showModal();
    generate();
  };
  select.onchange = generate;
  modal.onclose = () => {
    generation++;
    release();
  };
})();
