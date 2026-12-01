const tip = document.createElement("div");
tip.id = "chart-tooltip";
tip.setAttribute("role", "tooltip");
document.body.appendChild(tip);
let activeMark = null;
function closeTip() {
  tip.style.display = "none";
  activeMark?.classList.remove("tip-active");
  activeMark = null;
}

function prepareTips(root = annualPage) {
  closeTip();
  root.querySelectorAll("svg title").forEach((title) => {
    const mark = title.parentElement;
    mark.dataset.tip = title.textContent;
    mark.setAttribute("tabindex", "0");
    mark.setAttribute("aria-label", title.textContent);
    title.remove();
  });
}
function openTip(mark, x, y) {
  if (!mark) return;
  if (activeMark !== mark) {
    activeMark?.classList.remove("tip-active");
    activeMark = mark;
    mark.classList.add("tip-active");
  }
  const raw = mark.dataset.tip;
  const split = raw.lastIndexOf(": ");
  const heading = split >= 0 ? raw.slice(0, split) : "Valor";
  const value = split >= 0 ? raw.slice(split + 2) : raw;
  const host = mark.closest("#causes,#road,#injuries,#hours,#heat,#monthly");
  const label =
    {
      causes: "Ocorrências",
      road: "Ocorrências",
      injuries: "Feridos graves",
      hours: "Ocorrências",
      heat: "",
      monthly: "Ocorrências",
    }[host?.id] || "";
  tip.replaceChildren();
  const title = document.createElement("strong");
  title.textContent = heading;
  const row = document.createElement("div");
  row.className = "tip-value";
  const dot = document.createElement("i");
  dot.className = "tip-dot";
  const color = mark.getAttribute("fill");
  dot.style.background =
    color && color !== "none"
      ? color
      : mark.getAttribute("stroke") || "#6554A4";
  const val = document.createElement("span");
  val.textContent =
    (label && !value.toLowerCase().includes(label.toLowerCase())
      ? label + ": "
      : "") + value;
  row.append(dot, val);
  tip.append(title, row);
  tip.style.display = "block";
  const w = tip.offsetWidth,
    h = tip.offsetHeight;
  tip.style.left = Math.max(8, Math.min(x + 14, innerWidth - w - 8)) + "px";
  tip.style.top =
    Math.max(8, y + h + 18 > innerHeight ? y - h - 12 : y + 14) + "px";
}
function markAt(e) {
  return e.target.closest?.("[data-tip]");
}
document.addEventListener("pointermove", (e) => {
  if (e.pointerType === "touch") return;
  const mark = markAt(e);
  if (mark) openTip(mark, e.clientX, e.clientY);
  else closeTip();
});
document.addEventListener("pointerdown", (e) => {
  const mark = markAt(e);
  if (mark) openTip(mark, e.clientX, e.clientY);
  else closeTip();
});
document.addEventListener("focusin", (e) => {
  const mark = markAt(e);
  if (mark) {
    const b = mark.getBoundingClientRect();
    openTip(mark, b.left + b.width / 2, b.top + b.height / 2);
  }
});
document.addEventListener("focusout", closeTip);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeTip();
});
window.addEventListener("scroll", closeTip, true);
window.addEventListener("resize", closeTip);
// Expand line chart hit areas without altering the visual points.
function expandPoints() {
  for (const id of ["hours", "monthly"]) {
    const root = document.querySelector("#" + id + " svg");
    if (!root) continue;
    root.querySelectorAll("circle.point[data-tip]").forEach((mark) => {
      const hit = mark.cloneNode(false);
      hit.setAttribute("r", "11");
      hit.setAttribute("fill", "transparent");
      hit.setAttribute("stroke", "none");
      hit.setAttribute("tabindex", "-1");
      hit.removeAttribute("aria-label");
      hit.classList.remove("point");
      root.appendChild(hit);
    });
  }
}
