function updateStatus(y) {
  let r = records[y];
  $("dataNotice").classList.add("real");
  $("dataNotice").textContent =
    "Base PRF • " + fmt(r.metrics[0]) + " ocorrências distintas";
  $("source").textContent = "Fonte: Polícia Rodoviária Federal · " + r.filename;
  $("importStatus").textContent = "Base anual disponível para consulta";
  document.querySelector("header small").textContent = "2007–2025 · Dados PRF";
}
function exportSummary() {
  let r = records[year];
  if (!r) {
    alert("Importe um CSV real deste ano antes de exportar o resumo.");
    return;
  }
  let lines = [
    ["ano", "indicador", "categoria", "valor"],
    ...["Acidentes", "Mortes", "Feridos graves", "Feridos leves"].map(
      (k, i) => [year, k, "Total", r.metrics[i]],
    ),
  ];
  for (let [k, a] of [
    ["Causa", r.causes],
    ["Tipo de pista", r.road],
    ["Acidentes por mês", r.months.map((v, i) => [i + 1, v])],
    ["Feridos graves por mês", r.injuries.map((v, i) => [i + 1, v])],
    ["Acidentes por hora", r.hours.map((v, i) => [i, v])],
    [
      "Mapa de calor",
      r.heat.flatMap((a, h) =>
        a.map((v, d) => [
          `${["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"][d]} ${h}h`,
          v,
        ]),
      ),
    ],
  ])
    for (let [label, v] of a) lines.push([year, k, label, v]);
  downloadCsv(`resumo_transito_${year}.csv`, lines);
}
let year = 2007;
const metrics = (y) => records[y].metrics;
const colors = [
  "#6554A4",
  "#438A88",
  "#D4A254",
  "#444B5B",
  "#C6BCE2",
  "#7B92AB",
];
function spark(y, j) {
  let a = Array.from(
    { length: Math.min(7, y - 2007 + 1) },
    (_, k) => Math.max(2007, y - 6) + k,
  )
    .filter((z) => Boolean(records[z]) === Boolean(records[y]))
    .map((z) => metrics(z)[j]);
  let lo = Math.min(...a),
    hi = Math.max(...a);
  let pts = a
    .map(
      (v, k) =>
        `${a.length === 1 ? 0 : (k * 150) / (a.length - 1)},${25 - ((v - lo) / (hi - lo || 1)) * 21}`,
    )
    .join(" ");
  return `<svg class="spark" viewBox="0 0 150 28" preserveAspectRatio="none"><polyline points="${pts}" fill="none" stroke="#9B8BC5" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>`;
}
function renderAnnual(y) {
  if (y < 2007 || y > 2025) return;
  year = y;
  let i = y - 2007,
    rec = records[y],
    [total, dead, severe, light] = metrics(y),
    comparable = i > 0 && Boolean(rec) === Boolean(records[y - 1]);
  updateStatus(y);
  $("year").textContent = y;
  $("counter").textContent = `${i + 1} de 19`;
  $("prev").disabled = i === 0;
  $("next").disabled = i === 18;
  document
    .querySelectorAll("aside button")
    .forEach((b) => b.classList.toggle("active", +b.textContent === y));
  document
    .querySelectorAll("aside button")
    .forEach((b) => (b.dataset.real = Boolean(records[+b.textContent])));
  $("kpis").innerHTML = [
    "Acidentes",
    "Mortes",
    "Feridos graves",
    "Feridos leves",
  ]
    .map(
      (t, j) =>
        `<div class="kpi"><span>${t}</span><b style="color:${j === 1 ? "#b45343" : "#202124"}">${fmt([total, dead, severe, light][j])}</b><small style="color:${!comparable ? "#778391" : metrics(y)[j] > metrics(y - 1)[j] ? "#a44e40" : "#367d70"}">${
          !comparable
            ? "Sem comparação equivalente"
            : `${metrics(y)[j] > metrics(y - 1)[j] ? "↑" : "↓"} ${Math.abs(
                (metrics(y - 1)[j]
                  ? metrics(y)[j] / metrics(y - 1)[j] - 1
                  : 0) * 100,
              )
                .toFixed(1)
                .replace(".", ",")}% vs. ${y - 1}`
        }</small>${spark(y, j)}</div>`,
    )
    .join("");
  let names = rec.causes.map((x) => x[0]),
    vals = rec.causes.map((x) => x[1]),
    max;
  max = Math.max(
    1,
    Math.ceil(
      Math.max(...vals, 0) /
        Math.max(1, 10 ** Math.floor(Math.log10(Math.max(...vals, 1)) - 1)),
    ) * Math.max(1, 10 ** Math.floor(Math.log10(Math.max(...vals, 1)) - 1)),
  );
  let s = "";
  for (let j = 0; j <= 4; j++) {
    let x = 174 + j * 66;
    s += `<line x1="${x}" y1="8" x2="${x}" y2="219" stroke="#e8eaed"/><text x="${x}" y="238" text-anchor="middle">${fmt((max * j) / 4)}</text>`;
  }
  names.forEach((n, j) => {
    let w = (264 * vals[j]) / max,
      yy = 17 + j * 34;
    s += `<text x="164" y="${yy + 14}" text-anchor="end">${esc(n.length > 29 ? n.slice(0, 27) + "…" : n)}</text><rect class="bar" x="174" y="${yy}" width="${w}" height="21" rx="2" fill="${["#6554A4", "#7968B2", "#9B8BC5", "#B0A3D1", "#C6BCE2", "#D9D1EB"][j]}"><title>${esc(n)}: ${fmt(vals[j])}</title></rect><text x="${179 + w}" y="${yy + 14}" fill="#3c4043">${fmt(vals[j])}</text>`;
  });
  $("causes").innerHTML = svg(500, 250, s);
  let roadNames = rec.road.map((x) => x[0]),
    rv = rec.road.map((x) => x[1]),
    offset = 0,
    c = 2 * Math.PI * 75;
  let rings = rv
    .map((v, j) => {
      let l = (c * v) / total,
        st = `<circle class="bar" cx="205" cy="111" r="75" fill="none" stroke="${colors[j]}" stroke-width="43" stroke-dasharray="${l} ${c - l}" stroke-dashoffset="${-offset}" transform="rotate(-90 205 111)"><title>${esc(roadNames[j])}: ${fmt(v)} ocorrências (${((100 * v) / total).toFixed(1).replace(".", ",")}%)</title></circle>`;
      offset += l;
      return st;
    })
    .join("");
  $("road").innerHTML =
    svg(
      410,
      220,
      rings +
        `<text x="205" y="105" text-anchor="middle" font-size="23" fill="#202124">${fmt(total)}</text><text x="205" y="125" text-anchor="middle">ocorrências</text>`,
    ) +
    `<div class="legend">${roadNames.map((n, j) => `<span><i class="dot" style="background:${colors[j]}"></i>${esc(n)} ${((100 * rv[j]) / total).toFixed(1).replace(".", ",")}%</span>`).join("")}</div>`;
  let months = [
      "Jan",
      "Fev",
      "Mar",
      "Abr",
      "Mai",
      "Jun",
      "Jul",
      "Ago",
      "Set",
      "Out",
      "Nov",
      "Dez",
    ],
    mv = rec.injuries;
  function plot(vals, labels, line) {
    let low = Math.min(...vals),
      high = Math.max(...vals),
      shade = (v) =>
        high === low
          ? "#8270B8"
          : v === high
            ? "#4C367F"
            : (v - low) / (high - low) >= 0.66
              ? "#6554A4"
              : (v - low) / (high - low) >= 0.33
                ? "#9684C3"
                : "#C6BCE2";
    let w = 500,
      h = 225,
      left = 49,
      right = 480,
      top = 16,
      bottom = 188,
      m = Math.max(1, Math.ceil(Math.max(...vals) / 500) * 500),
      step = (right - left) / vals.length,
      xx = (j) => left + step * (j + 0.5),
      yy = (v) => bottom - ((bottom - top) * v) / m,
      ss = "";
    for (let k = 0; k <= 4; k++) {
      let v = (m * k) / 4,
        Y = yy(v);
      ss += `<line x1="${left}" x2="${right}" y1="${Y}" y2="${Y}" stroke="#e8eaed"/><text x="${left - 7}" y="${Y + 4}" text-anchor="end">${fmt(v)}</text>`;
    }
    if (line) {
      let pts = vals.map((v, j) => `${xx(j)},${yy(v)}`).join(" ");
      ss += `<polygon points="${xx(0)},${bottom} ${pts} ${xx(vals.length - 1)},${bottom}" fill="#EEEAF8"/><polyline points="${pts}" fill="none" stroke="#6554A4" stroke-width="2.7"/>`;
    }
    vals.forEach((v, j) => {
      ss += line
        ? `<circle class="point" cx="${xx(j)}" cy="${yy(v)}" r="3" fill="#6554A4"><title>${labels[j]}: ${fmt(v)}</title></circle>`
        : `<rect class="bar" x="${xx(j) - step * 0.32}" y="${yy(v)}" width="${step * 0.64}" height="${bottom - yy(v)}" rx="2" fill="${shade(v)}"><title>${labels[j]}: ${fmt(v)}</title></rect>`;
      if (!line || j % 3 === 0)
        ss += `<text x="${xx(j)}" y="208" text-anchor="middle">${labels[j]}</text>`;
    });
    return svg(w, h, ss);
  }
  $("injuries").innerHTML =
    plot(mv, months, false) +
    `<div class="legend" style="gap:14px;flex-wrap:wrap"><span><i class="dot" style="background:#C6BCE2"></i>Menor volume</span><span><i class="dot" style="background:#9684C3"></i>Intermediário</span><span><i class="dot" style="background:#6554A4"></i>Maior volume</span><span><i class="dot" style="background:#4C367F"></i>Pico anual</span></div>`;
  let hours = Array.from(
      { length: 24 },
      (_, j) => String(j).padStart(2, "0") + "h",
    ),
    hv = rec.hours;
  $("hours").innerHTML = plot(hv, hours, true);
  let days = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"],
    mat = rec.heat;
  let mx = Math.max(1, ...mat.flat()),
    heat = "";
  let palette = [
    "#F3F0FA",
    "#E7E1F3",
    "#D5CBEA",
    "#C6BCE2",
    "#B0A3D1",
    "#9B8BC5",
    "#8270B8",
    "#6E5CA9",
    "#6554A4",
  ];
  days.forEach((d, k) => {
    heat += `<text x="36" y="${17 + k * 22}" text-anchor="end">${d}</text>`;
    hours.forEach((h, j) => {
      let v = mat[j][k];
      heat += `<rect class="bar" x="${45 + j * 36}" y="${3 + k * 22}" width="32" height="19" rx="2" fill="${palette[Math.min(8, Math.floor((v / mx) * 9))]}"><title>${d} ${h}: ${fmt(v)} ocorrências</title></rect>`;
    });
  });
  hours.forEach((h, j) => {
    if (j % 2 === 0)
      heat += `<text x="${61 + j * 36}" y="170" text-anchor="middle">${h}</text>`;
  });
  $("heat").innerHTML = svg(920, 180, heat);
  let monthData = (yr) => records[yr].months,
    cur = monthData(y),
    prior = comparable ? monthData(y - 1) : null;
  let top = 15,
    bot = 175,
    l = 55,
    r = 900,
    mm = Math.max(
      1,
      Math.ceil(Math.max(...cur, ...(prior || [])) / 2000) * 2000,
    ),
    xx = (j) => l + ((r - l) * j) / 11,
    yy = (v) => bot - ((bot - top) * v) / mm,
    ms = "";
  for (let k = 0; k <= 4; k++) {
    let v = (mm * k) / 4;
    ms += `<line x1="${l}" x2="${r}" y1="${yy(v)}" y2="${yy(v)}" stroke="#E9E6EF"/><text x="${l - 9}" y="${yy(v) + 4}" text-anchor="end">${fmt(v)}</text>`;
  }
  let pts = (a) => a.map((v, j) => `${xx(j)},${yy(v)}`).join(" ");
  ms += `<polygon points="${l},${bot} ${pts(cur)} ${r},${bot}" fill="#F0EDF8"/>`;
  if (prior)
    ms += `<polyline points="${pts(prior)}" fill="none" stroke="#438A88" stroke-width="2" stroke-dasharray="5 4"/>`;
  ms += `<polyline points="${pts(cur)}" fill="none" stroke="#6554A4" stroke-width="2.5"/>`;
  cur.forEach((v, j) => {
    ms += `<circle class="point" cx="${xx(j)}" cy="${yy(v)}" r="4" fill="#6554A4" stroke="white"><title>${months[j]} ${y}: ${fmt(v)}</title></circle><text x="${xx(j)}" y="196" text-anchor="middle">${months[j]}</text>`;
    if (prior)
      ms += `<circle class="point" cx="${xx(j)}" cy="${yy(prior[j])}" r="3" fill="#438A88"><title>${months[j]} ${y - 1}: ${fmt(prior[j])}</title></circle>`;
  });
  $("monthly").innerHTML =
    svg(930, 205, ms) +
    `<div class="legend"><span><i class="dot" style="background:#6554A4"></i>${y}</span>${prior ? `<span><i class="dot" style="background:#438A88"></i>${y - 1}</span>` : ""}</div>`;
  $("summary").innerHTML =
    `<span><b>Causa predominante</b><br>${esc(names[vals.indexOf(Math.max(...vals))] || "Sem informação")}</span><span><b>Horário de maior concentração</b><br>${Math.max(...hv) > 0 ? hours[hv.indexOf(Math.max(...hv))] : "Sem informação"}</span><span><b>Mês com mais ocorrências</b><br>${months[cur.indexOf(Math.max(...cur))]}</span>`;
}
