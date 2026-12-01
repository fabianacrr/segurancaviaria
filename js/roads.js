const ufNames = {
  AC: "Acre",
  AL: "Alagoas",
  AP: "Amapá",
  AM: "Amazonas",
  BA: "Bahia",
  CE: "Ceará",
  DF: "Distrito Federal",
  ES: "Espírito Santo",
  GO: "Goiás",
  MA: "Maranhão",
  MT: "Mato Grosso",
  MS: "Mato Grosso do Sul",
  MG: "Minas Gerais",
  PA: "Pará",
  PB: "Paraíba",
  PR: "Paraná",
  PE: "Pernambuco",
  PI: "Piauí",
  RJ: "Rio de Janeiro",
  RN: "Rio Grande do Norte",
  RS: "Rio Grande do Sul",
  RO: "Rondônia",
  RR: "Roraima",
  SC: "Santa Catarina",
  SP: "São Paulo",
  SE: "Sergipe",
  TO: "Tocantins",
};
let roadInit = false;
function showRoad() {
  activateView(roadPage, "roadBtn");
  document.querySelector("header small").textContent = "Minha Rodovia · PRF";
  if (roadInit) return;
  roadInit = true;
  let p = new URLSearchParams(location.search);
  roadPage.innerHTML = `<div class="heading"><div><div class="eyebrow">OBSERVATÓRIO / CONSULTA LOCAL</div><h1>Minha Rodovia</h1><div class="sub">Conheça o histórico registrado no trecho que você pretende percorrer.</div></div></div><div class="roadControls"><label>Estado<select id="rUF">${roadStates
    .sort((a, b) => ufNames[a].localeCompare(ufNames[b]))
    .map((u) => `<option value="${u}">${ufNames[u]}</option>`)
    .join(
      "",
    )}</select></label><label>Rodovia<select id="rBR"></select></label><label>Período<select id="rYear"><option value="all">2021–2025</option>${[2025, 2024, 2023, 2022, 2021].map((y) => `<option>${y}</option>`).join("")}</select></label><label>Trecho<select id="rKm"></select></label><button id="rGo">Consultar</button></div><p class="roadHint">Recorte de 2021 a 2025. Os trechos são agrupados em intervalos fixos de 10 km, com limite final exclusivo.</p><div id="rResult" aria-live="polite"></div>`;
  $("rUF").value = roadStates.includes(p.get("uf")) ? p.get("uf") : "PE";
  if ([...$("rYear").options].some((o) => o.value === p.get("ano")))
    $("rYear").value = p.get("ano");
  $("rUF").onchange = () => {
    updateRoadState();
  };
  $("rBR").onchange = $("rYear").onchange = () => {
    roadSelectKm();
    roadClear();
  };
  $("rKm").onchange = roadClear;
  $("rGo").onclick = roadRender;
  updateRoadState({ br: p.get("br") || "232", km: p.get("km"), render: true });
}
function roadClear() {
  $("rResult").innerHTML =
    '<p class="roadHint">Clique em Consultar para atualizar a ficha.</p>';
}
function roadSelectBR(b) {
  let a = Object.keys(roadData.data[$("rUF").value]).sort((x, y) => +x - +y);
  $("rBR").innerHTML = a
    .map((x) => `<option value="${x}">BR-${x.padStart(3, "0")}</option>`)
    .join("");
  if (a.includes(b)) $("rBR").value = b;
}
function roadYears() {
  let a = roadData.data[$("rUF").value][$("rBR").value];
  return $("rYear").value === "all"
    ? Object.values(a)
    : [a[$("rYear").value] || {}];
}
function roadSelectKm(k) {
  let a = [...new Set(roadYears().flatMap((o) => Object.keys(o)))]
    .filter((x) => +x >= 0)
    .sort((a, b) => +a - +b);
  $("rKm").innerHTML =
    '<option value="all">Rodovia inteira no estado</option>' +
    a
      .map(
        (x) =>
          `<option value="${x}">Km ${+x * 10} a &lt; ${+x * 10 + 10}</option>`,
      )
      .join("");
  if (a.includes(k)) $("rKm").value = k;
}

function roadRender() {
  let u = $("rUF").value,
    b = $("rBR").value,
    y = $("rYear").value,
    k = $("rKm").value,
    ys = roadYears(),
    all = ys.flatMap(Object.entries),
    entries = all.filter(([key]) => k === "all" || key === k),
    v = [0, 0, 0, 0, [0, 0, 0, 0], [0, 0], [0, 0, 0, 0], {}, [0, 0, 0]];
  entries.forEach(([, a]) => {
    for (let i = 0; i < 4; i++) v[i] += a[i];
    for (let i of [4, 5, 6, 8]) a[i].forEach((n, j) => (v[i][j] += n));
    Object.entries(a[7]).forEach(([j, n]) => (v[7][j] = (v[7][j] || 0) + n));
  });
  let total = all.reduce((s, [, a]) => s + a[0], 0),
    known = all.filter(([key]) => +key >= 0).reduce((s, [, a]) => s + a[0], 0),
    label = `BR-${b.padStart(3, "0")} / ${u}`,
    period = y === "all" ? "2021–2025" : y,
    segment =
      k === "all"
        ? "Rodovia inteira no estado"
        : `Km ${+k * 10} a < ${+k * 10 + 10}`,
    types = Object.entries(v[7])
      .map(([i, n]) => [roadData.types[i], n])
      .sort((a, b) => b[1] - a[1]),
    hours = ["00h–05h", "06h–11h", "12h–17h", "18h–23h"],
    days = ["Dias úteis", "Fim de semana"],
    roads = ["Simples", "Dupla", "Múltipla", "Outros / não informado"];
  let pair = (labels, vals) => labels.map((x, i) => [x, vals[i]]),
    section = (title, sub, pairs) => panBox(title, sub, panRank(pairs));
  let url = new URL(location.href);
  url.search = "";
  url.searchParams.set("vista", "rodovia");
  url.searchParams.set("uf", u);
  url.searchParams.set("br", b);
  url.searchParams.set("ano", y);
  url.searchParams.set("km", k);
  history.replaceState(null, "", url);
  $("rResult").innerHTML =
    `<div class="roadTitle"><div><div class="eyebrow">FICHA DO TRECHO</div><h2>${label}</h2><p>${esc(segment)} · ${period}</p></div><div class="roadActions"><button id="rCopy">Copiar link</button><button id="rCSV">Exportar CSV</button><button onclick="window.print()">Imprimir / PDF</button></div></div>${v[0] === 0 ? '<p class="roadHint">Nenhuma ocorrência localizada nesse recorte. Isso não significa ausência de acidentes.</p>' : ""}<div class="pan-kpis">${panLabels.map((n, i) => `<div class="pan-kpi" style="--metric:${panColors[i]}"><span>${n}</span><strong>${fmt(v[i])}</strong><small>${i && v[8][i - 1] ? fmt(v[8][i - 1]) + " registros sem valor" : "Registros PRF"}</small></div>`).join("")}</div><div class="roadCoverage">${fmt(known)} de ${fmt(total)} registros da rodovia no estado têm quilometragem numérica válida no período. ${v[0] < 30 ? "Amostra pequena: são exibidas contagens, sem percentuais." : ""}</div><div class="pan-grid">${section("Faixas horárias", "Ocorrências com horário válido", pair(hours, v[4]))}${section("Dias da semana", "Dias úteis e fins de semana; não são taxas por dia", pair(days, v[5]))}${section("Tipos de acidente", "Classificações registradas · até 5 categorias", types.slice(0, 5))}${section("Tipos de pista", "Contagens no recorte selecionado", pair(roads, v[6]))}</div>${preventiveGuide(types, v[0], label, segment, period)}<div class="roadLimits"><h3>Como interpretar esta ficha</h3><p>Mais registros não significam necessariamente maior risco: não há volume de tráfego nem extensão percorrida por veículos. O histórico não prevê acidentes futuros nem condições atuais da via. As classificações são as registradas pela PRF e podem mudar. Os intervalos de km são fixos, não uma rota calculada. Registros sem UF ou BR válida não integram esta consulta.</p></div><footer>Fonte: PRF · bases por ocorrência de 2021 a 2025 · elaboração do grupo.</footer>`;
  $("rCopy").onclick = async () => {
    try {
      await navigator.clipboard.writeText(url.href);
      $("rCopy").textContent = "Link copiado";
    } catch {
      prompt("Copie o link", url.href);
    }
  };
  $("rCSV").onclick = () => {
    let rows = [
      ["UF", "BR", "Trecho", "Periodo", "Indicador", "Categoria", "Valor"],
      ...panLabels.map((n, i) => [u, b, segment, period, "Total", n, v[i]]),
      ...[
        ["Horario", pair(hours, v[4])],
        ["Dia", pair(days, v[5])],
        ["Tipo de acidente", types],
        ["Pista", pair(roads, v[6])],
      ].flatMap(([n, a]) =>
        a.map(([c, val]) => [u, b, segment, period, n, c, val]),
      ),
    ];
    downloadCsv(`ficha_BR${b}_${u}_${period}.csv`, rows, "\n");
  };
}

// Somente o estado selecionado é carregado; as próximas consultas reutilizam o cache.
let roadRequestId = 0;
async function updateRoadState({ br, km, render = false } = {}) {
  const requestId = ++roadRequestId;
  const uf = $("rUF").value;
  const controls = ["rBR", "rYear", "rKm", "rGo"].map($);
  controls.forEach((control) => (control.disabled = true));
  $("rResult").textContent = "Carregando os dados da rodovia…";
  try {
    await loadRoadData(uf);
    if (requestId !== roadRequestId) return;
    roadSelectBR(br);
    roadSelectKm(km);
    if (render && !roadPage.hidden) roadRender();
    else roadClear();
  } catch (error) {
    if (requestId !== roadRequestId) return;
    console.error("Falha ao carregar os dados de " + uf, error);
    $("rResult").innerHTML =
      '<p class="roadHint">Não foi possível carregar os dados. <button id="roadRetry" type="button">Tentar novamente</button></p>';
    $("roadRetry").onclick = () => updateRoadState({ br, km, render });
  } finally {
    if (requestId === roadRequestId) {
      controls.forEach((control) => (control.disabled = !roadData.data[uf]));
    }
  }
}
