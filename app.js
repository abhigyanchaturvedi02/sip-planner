import { stepUpSip, lumpSum, requiredSip, spreadOut } from "./calc.js";
import { setupTabs } from "./tabs.js";

const $ = (id) => document.getElementById(id);

// Reads a box and keeps it inside its own limits, so a half-typed or silly number can't break the maths.
function num(id) {
  const box = $(id), min = Number(box.min), max = Number(box.max);
  const typed = Number.parseFloat(box.value);
  const value = Math.min(max, Math.max(min, Number.isFinite(typed) ? typed : min));
  const off = typed !== value;
  if (off) box.setAttribute("aria-invalid", "true");
  else box.removeAttribute("aria-invalid");
  let hint = box.parentElement.querySelector(".hint");
  if (off && !hint) box.parentElement.append((hint = Object.assign(document.createElement("span"), { className: "hint" })));
  if (hint) hint.textContent = off ? `Enter ${inr.format(min)} to ${inr.format(max)}. Using ${inr.format(value)} for now.` : "";
  return value;
}
const whole = (id) => Math.round(num(id));

// ₹ in the Indian system, short form for big numbers (12.3 L, 1.45 Cr).
const inr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
function money(x, short = false) {
  if (short && x >= 1e7) return `₹${(x / 1e7).toFixed(2)} Cr`;
  if (short && x >= 1e5) return `₹${(x / 1e5).toFixed(1)} L`;
  return `₹${inr.format(Math.round(x))}`;
}
function stat(label, value, sub = "") {
  return `<div class="stat"><span>${label}</span><strong>${value}</strong>${sub ? `<em>${sub}</em>` : ""}</div>`;
}

// ---------- Step-up SIP ----------
function drawChart(svg, rows) {
  const w = svg.clientWidth || 600, h = 260, pad = { l: 56, r: 12, t: 12, b: 28 };
  svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
  const max = rows.at(-1).value || 1;
  const bw = (w - pad.l - pad.r) / rows.length;
  const y = (v) => h - pad.b - (v / max) * (h - pad.t - pad.b);
  let out = "";
  for (let i = 0; i <= 4; i++) {
    const v = (max * i) / 4, yy = y(v);
    out += `<line x1="${pad.l}" x2="${w - pad.r}" y1="${yy}" y2="${yy}" class="grid"/>`;
    out += `<text x="${pad.l - 6}" y="${yy + 4}" text-anchor="end">${money(v, true)}</text>`;
  }
  rows.forEach((r, i) => {
    const x = pad.l + i * bw + bw * 0.15, bwi = bw * 0.7;
    out += `<rect class="val" x="${x}" y="${y(r.value)}" width="${bwi}" height="${h - pad.b - y(r.value)}"><title>Year ${r.year}: ${money(r.value)}</title></rect>`;
    out += `<rect class="inv" x="${x}" y="${y(r.invested)}" width="${bwi}" height="${h - pad.b - y(r.invested)}"><title>Year ${r.year}: put in ${money(r.invested)}</title></rect>`;
    if (rows.length <= 20 || r.year % 5 === 0)
      out += `<text x="${x + bwi / 2}" y="${h - 8}" text-anchor="middle">${r.year}</text>`;
  });
  svg.innerHTML = out;
}

let lastRows = [];
function renderSip() {
  const p = { monthly: num("sip-amount"), stepUpPct: num("sip-step"), returnPct: num("sip-ret"), years: whole("sip-years"), inflationPct: num("sip-inf") };
  const rows = stepUpSip(p);
  const last = rows.at(-1);
  lastRows = rows;
  $("sip-stats").innerHTML =
    stat("You put in", money(last.invested, true)) +
    stat("It grows to", money(last.value, true), `${(last.value / last.invested).toFixed(1)}× your money`) +
    stat("In today's money", money(last.real, true), `after ${p.inflationPct}% inflation`) +
    stat("Last year's SIP", money(last.sip), "a month");
  drawChart($("sip-chart"), rows);
  $("sip-table").innerHTML =
    `<thead><tr><th>Year</th><th>Monthly SIP</th><th>Put in</th><th>Value</th><th>Today's money</th></tr></thead><tbody>` +
    rows.map((r) => `<tr><td>${r.year}</td><td>${money(r.sip)}</td><td>${money(r.invested)}</td><td>${money(r.value)}</td><td>${money(r.real)}</td></tr>`).join("") +
    `</tbody>`;
}

// ---------- Goal ----------
function renderGoal() {
  const p = { target: num("goal-target"), years: whole("goal-years"), returnPct: num("goal-ret"), inflationPct: num("goal-inf"), stepUpPct: num("goal-step") };
  const flat = requiredSip({ ...p, stepUpPct: 0 });
  const stepped = requiredSip(p);
  $("goal-stats").innerHTML =
    stat("Goal in future money", money(stepped.future, true), `${money(p.target, true)} today`) +
    stat("Flat SIP needed", money(flat.monthly), "every month") +
    stat(`Starting SIP with ${p.stepUpPct}% step-up`, money(stepped.monthly), "then raise it each year");
  $("goal-note").textContent = `Inflation makes ${money(p.target, true)} cost ${money(stepped.future, true)} in ${p.years} years. A yearly step-up lets you start smaller and grow the SIP with your income.`;
}

// ---------- Compare ----------
function renderCompare() {
  const amount = num("cmp-amount"), ret = num("cmp-ret"), years = whole("cmp-years");
  const { months, value: sip } = spreadOut({ amount, months: whole("cmp-months"), returnPct: ret, years });
  const lump = lumpSum({ amount, returnPct: ret, years });
  const max = Math.max(lump, sip);
  const bar = (label, v, cls) => `<div class="bar"><span>${label}</span><div><i class="${cls}" style="width:${(v / max) * 100}%"></i></div><strong>${money(v, true)}</strong></div>`;
  $("cmp-bars").innerHTML = bar("Lump sum today", lump, "a") + bar(`SIP over ${months} months`, sip, "b");
  $("cmp-note").textContent = `On these numbers, spreading it out costs ${money(lump - sip, true)}.` + (months < whole("cmp-months") ? ` The SIP is shortened to ${months} months so it fits inside ${years} ${years === 1 ? "year" : "years"}.` : "");
}

// ---------- Tabs ----------
let view = "sip";
const openTab = setupTabs((name) => {
  view = name;
  try { localStorage.setItem("sip-tab", name); } catch {}
});

// ---------- Wiring, remembered inputs and shared links ----------
const forms = { "f-sip": renderSip, "f-goal": renderGoal, "f-cmp": renderCompare };
const KEY = "sip-planner-inputs";
const boxes = [...document.querySelectorAll("main input")];
let saved = {};
try { saved = JSON.parse(localStorage.getItem(KEY) || "{}") ?? {}; } catch {}
const link = new URLSearchParams(location.search);
for (const box of boxes) {
  const value = link.get(box.id) ?? saved[box.id];
  if (value != null) box.value = value;
}
for (const [id, render] of Object.entries(forms)) {
  $(id).addEventListener("input", (e) => {
    saved[e.target.id] = e.target.value;
    try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch {}
    $("shared").textContent = "";
    render();
  });
  $(id).addEventListener("submit", (e) => e.preventDefault());
  render();
}
new ResizeObserver(() => lastRows.length && drawChart($("sip-chart"), lastRows)).observe($("sip-chart"));

let remembered = null;
try { remembered = localStorage.getItem("sip-tab"); } catch {}
openTab(link.get("tab") ?? remembered);

$("share").addEventListener("click", async () => {
  const url = new URL(location.pathname, location.href);
  url.searchParams.set("tab", view);
  for (const box of $(`view-${view}`).querySelectorAll("input")) url.searchParams.set(box.id, box.value);
  try {
    await navigator.clipboard.writeText(url.href);
    $("shared").textContent = "Copied. Anyone who opens it sees these numbers.";
  } catch {
    history.replaceState(null, "", url);
    $("shared").textContent = "Your browser blocked copying, so the link is in the address bar.";
  }
});
