const $ = (id) => document.getElementById(id);
const records = initialRecords;
const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const fmt = (n) => Math.round(n).toLocaleString("pt-BR"),
  svg = (w, h, s) =>
    `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" font-family="Arial" font-size="11" fill="#5f6368">${s}</svg>`;

// Todas as telas usam a mesma navegação, sem redefinir funções de renderização.
function activateView(view, activeButton) {
  closeTip();
  for (const page of [annualPage, panorama, roadPage])
    page.hidden = page !== view;
  document.querySelectorAll("aside button").forEach((button) => {
    button.classList.toggle(
      "active",
      button.id === activeButton || button.textContent === activeButton,
    );
  });
}

// Mantém a codificação e o download dos dois relatórios CSV em um único lugar.
function downloadCsv(filename, rows, lineEnding = "\r\n") {
  const csv =
    "\uFEFF" +
    rows
      .map((row) =>
        row
          .map(
            (value) =>
              '"' +
              String(value)
                .replace(/^[=+@-]/, "'$&")
                .replaceAll('"', '""') +
              '"',
          )
          .join(";"),
      )
      .join(lineEnding);
  const url = URL.createObjectURL(
    new Blob([csv], { type: "text/csv;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
