const annualPage = $("annualReport");
const panorama = $("panorama");
const roadPage = $("roadProfile");

function show(selectedYear) {
  if (!records[selectedYear]) return;
  activateView(annualPage, String(selectedYear));
  renderAnnual(selectedYear);
  prepareTips(annualPage);
  expandPoints();
  $("next").disabled = false;
  $("next").onclick =
    selectedYear === 2025 ? showPanorama : () => show(year + 1);
  $("counter").textContent = selectedYear - 2006 + " de 20";
}

$("years").innerHTML =
  Object.keys(records)
    .map((year) => '<button onclick="show(' + year + ')">' + year + "</button>")
    .join("") +
  '<div class="pan-nav"><button id="panBtn" onclick="showPanorama()">Panorama histórico</button></div>' +
  '<div class="pan-nav"><button id="roadBtn" onclick="showRoad()">Minha Rodovia</button></div>';

if (new URLSearchParams(location.search).get("vista") === "rodovia") showRoad();
else show(2007);
