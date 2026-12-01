const panMonths = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
const panColors = ["#6554A4", "#B65C60", "#B98A43", "#438A88"],
  panLabels = [
    "Acidentes",
    "Vítimas fatais",
    "Feridos graves",
    "Feridos leves",
  ];
function panLegend(items) {
  return `<div class="legend">${items.map(([n, c]) => `<span><i class="dot" style="background:${c}"></i>${esc(n)}</span>`).join("")}</div>`;
}
function panBox(title, sub, html, wide = false) {
  return `<section class="pan-card ${wide ? "pan-wide" : ""}"><h2>${title}</h2><p>${sub}</p>${html}</section>`;
}
function panSeries(
  yrs,
  series,
  { bars = false, unit = "", height = 235 } = {},
) {
  let w = 850,
    h = height,
    l = 67,
    r = 825,
    t = 18,
    b = h - 35,
    step = (r - l) / Math.max(1, yrs.length),
    x = (i) => l + step * (i + 0.5),
    all = series.flatMap((s) => s.values.filter((v) => v != null)),
    raw = Math.max(1, ...all),
    base = 10 ** Math.floor(Math.log10(raw)),
    max = (Math.ceil((raw / base) * 2) / 2) * base,
    yy = (v) => b - ((b - t) * v) / max;
  let out = "";
  for (let i = 0; i <= 4; i++) {
    let v = (max * i) / 4;
    out += `<line x1="${l}" x2="${r}" y1="${yy(v)}" y2="${yy(v)}" stroke="#e8e5ee" stroke-dasharray="3 3"/><text x="${l - 8}" y="${yy(v) + 4}" text-anchor="end">${unit ? v.toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + unit : fmt(v)}</text>`;
  }
  series.forEach((s, k) => {
    let path = "",
      prev = false;
    s.values.forEach((v, i) => {
      if (v == null) {
        prev = false;
        return;
      }
      path += (prev ? " L" : " M") + x(i) + " " + yy(v);
      prev = true;
    });
    if (!bars)
      out += `<path d="${path}" fill="none" stroke="${s.color}" stroke-width="2.6"/>`;
    s.values.forEach((v, i) => {
      if (v == null) return;
      let label = `${yrs[i]} · ${s.name}: ${unit ? v.toLocaleString("pt-BR", { maximumFractionDigits: 2 }) + unit : fmt(v)}`;
      out += bars
        ? `<rect x="${x(i) - step * 0.31}" y="${yy(v)}" width="${step * 0.62}" height="${Math.max(1, b - yy(v))}" rx="2" fill="${s.color}"><title>${esc(label)}</title></rect>`
        : `<circle cx="${x(i)}" cy="${yy(v)}" r="4.5" fill="${s.color}" stroke="white"><title>${esc(label)}</title></circle>`;
    });
  });
  yrs.forEach((y, i) => {
    if (yrs.length <= 12 || i % 2 === 0 || i === yrs.length - 1)
      out += `<text x="${x(i)}" y="${h - 12}" text-anchor="middle">${y}</text>`;
  });
  return svg(w, h, out) + panLegend(series.map((s) => [s.name, s.color]));
}
function panRank(pairs, color = "#6554A4", limit = 8) {
  let a = pairs.slice(0, limit),
    max = Math.max(1, ...a.map((p) => p[1]));
  return `<div class="pan-rank">${a.map(([n, v], i) => `<div class="pan-rank-row" tabindex="0" data-tip="${esc(n)}: ${fmt(v)}"><span class="pan-index">${String(i + 1).padStart(2, "0")}</span><div><div class="pan-rank-label"><span>${esc(n)}</span><b>${fmt(v)}</b></div><div class="pan-track"><div style="width:${(v / max) * 100}%;background:${color};opacity:${Math.max(0.42, 1 - i * 0.07)}"></div></div></div></div>`).join("")}</div>`;
}
function panDonut(pairs, cols) {
  let sum = pairs.reduce((s, x) => s + x[1], 0),
    c = 2 * Math.PI * 65,
    o = 0,
    s = "";
  pairs.forEach(([n, v], i) => {
    let a = sum ? (c * v) / sum : 0;
    if (a > 0)
      s += `<circle cx="170" cy="86" r="65" fill="none" stroke="${cols[i % cols.length]}" stroke-width="28" stroke-dasharray="${a} ${c - a}" stroke-dashoffset="${-o}" transform="rotate(-90 170 86)"><title>${esc(n)}: ${fmt(v)} (${((100 * v) / sum).toFixed(1)}%)</title></circle>`;
    o += a;
  });
  s += `<text x="170" y="85" text-anchor="middle" font-size="23" font-weight="600" fill="#303747">${fmt(sum)}</text><text x="170" y="102" text-anchor="middle">Total registrado</text>`;
  return (
    svg(340, 180, s) +
    panLegend(
      pairs.map(([n, v], i) => [
        n +
          " · " +
          (sum ? (100 * v) / sum : 0).toLocaleString("pt-BR", {
            maximumFractionDigits: 1,
          }) +
          "%",
        cols[i % cols.length],
      ]),
    )
  );
}
