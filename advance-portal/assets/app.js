/* Advance Client Portal — shared shell & UI kit (prototype) */

const ICON_RAW = {
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/></svg>',
  wallet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="14" rx="3"/><path d="M3 10h18"/><circle cx="16.5" cy="15" r="1.3" fill="currentColor" stroke="none"/></svg>',
  shop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h16l-1 11H5L4 9Z"/><path d="M8 9V6a4 4 0 0 1 8 0v3"/></svg>',
  doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2h9l4 4v16H6z"/><path d="M9 10h7M9 14h7M9 18h4"/></svg>',
  credit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="5.5" width="19" height="13" rx="3"/><path d="M2.5 10h19"/><path d="M6 15h4"/></svg>',
  cog: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/></svg>',
  bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6Z"/><path d="M10 19a2 2 0 0 0 4 0"/></svg>',
  globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18"/></svg>',
  chevR: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg>',
  chevL: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 5-7 7 7 7"/></svg>',
  dl: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="m6 10 6 6 6-6"/><path d="M4 21h16"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="2.6"/></svg>',
  refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2.3 6.1"/><path d="M20 5v6h-6"/></svg>',
  ext: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6"/><path d="M20 4 10 14"/><path d="M18 13v7H4V6h7"/></svg>',
  sliders: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 8h10M18 8h2M4 16h2M10 16h10"/><circle cx="16" cy="8" r="2"/><circle cx="8" cy="16" r="2"/></svg>',
};

/* 统一图标尺寸：内联 SVG 不写宽高会被浏览器撑大（默认替换尺寸规则），
   这里统一注入 1em，随字号缩放；图表 SVG 不走 ICON，不受影响 */
const ICON = Object.fromEntries(Object.entries(ICON_RAW).map(([k, v]) =>
  [k, v.replace("<svg ", '<svg width="1em" height="1em" ')]));

const NAV = [
  { id: "home", label: "Home", icon: ICON.home, href: "index.html" },
  { id: "wallets", label: "Wallets", icon: ICON.wallet, children: [
    { label: "Balances", href: "wallets.html" },
    { label: "Transactions", href: "wallets.html#transactions" },
    { label: "Transfers", href: "wallets.html#transfers" },
    { label: "Deposits", href: "wallets.html#deposits" },
  ]},
  { id: "shops", label: "Shops & Revenue", icon: ICON.shop, children: [
    { label: "By shop", href: "shops.html" },
    { label: "Orders", href: "shops.html#orders" },
    { label: "Incoming transactions", href: "shops.html#incoming" },
  ]},
  { id: "statements", label: "Statements", icon: ICON.doc, href: "statements.html" },
  { id: "credit", label: "Credit & Terms", icon: ICON.credit, href: "credit.html" },
  { id: "settings", label: "Settings", icon: ICON.cog, href: "#" },
];

function shell(active, crumb) {
  const here = (location.pathname.split("/").pop() || "index.html") + (location.hash || "");
  const nav = NAV.map(n => {
    if (n.children) {
      const open = n.id === active || n.children.some(c => c.href === here);
      const on = n.id === active;
      return `<div class="nav-group ${open ? "open" : ""}" data-group="${n.id}">
        <div class="nav-item ${on ? "active" : ""}" data-toggle="${n.id}">${n.icon}<span>${n.label}</span><span class="chev">${ICON.chevR}</span></div>
        <div class="nav-sub">${n.children.map(c =>
          `<a class="nav-item ${c.href === here ? "active" : ""}" href="${c.href}">${c.label}</a>`).join("")}</div>
      </div>`;
    }
    return `<a class="nav-item ${n.id === active ? "active" : ""}" href="${n.href}">${n.icon}<span>${n.label}</span></a>`;
  }).join("");

  document.body.insertAdjacentHTML("afterbegin", `
  <div class="app">
    <aside class="side">
      <div class="brand"><div class="mark">B</div><b>ADVANCE</b></div>
      <nav class="nav">${nav}</nav>
      <div class="side-foot">
        <div class="lbl">AVAILABLE BALANCE <span class="eye" id="eyeBtn" title="Hide amounts">${ICON.eye}</span></div>
        <div class="val num" data-amt>${money(25431.87 + 8120.42, "US$")}</div>
      </div>
    </aside>
    <div class="main">
      <header class="top">
        <div class="crumb">${crumb}</div>
        <div class="top-right">
          <button class="icon-btn" title="Customize">${ICON.sliders}</button>
          <button class="icon-btn" title="Search">${ICON.search}</button>
          <button class="icon-btn" title="Notifications" onclick="toast('3 unread notifications','ok')">${ICON.bell}<span class="dot">3</span></button>
          <button class="lang">${ICON.globe}<span>EN</span>${ICON.chevR}</button>
          <div class="avatar">NW</div>
        </div>
      </header>
      <main class="content" id="content"></main>
    </div>
  </div>
  <div class="toasts" id="toasts"></div>
  <div class="scrim" id="scrim"></div>
  <aside class="drawer" id="drawer">
    <div class="drawer-h"><div><h2 id="drawerTitle"></h2><div class="small muted" id="drawerSub"></div></div><button class="x" onclick="closeDrawer()">${ICON.close}</button></div>
    <div class="drawer-b" id="drawerBody"></div>
  </aside>
  <div class="modal-wrap" id="modalWrap"><div class="modal"><div class="modal-h"><h2 id="modalTitle"></h2><button class="x" onclick="closeModal()">${ICON.close}</button></div><div class="modal-b" id="modalBody"></div><div class="modal-f" id="modalFoot"></div></div></div>`);

  document.querySelectorAll("[data-toggle]").forEach(el =>
    el.addEventListener("click", () => el.closest(".nav-group").classList.toggle("open")));
  document.getElementById("eyeBtn").addEventListener("click", toggleAmts);
  document.getElementById("scrim").addEventListener("click", () => { closeDrawer(); closeModal(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") { closeDrawer(); closeModal(); } });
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
  document.querySelectorAll("[data-amt]").forEach(el => {
    if (!el.dataset.raw) el.dataset.raw = el.innerHTML;
    el.innerHTML = on ? "••••••••" : el.dataset.raw;
  });
}
const PILL = {
  "Posted": "p-green", "Completed": "p-green", "Success": "p-green", "Paid": "p-green", "Active": "p-green", "Released": "p-green",
  "Awaiting confirmation": "p-orange", "Pending approval": "p-orange", "Action required": "p-orange", "Action Required": "p-orange", "Reconciling": "p-orange", "Under review": "p-orange", "Pending": "p-orange", "Pending confirmation": "p-orange",
  "Processing": "p-purple", "Refunding": "p-purple",
  "In dispute": "p-red", "Failed": "p-red", "Rejected": "p-red",
  "Draft": "p-grey", "Refunded": "p-pink", "Partially refunded": "p-pink",
};
function pill(s, plain = false) { return `<span class="pill ${PILL[s] || "p-grey"} ${plain ? "plain" : ""}">${s}</span>`; }

/* ---------- toast / drawer / modal ---------- */
function toast(msg, type = "ok") {
  const el = document.createElement("div");
  el.className = "toast " + type;
  el.textContent = msg;
  document.getElementById("toasts").appendChild(el);
  setTimeout(() => { el.style.opacity = "0"; el.style.transition = "opacity .3s"; setTimeout(() => el.remove(), 320); }, 2600);
}
function openDrawer(title, sub, html) {
  document.getElementById("drawerTitle").textContent = title;
  document.getElementById("drawerSub").textContent = sub || "";
  document.getElementById("drawerBody").innerHTML = html;
  document.getElementById("drawer").classList.add("on");
  document.getElementById("scrim").classList.add("on");
}
function closeDrawer() { document.getElementById("drawer").classList.remove("on"); if (!document.getElementById("modalWrap").classList.contains("on")) document.getElementById("scrim").classList.remove("on"); }
function openModal(title, bodyHtml, footHtml) {
  document.getElementById("modalTitle").textContent = title;
  document.getElementById("modalBody").innerHTML = bodyHtml;
  document.getElementById("modalFoot").innerHTML = footHtml;
  document.getElementById("modalWrap").classList.add("on");
  document.getElementById("scrim").classList.add("on");
}
function closeModal() { document.getElementById("modalWrap").classList.remove("on"); if (!document.getElementById("drawer").classList.contains("on")) document.getElementById("scrim").classList.remove("on"); }

/* ---------- data table ---------- */
class DataTable {
  constructor(el, cfg) {
    this.el = typeof el === "string" ? document.querySelector(el) : el;
    this.cfg = Object.assign({ size: 8, rows: [], cols: [], chips: [], chipKey: null, searchKeys: [], searchPh: "Search", right: "", onClick: null, empty: "No records" }, cfg);
    this.page = 1; this.q = ""; this.chip = null;
    this.render();
  }
  filtered() {
    let rs = this.cfg.rows;
    if (this.chip && this.cfg.chipKey) rs = rs.filter(r => this.cfg.chipKey(r) === this.chip);
    if (this.q) {
      const q = this.q.toLowerCase();
      rs = rs.filter(r => this.cfg.searchKeys.some(k => String(r[k] ?? "").toLowerCase().includes(q)));
    }
    return rs;
  }
  render() {
    const rs = this.filtered();
    const size = this.cfg.size;
    const pages = Math.max(1, Math.ceil(rs.length / size));
    if (this.page > pages) this.page = pages;
    const view = rs.slice((this.page - 1) * size, this.page * size);
    const chips = this.cfg.chips.length ? `<div class="chips">${this.cfg.chips.map(k => {
      const kk = typeof k === "string" ? k : k.k; const lab = typeof k === "string" ? k : k.label;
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
    if (qi) { qi.addEventListener("input", () => { this.q = qi.value; this.page = 1; const n = this.el.querySelector("[data-q]"); this.render(); const nn = this.el.querySelector("[data-q]"); nn.focus(); nn.setSelectionRange(nn.value.length, nn.value.length); }); }
    this.el.querySelector("[data-pg=prev]")?.addEventListener("click", () => { this.page--; this.render(); });
    this.el.querySelector("[data-pg=next]")?.addEventListener("click", () => { this.page++; this.render(); });
    this.el.querySelector("[data-refresh]")?.addEventListener("click", () => toast("Synced with latest data (17:42 UTC+0)", "ok"));
    if (this.cfg.onClick) this.el.querySelectorAll("tbody tr[data-i]").forEach(tr => tr.addEventListener("click", () => this.cfg.onClick(this.filtered()[+tr.dataset.i])));
  }
}

/* ---------- charts ---------- */
function areaChart(svg, series, labels, color = "#5457d6") {
  const W = svg.clientWidth || 860, H = svg.clientHeight || 220, P = { t: 14, r: 10, b: 24, l: 46 };
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  const max = Math.max(...series) * 1.08, min = Math.min(...series) * 0.92;
  const x = i => P.l + (W - P.l - P.r) * i / (series.length - 1);
  const y = v => P.t + (H - P.t - P.b) * (1 - (v - min) / (max - min));
  const pts = series.map((v, i) => [x(i), y(v)]);
  const path = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
  const area = path + ` L ${x(series.length - 1)} ${H - P.b} L ${x(0)} ${H - P.b} Z`;
  let g = `<defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".18"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>`;
  g += `<path d="${area}" fill="url(#ag)"/><path d="${path}" fill="none" stroke="${color}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`;
  for (let i = 0; i <= 4; i++) {
    const v = min + (max - min) * i / 4;
    g += `<line x1="${P.l}" x2="${W - P.r}" y1="${y(v)}" y2="${y(v)}" stroke="#f0f1f6"/><text x="${P.l - 8}" y="${y(v) + 4}" text-anchor="end" font-size="10.5" fill="#8b90a8">$${v.toFixed(0)}k</text>`;
  }
  const step = Math.ceil(series.length / 7);
  for (let i = 0; i < series.length; i += step) {
    g += `<text x="${x(i)}" y="${H - 8}" text-anchor="middle" font-size="10.5" fill="#8b90a8">${labels ? labels[i] : i + "d"}</text>`;
  }
  g += pts.map((p, i) => `<circle data-tip="${i}" cx="${p[0]}" cy="${p[1]}" r="10" fill="transparent"/>`).join("");
  svg.innerHTML = g;
  const tip = svg.parentElement.querySelector(".chart-tip");
  svg.querySelectorAll("[data-tip]").forEach(c => {
    c.addEventListener("mouseenter", () => {
      const i = +c.dataset.tip;
      tip.style.display = "block";
      tip.innerHTML = `${labels ? labels[i] : "Day " + (i + 1)} · $${series[i].toFixed(1)}k`;
      tip.style.left = (c.cx.baseVal.value / W * svg.clientWidth - 40) + "px";
      tip.style.top = (c.cy.baseVal.value / H * svg.clientHeight - 34) + "px";
    });
    c.addEventListener("mouseleave", () => tip.style.display = "none");
  });
}
function spark(svg, series, color = "#5457d6") {
  const W = 220, H = 44;
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  const max = Math.max(...series), min = Math.min(...series);
  const pts = series.map((v, i) => [4 + (W - 8) * i / (series.length - 1), 4 + (H - 8) * (1 - (v - min) / (max - min || 1))]);
  svg.innerHTML = `<path d="${pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ")}" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round"/>`;
}
function dayLabels(n) {
  const out = []; const end = new Date("2026-12-17");
  for (let i = n - 1; i >= 0; i--) { const d = new Date(end); d.setDate(end.getDate() - i); out.push(d.toLocaleDateString("en-US", { month: "short", day: "numeric" })); }
  return out;
}
