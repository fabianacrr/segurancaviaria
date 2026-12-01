let panStart = 2007,
  panEnd = 2025;
function showPanorama() {
  activateView(panorama, "panBtn");
  document.querySelector("header small").textContent = "Panorama histórico";
  let yrs = Array.from(
      { length: panEnd - panStart + 1 },
      (_, i) => panStart + i,
    ),
    data = yrs.map((y) => records[y] || null),
    valid = data.filter(Boolean),
    coverage = valid.length,
    tot = panLabels.map((_, i) => valid.reduce((s, r) => s + r.metrics[i], 0));
  let options = (n) =>
    Array.from(
      { length: 19 },
      (_, i) =>
        `<option ${2007 + i === n ? "selected" : ""}>${2007 + i}</option>`,
    ).join("");
  let head = `<div class="pan-head"><div><div class="eyebrow">OBSERVATÓRIO / ANÁLISE HISTÓRICA</div><h1>Panorama da segurança viária</h1><div class="sub">Brasil · Rodovias federais</div></div><div class="pan-filter"><label>De <select id="panStart">${options(panStart)}</select></label><label>Até <select id="panEnd">${options(panEnd)}</select></label></div></div><div class="pan-coverage"><span>${"Bases PRF · " + coverage + " de " + yrs.length + " anos disponíveis"}</span><div class="pan-cover-track"><i style="width:${(coverage / yrs.length) * 100}%"></i></div><b>${panStart}–${panEnd}</b></div>`;
  if (!coverage) {
    panorama.innerHTML =
      head +
      '<div class="pan-empty">Nenhum ano com dados importados neste intervalo.</div>';
    bindPan();
    return;
  }
  let series = (i) => ({
      name: panLabels[i],
      color: panColors[i],
      values: data.map((r) => (r ? r.metrics[i] : null)),
    }),
    rank = (i) =>
      yrs
        .flatMap((y, j) => (data[j] ? [[String(y), data[j].metrics[i]]] : []))
        .sort((a, b) => b[1] - a[1]),
    sumArr = (k) =>
      valid[0][k].map((_, i) =>
        valid.reduce((s, r) => s + (r[k]?.[i] || 0), 0),
      ),
    sumPairs = (k) => {
      let m = new Map();
      valid.forEach((r) =>
        (r[k] || []).forEach(([n, v]) => m.set(n, (m.get(n) || 0) + v)),
      );
      return [...m].sort((a, b) => b[1] - a[1]);
    };
  let cards = panLabels
    .map((n, i) => {
      let vals = series(i).values,
        hi = Math.max(1, ...vals.filter((v) => v != null)),
        lo = 0,
        pts = "",
        prev = false;
      vals.forEach((v, j) => {
        if (v == null) {
          prev = false;
          return;
        }
        pts +=
          (prev ? " L" : " M") +
          (5 + (j * 140) / Math.max(1, vals.length - 1)) +
          " " +
          (29 - (v / hi) * 24);
        prev = true;
      });
      let a = data[0],
        z = data.at(-1),
        change =
          yrs.length > 1 && a && z && a.metrics[i]
            ? ((z.metrics[i] / a.metrics[i] - 1) * 100).toLocaleString(
                "pt-BR",
                { maximumFractionDigits: 1 },
              ) + "% no intervalo"
            : "Acumulado dos anos disponíveis";
      return `<div class="pan-kpi" style="--metric:${panColors[i]}"><span>${n}</span><strong>${fmt(tot[i])}</strong><small>${change}</small><svg viewBox="0 0 150 32" aria-hidden="true"><path d="${pts}" stroke="${panColors[i]}" stroke-width="1.8" fill="none"/></svg></div>`;
    })
    .join("");
  let rates = data.map((r) =>
      r && r.metrics[0] ? (100 * r.metrics[1]) / r.metrics[0] : null,
    ),
    road = sumPairs("road"),
    causes = sumPairs("fullCauses"),
    heat = Array.from({ length: 24 }, (_, h) =>
      Array.from({ length: 7 }, (_, d) =>
        valid.reduce((s, r) => s + (r.heat?.[h]?.[d] || 0), 0),
      ),
    ),
    mx = Math.max(1, ...heat.flat()),
    hs = "",
    days = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
  days.forEach((d, i) => {
    hs += `<text x="34" y="${18 + i * 23}" text-anchor="end">${d}</text>`;
    heat.forEach((row, j) => {
      let v = row[i],
        c = ["#F1EDF8", "#D5CBEA", "#B0A3D1", "#8270B8", "#51408A"][
          Math.min(4, Math.floor((v / mx) * 5))
        ];
      hs += `<rect x="${44 + j * 35}" y="${3 + i * 23}" width="31" height="20" rx="2" fill="${c}"><title>${d} ${String(j).padStart(2, "0")}h: ${fmt(v)} ocorrências</title></rect>`;
    });
  });
  for (let j = 0; j < 24; j += 2)
    hs += `<text x="${59 + j * 35}" y="179" text-anchor="middle">${String(j).padStart(2, "0")}h</text>`;
  let content =
    panBox(
      "Evolução dos sinistros",
      "Ocorrências por ano · lacunas indicam anos sem base",
      panSeries(yrs, [series(0)], { bars: true }),
      true,
    ) +
    panBox(
      "Perfil das vítimas",
      "Distribuição acumulada por gravidade",
      panDonut(
        panLabels.slice(1).map((n, i) => [n, tot[i + 1]]),
        panColors.slice(1),
      ),
    ) +
    panBox("Ranking anual", "Anos com mais ocorrências", panRank(rank(0))) +
    panBox(
      "Evolução das vítimas",
      "Totais anuais por classificação",
      panSeries(yrs, [series(1), series(2), series(3)]),
      true,
    ) +
    panBox(
      "Mortes por 100 acidentes",
      "Indicador de gravidade · não equivale a risco por exposição",
      panSeries(
        yrs,
        [
          {
            name: "Mortes por 100 acidentes",
            color: panColors[1],
            values: rates,
          },
        ],
        { height: 220 },
      ),
      true,
    ) +
    panBox(
      "Principais causas registradas",
      "Categorias originais das bases; a nomenclatura varia ao longo da série",
      panRank(causes, "#6554A4", 10),
    ) +
    panBox(
      "Distribuição por tipo de pista",
      "Ocorrências acumuladas",
      panDonut(road, ["#6554A4", "#438A88", "#D4A254", "#444B5B"]),
    ) +
    panBox(
      "Sazonalidade",
      "Ocorrências acumuladas por mês",
      panSeries(
        panMonths,
        [{ name: "Acidentes", color: "#6554A4", values: sumArr("months") }],
        { bars: true },
      ),
      true,
    ) +
    panBox(
      "Concentração por dia e horário",
      "Ocorrências com horário válido",
      svg(900, 190, hs) +
        `<div class="heatlegend">Menor intensidade ${["#F1EDF8", "#D5CBEA", "#B0A3D1", "#8270B8", "#51408A"].map((c) => `<i style="background:${c}"></i>`).join("")} Maior intensidade</div>`,
      true,
    ) +
    panBox(
      "Distribuição horária",
      "Ocorrências por hora do dia",
      panSeries(
        Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0") + "h"),
        [{ name: "Acidentes", color: "#6554A4", values: sumArr("hours") }],
      ),
      true,
    ) +
    panBox(
      "Anos com mais vítimas fatais",
      "Ranking de mortes registradas",
      panRank(rank(1), "#B65C60"),
    ) +
    panBox(
      "Anos com mais feridos graves",
      "Ranking de vítimas graves",
      panRank(rank(2), "#B98A43"),
    );
  panorama.innerHTML =
    head +
    `<div class="pan-kpis">${cards}</div><div class="pan-section">Evolução e perfil das ocorrências</div><div class="pan-grid">${content}</div><footer><span>Fonte: Polícia Rodoviária Federal · bases anuais fornecidas pelo grupo</span><button class="pan-back" onclick="show(2025)">‹ 2025</button></footer>`;
  bindPan();
  prepareTips(panorama);
}
function bindPan() {
  ["panStart", "panEnd"].forEach((id) =>
    $(id).addEventListener("change", () => {
      panStart = +$("panStart").value;
      panEnd = +$("panEnd").value;
      if (panStart > panEnd) {
        if (id === "panStart") panEnd = panStart;
        else panStart = panEnd;
      }
      showPanorama();
    }),
  );
}
