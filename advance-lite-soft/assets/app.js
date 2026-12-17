/* advance-lite — shell & UI kit */

const ICON_RAW = {
  doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2h9l4 4v16H6z"/><path d="M9 10h7M9 14h7M9 18h4"/></svg>',

  dash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="5" rx="2"/><rect x="13" y="10" width="8" height="11" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/></svg>',
  shop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h16l-1 11H5L4 9Z"/><path d="M8 9V6a4 4 0 0 1 8 0v3"/></svg>',
  flow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4v12"/><path d="m3.5 12.5 3.5 3.5 3.5-3.5"/><path d="M17 20V8"/><path d="m13.5 11.5 3.5-3.5 3.5 3.5"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/></svg>',
  bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6Z"/><path d="M10 19a2 2 0 0 0 4 0"/></svg>',
  globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18"/></svg>',
  chevR: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg>',
  chevL: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 5-7 7 7 7"/></svg>',
  dl: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="m6 10 6 6 6-6"/><path d="M4 21h16"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="2.6"/></svg>',
  eyeoff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4l16 16"/><path d="M9.9 5.2A10.6 10.6 0 0 1 12 5c6.5 0 10 7 10 7a17.4 17.4 0 0 1-2.8 3.8M6.6 6.6C3.8 8.4 2 12 2 12s3.5 7 10 7c1.9 0 3.5-.5 5-1.3"/></svg>',
  refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2.3 6.1"/><path d="M20 5v6h-6"/></svg>',
};
const ICON = Object.fromEntries(Object.entries(ICON_RAW).map(([k, v]) => [k, v.replace("<svg ", '<svg width="1em" height="1em" ')]));

const NAV = [
  { id: "dash", label: "Dashboard", icon: ICON.dash, href: "index.html" },
  { id: "orders", label: "Shop Orders", icon: ICON.shop, href: "orders.html" },
  { id: "channels", label: "Channel Transactions", icon: ICON.flow, href: "channels.html" },
  { id: "statements", label: "Statements", icon: ICON.doc, href: "statements.html" },
];

function shell(active, crumb) {
  const nav = NAV.map(n =>
    `<a class="nav-item ${n.id === active ? "active" : ""}" href="${n.href}">${n.icon}<span>${n.label}</span></a>`).join("");
  document.body.insertAdjacentHTML("afterbegin", `
  <div class="app">
    <aside class="side">
      <div class="brand"><b class="word">Advance</b><span class="sub">Client Portal</span></div>
      <nav class="nav">${nav}</nav>
      <div class="side-foot">
        <div class="lbl">Northwind Trading Co.</div>
        <div class="val" style="font-size:13px;font-family:inherit;color:var(--sub)">Account ADV-10245</div>
        <div class="styles">Styles: <a class="" href="../advance-lite/">Mono</a> · <a class="" href="../advance-lite-noir/">Noir</a> · <a class="" href="../advance-lite-swiss/">Swiss</a> · <a class="cur" href="../advance-lite-soft/">Soft</a></div>
      </div>
    </aside>
    <div class="main">
      <header class="top">
        <div class="crumb">${crumb}</div>
        <div class="top-right">
          <button class="icon-btn" id="eyeBtn" title="Hide amounts">${ICON.eye}</button>
          <button class="icon-btn" title="Search">${ICON.search}</button>
          <button class="icon-btn" title="Notifications" onclick="toast('No new notifications','ok')">${ICON.bell}<span class="dot">2</span></button>
          <button class="lang">${ICON.globe}<span>EN</span></button>
          <div class="avatar">NW</div>
        </div>
      </header>
      <main class="content" id="content"></main>
    </div>
  </div>
  <div class="toasts" id="toasts"></div>
  <div class="scrim" id="scrim"></div>`);
  document.getElementById("eyeBtn").addEventListener("click", toggleAmts);
}

/* ---------- formatting ---------- */
function money(n, ccy = "US$", dash0 = false) {
  if (n === 0 && dash0) return '<span class="muted">—</span>';
  const abs = Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return (n < 0 ? "-" : "") + ccy + abs;
}
function signed(n, ccy = "US$") {
  const cls = n >= 0 ? "pos" : "neg";
  return `<span class="num ${cls}">${(n >= 0 ? "+" : "-")}${ccy}${Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>`;
}
function toggleAmts() {
  const on = document.body.classList.toggle("hide-amt");
  document.getElementById("eyeBtn").innerHTML = on ? ICON.eyeoff : ICON.eye;
  document.querySelectorAll("[data-amt]").forEach(el => {
    if (!el.dataset.raw) el.dataset.raw = el.innerHTML;
    el.innerHTML = on ? "••••••••" : el.dataset.raw;
  });
}
const PILL = {
  "Success": "p-green", "Paid": "p-green", "Completed": "p-green", "Posted": "p-green", "Active": "p-green", "Settled": "p-green",
  "Processing": "p-purple", "Pending": "p-orange", "Action required": "p-orange", "Reconciling": "p-orange", "Awaiting confirmation": "p-orange",
  "Refunded": "p-pink", "Partially refunded": "p-pink", "Failed": "p-red", "Rejected": "p-red",
};
function pill(s) { return `<span class="pill ${PILL[s] || "p-grey"}">${s}</span>`; }
function toast(msg, type = "ok") {
  const el = document.createElement("div");
  el.className = "toast " + type; el.textContent = msg;
  document.getElementById("toasts").appendChild(el);
  setTimeout(() => { el.style.opacity = "0"; el.style.transition = "opacity .3s"; setTimeout(() => el.remove(), 320); }, 2600);
}

/* ---------- data table ---------- */
class DataTable {
  constructor(el, cfg) {
    this.el = typeof el === "string" ? document.querySelector(el) : el;
    this.cfg = Object.assign({ size: 10, rows: [], cols: [], chips: [], chipKey: null, searchKeys: [], searchPh: "Search", right: "", onClick: null, empty: "No records" }, cfg);
    this.page = 1; this.q = ""; this.chip = null;
    this.render();
  }
  filtered() {
    let rs = this.cfg.rows;
    if (this.chip && this.cfg.chipKey) rs = rs.filter(r => this.cfg.chipKey(r) === this.chip);
    if (this.q) { const q = this.q.toLowerCase(); rs = rs.filter(r => this.cfg.searchKeys.some(k => String(r[k] ?? "").toLowerCase().includes(q))); }
    return rs;
  }
  render() {
    const rs = this.filtered(), size = this.cfg.size;
    const pages = Math.max(1, Math.ceil(rs.length / size));
    if (this.page > pages) this.page = pages;
    const view = rs.slice((this.page - 1) * size, this.page * size);
    const chips = this.cfg.chips.length ? `<div class="chips">${this.cfg.chips.map(k => {
      const kk = typeof k === "string" ? k : k.k, lab = typeof k === "string" ? k : k.label;
      return `<button class="chip-btn ${this.chip === kk ? "on" : ""}" data-chip="${kk}">${lab}</button>`;
    }).join("")}</div>` : "";
    const search = this.cfg.searchKeys.length ? `<div class="search">${ICON.search}<input placeholder="${this.cfg.searchPh}" value="${this.q}" data-q></div>` : "";
    this.el.innerHTML = `
      <div class="card">
        <div class="toolbar">${chips}${search}<button class="icon-btn" title="Refresh" data-refresh>${ICON.refresh}</button><div style="margin-left:auto;display:flex;gap:10px">${this.cfg.right}</div></div>
        <table class="tbl"><thead><tr>${this.cfg.cols.map(c => `<th class="${c.r === "right" ? "r" : ""}">${c.t}</th>`).join("")}</tr></thead>
        <tbody>${view.length ? view.map((r, i) => `<tr ${this.cfg.onClick ? 'class="clickable"' : ""} data-i="${(this.page - 1) * size + i}">${this.cfg.cols.map(c => `<td class="${c.r === "right" ? "r" : ""}">${c.render(r)}</td>`).join("")}</tr>`).join("") : `<tr><td colspan="${this.cfg.cols.length}"><div class="empty">${this.cfg.empty}</div></td></tr>`}</tbody></table>
        <div class="tfoot"><span>Total ${rs.length} items</span>
          <div class="pager"><span class="small muted">Rows per page ${size}</span>
            <button class="pg-btn" data-pg="prev" ${this.page === 1 ? "disabled" : ""}>${ICON.chevL}</button>
            <span class="small num">Page ${this.page} of ${pages}</span>
            <button class="pg-btn" data-pg="next" ${this.page === pages ? "disabled" : ""}>${ICON.chevR}</button>
          </div></div>
      </div>`;
    this.el.querySelectorAll("[data-chip]").forEach(b => b.addEventListener("click", () => {
      const kk = b.dataset.chip === "null" ? null : b.dataset.chip;
      this.chip = this.chip === kk ? null : kk; this.page = 1; this.render();
    }));
    const qi = this.el.querySelector("[data-q]");
    if (qi) qi.addEventListener("input", () => { this.q = qi.value; this.page = 1; this.render(); const nn = this.el.querySelector("[data-q]"); nn.focus(); nn.setSelectionRange(nn.value.length, nn.value.length); });
    this.el.querySelector("[data-pg=prev]")?.addEventListener("click", () => { this.page--; this.render(); });
    this.el.querySelector("[data-pg=next]")?.addEventListener("click", () => { this.page++; this.render(); });
    this.el.querySelector("[data-refresh]")?.addEventListener("click", () => toast("Synced with latest data (17:42 UTC+0)", "ok"));
    if (this.cfg.onClick) this.el.querySelectorAll("tbody tr[data-i]").forEach(tr => tr.addEventListener("click", () => this.cfg.onClick(this.filtered()[+tr.dataset.i])));
  }
}

/* ---------- charts ---------- */
function lineChart(svg, series, { color = "#ffffff", labels = null, axes = true } = {}) {
  const W = svg.clientWidth || 420, H = svg.clientHeight || 96, P = axes ? { t: 10, r: 8, b: 16, l: 34 } : { t: 6, r: 4, b: 6, l: 4 };
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  const max = Math.max(...series) * 1.06, min = Math.min(...series) * .94;
  const x = i => P.l + (W - P.l - P.r) * i / (series.length - 1);
  const y = v => P.t + (H - P.t - P.b) * (1 - (v - min) / (max - min || 1));
  const pts = series.map((v, i) => [x(i), y(v)]);
  const d = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
  let g = `<path d="${d}" fill="none" stroke="${color}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/>`;
  g += `<circle cx="${pts[pts.length - 1][0]}" cy="${pts[pts.length - 1][1]}" r="2.8" fill="${color}"/>`;
  if (axes) {
    for (let i = 0; i <= 2; i++) {
      const v = min + (max - min) * i / 2;
      g += `<line x1="${P.l}" x2="${W - P.r}" y1="${y(v)}" y2="${y(v)}" stroke="#ecece6" stroke-dasharray="1 3"/>`;
      g += `<text x="${P.l - 6}" y="${y(v) + 3.5}" text-anchor="end" font-size="10" fill="#97978f">$${v.toFixed(0)}k</text>`;
    }
    if (labels) { const step = Math.ceil(series.length / 5); for (let i = 0; i < series.length; i += step) g += `<text x="${x(i)}" y="${H - 3}" text-anchor="middle" font-size="10" fill="#97978f">${labels[i]}</text>`; }
  }
  svg.innerHTML = g;
}
