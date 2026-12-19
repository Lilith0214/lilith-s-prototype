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
  users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.7-3 3-4.6 5.5-4.6s4.8 1.6 5.5 4.6"/><circle cx="17" cy="9" r="2.4"/><path d="M15.8 14.6c2.2.2 3.9 1.7 4.5 4.4"/></svg>',
  link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.6 1.6"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.6-1.6"/></svg>',
  eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="2.6"/></svg>',
  eyeoff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4l16 16"/><path d="M9.9 5.2A10.6 10.6 0 0 1 12 5c6.5 0 10 7 10 7a17.4 17.4 0 0 1-2.8 3.8M6.6 6.6C3.8 8.4 2 12 2 12s3.5 7 10 7c1.9 0 3.5-.5 5-1.3"/></svg>',
  refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2.3 6.1"/><path d="M20 5v6h-6"/></svg>',
};
const ICON = Object.fromEntries(Object.entries(ICON_RAW).map(([k, v]) => [k, v.replace("<svg ", '<svg width="1em" height="1em" ')]));

const NAV = [
  { id: "dash", label: "Dashboard", icon: ICON.dash, href: "index.html" },
  { id: "orders", label: "Orders", icon: ICON.shop, href: "orders.html" },
  { id: "channels", label: "Transactions", icon: ICON.flow, href: "channels.html" },
  { id: "matching", label: "Order ↔ Payments", icon: ICON.link, href: "matching.html" },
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
    </aside>
    <div class="main">
      <header class="top">
        <div class="crumb">${crumb}</div>
        <div class="top-right">
          <button class="icon-btn" id="eyeBtn" title="Hide amounts">${ICON.eye}</button>
          <button class="icon-btn" title="Search">${ICON.search}</button>
          <button class="icon-btn" title="Notifications" onclick="toast('No new notifications','ok')">${ICON.bell}<span class="dot">2</span></button>
          <div class="langsw"><button data-l="en">EN</button><button data-l="zh">中文</button></div>
          <div class="avatar">NW</div>
        </div>
      </header>
      <main class="content" id="content"></main>
    </div>
  </div>
  <div class="toasts" id="toasts"></div>
  <div class="scrim" id="scrim"></div>`);
  document.getElementById("eyeBtn").addEventListener("click", toggleAmts);
  const custNames = Object.entries(CUSTOMERS).map(([k, c]) =>
    `<button class="cp-item ${k === ACTIVE ? "on" : ""}" data-c="${k}"><b>${c.ADVANCE.customer}</b><span>${c.SHOPS.length} 店铺 · ${c.PERIODS.length} 期 · 目标 ${c.PERIODS[0].target}${k === ACTIVE ? " ✓" : ""}</span></button>`).join("");
  document.body.insertAdjacentHTML("beforeend", `
    <div class="cust-fab" id="custFab">${ICON.users}<b id="custNow">${ADVANCE.customer}</b><span>切换演示客户</span></div>
    <div class="cust-pop" id="custPop" style="display:none"><div class="cp-title">切换演示客户 · Switch demo customer</div>${custNames}</div>`);
  document.getElementById("custFab").addEventListener("click", () => {
    const pop = document.getElementById("custPop");
    pop.style.display = pop.style.display === "none" ? "block" : "none";
  });
  document.querySelectorAll(".cp-item").forEach(b => b.addEventListener("click", () => {
    if (b.dataset.c !== ACTIVE) { useCustomer(b.dataset.c); location.reload(); }
  }));
  document.querySelectorAll(".langsw button").forEach(b => b.addEventListener("click", () => setLang(b.dataset.l)));
  new MutationObserver(watchLang).observe(document.body, { childList: true, subtree: true });
  setLang(LANG);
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
  "Success": "p-green", "Paid": "p-green", "Completed": "p-green", "Posted": "p-green", "Active": "p-green", "Counted": "p-green", "Unmatched": "p-orange", "Self-collected": "p-grey", "Refund offset": "p-pink", "Settled": "p-green",
  "Processing": "p-purple", "Pending": "p-orange", "Action required": "p-orange", "Reconciling": "p-orange", "Awaiting confirmation": "p-orange",
  "Refunded": "p-pink", "Partially refunded": "p-pink", "Failed": "p-red", "Rejected": "p-red",
};
function pill(s) { return `<span class="pill ${PILL[s] || "p-grey"}">${s}</span>`; }
function toast(msg, type = "ok") {
  let box = document.getElementById("toasts");
  if (!box) { box = document.createElement("div"); box.className = "toasts"; box.id = "toasts"; document.body.appendChild(box); }
  const el = document.createElement("div");
  el.className = "toast " + type; el.textContent = msg;
  box.appendChild(el);
  setTimeout(() => { el.style.opacity = "0"; el.style.transition = "opacity .3s"; setTimeout(() => el.remove(), 320); }, 2600);
}

/* ---------- data table ---------- */
class DataTable {
  constructor(el, cfg) {
    this.el = typeof el === "string" ? document.querySelector(el) : el;
    this.cfg = Object.assign({ size: 10, rows: [], cols: [], chips: [], chipKey: null, searchKeys: [], searchPh: "Search", right: "", onClick: null, empty: "No records" }, cfg);
    this.page = 1; this.q = cfg.q || ""; this.chip = null;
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
      this.chip = this.chip === kk ? null : kk; this.page = 1; if (this.cfg.onChip) this.cfg.onChip(this.chip); this.render();
    }));
    const qi = this.el.querySelector("[data-q]");
    if (qi) qi.addEventListener("input", () => { this.q = qi.value; this.page = 1; this.render(); const nn = this.el.querySelector("[data-q]"); nn.focus(); nn.setSelectionRange(nn.value.length, nn.value.length); });
    this.el.querySelector("[data-pg=prev]")?.addEventListener("click", () => { this.page--; this.render(); });
    this.el.querySelector("[data-pg=next]")?.addEventListener("click", () => { this.page++; this.render(); });
    this.el.querySelector("[data-refresh]")?.addEventListener("click", () => toast("All caught up — updated 17:42 UTC", "ok"));
    if (this.cfg.onClick) this.el.querySelectorAll("tbody tr[data-i]").forEach(tr => tr.addEventListener("click", () => this.cfg.onClick(this.filtered()[+tr.dataset.i])));
  }
}

/* ---------- charts ---------- */
function lineChart(svg, series, { color = "#17594a", labels = null, axes = true } = {}) {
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

/* ============================================================
   i18n — EN ⇄ 中文（词表精确匹配 + 动态句式正则）
   ============================================================ */
const STATUS_ZH = {
  "Paid": "已支付", "Success": "成功", "Processing": "处理中", "Settled": "已结算", "Posted": "已入账",
  "Completed": "已完成", "Refunded": "已退款", "Partially refunded": "部分退款", "Failed": "失败",
  "Action required": "需处理", "Active": "正常", "Reconciling": "对账中", "Pending": "待处理",
};
const DICT = {
  /* 导航与框架 */
  "Dashboard": "看板", "Orders": "订单", "Transactions": "交易", "Statements": "对账单",
  "Advance": "垫资", "Ads": "广告", "Fulfillment": "代发", "Client Portal": "对客平台",
  "All caught up — updated 17:42 UTC": "已是最新 · 更新于 17:42 UTC",
  "Preparing your file — a copy will land in your inbox shortly": "文件准备中，副本稍后发送至您的邮箱",
  "Welcome back — signing you in": "欢迎回来，正在为您登录",
  "If that email is registered, a reset link is on its way": "若该邮箱已注册，重置链接已发送（演示）",
  "We've let your account manager know — they'll email you an invite": "已通知您的客户经理，稍后将向您发送邀请邮件",
  "Advance · Dashboard": "Advance · 看板", "Advance · Orders": "Advance · 订单",
  "Advance · Transactions": "Advance · 交易", "Advance · Statements": "Advance · 对账单",
  "Advance · Sign in": "Advance · 登录",
  /* 看板 */
  "Everything you hold with us, across every service. Balances update in real time.":
    "您在我司的全部资金，覆盖各项服务，余额实时更新。",
  "Total Balance · USD": "总余额 · 美元",
  "Across all your wallets · converted at settlement rates · updated 17:42 UTC":
    "全部钱包合计 · 按结算汇率折算 · 更新于 17:42 UTC",
  "Advance balance · 30 days": "垫资余额 · 近 30 天",
  "Your wallets": "您的钱包", "By service": "按服务", "Inside the Advance wallet": "垫资钱包明细", "Detail": "明细",
  "2 wallets · USD / EUR": "2 个钱包 · 美元 / 欧元", "media buying": "广告投放", "order fulfillment credit": "代发服务额度",
  "Where your store revenue lands once reconciliation is done": "店铺收入对账完成后的入账钱包",
  "Top this up from Advance to run your campaigns": "从垫资钱包划入，用于投放广告",
  "Pays for fulfillment orders as they ship": "订单发货时自动抵扣代发费用",
  "Available": "可用", "Frozen": "冻结", "Spent this month": "本月消耗",
  "Advance wallet · USD": "垫资钱包 · 美元", "Advance wallet · EUR": "垫资钱包 · 欧元",
  "Reserve held (10% of net revenue)": "已扣留准备金（净收入的 10%）",
  "returned to your balance over time": "按约定逐步返还至余额",
  "Advance total (USD)": "垫资合计（美元）", "incl. reserve": "含准备金",
  "Recent activity": "近期动态",
  "Statement ST-2026-50 settled": "对账单 ST-2026-50 已结算",
  "Net settled · Dec 06 – Dec 12": "结算净额 · 12月06日–12月12日",
  "Moved to Ads": "划转至广告", "Moved to Fulfillment": "划转至代发",
  "PayPal payout landed": "PayPal 打款到账", "Settlement received": "结算入账",
  /* 订单 */
  "Every order from your stores, tagged with the settlement period it landed in. Pick a store to focus on one at a time.":
    "各店铺的全部订单，并标注归属的结算周期；点击店铺可单独查看。",
  "All stores": "全部店铺", "Download All": "全部下载",
  "Order value · 30 days": "订单金额 · 30 天", "Average order value": "客单价", "Refunds": "退款",
  "paid orders in view": "当前范围内已支付订单", "in USD terms": "以美元计", "refunded in full or part": "全额或部分退款",
  "Order": "订单号", "Paid": "支付时间", "Method": "支付方式", "Payment ref": "支付参考号",
  "Amount": "金额", "Settlement period": "结算周期", "Status": "状态", "Shop": "店铺",
  "Search order no. / store / payment ref": "搜索订单号 / 店铺 / 支付参考号", "All": "全部",
  "Partially refunded": "部分退款",
  /* 交易 */
  "What actually landed in each of your payment accounts — payouts in, refunds and fees out.":
    "各收款账户的实际资金进出——打款入账、退款与手续费出账。",
  "Money in": "入账金额", "credits before fees": "未扣费的入账", "Channel fees": "渠道手续费",
  "taken by the payment providers": "由支付渠道收取", "Net movement": "净变动",
  "our service fee comes out at settlement": "我方服务费在结算时扣除", "Records": "记录",
  "last 30 days": "近 30 天", "Time": "时间", "Reference": "参考号", "Channel": "渠道",
  "Type": "类型", "Gross": "毛额", "Fees": "费用", "Net": "净额", "Settles in": "归属周期",
  "Search reference / store / channel": "搜索参考号 / 店铺 / 渠道",
  "Payment": "收款", "Payout": "打款", "Refund": "退款", "Chargeback": "拒付", "Fee": "手续费",
  /* 对账单 */
  "Once our finance team signs off a week, it shows up here. Open a statement to see every line, or download it as a PDF or spreadsheet.":
    "财务确认某一周期的对账后，对账单即出现在这里。点开可查看每一行明细，也可下载 PDF 或表格。",
  "Latest statement": "最新对账单", "Settled this quarter": "本季度已结算",
  "Reserve balance": "准备金余额", "10% accrual · released on schedule": "按 10% 计提 · 按约定释放",
  "Next settlement": "下次结算日", "Statement": "对账单", "Gross revenue": "毛收入",
  "Deductions": "扣减", "Net settlement": "结算净额", "Finalised": "定稿时间", "Download": "下载", "View": "查看",
  "Search statement no. or period": "搜索对账单号或周期", "December": "12 月", "November": "11 月",
  "All statements": "全部对账单", "Statement breakdown": "对账单明细",
  "Every line traces back to the transactions in this period": "每一行都可追溯到本期的交易流水",
  "Income": "收入", "Service": "服务", "Reserve": "准备金", "Business lines": "业务线",
  "Transaction fees": "交易手续费", "Shopify fees": "Shopify 费用", "Dispute fees": "争议费",
  "Service fee (6.5%)": "服务费（6.5%）", "Reserve deduction (10%)": "准备金计提（10%）",
  "Reserve release": "准备金释放", "Transfer to Ads": "划转至广告", "Transfer to Fulfillment": "划转至代发",
  "Previously settled": "此前已结算",
  "Summary": "汇总", "Refunds & chargebacks": "退款与拒付", "Service fee & reserve": "服务费与准备金",
  "Business lines & settled": "业务线及已结算", "Revenue by shop": "分店铺收入", "Terms": "条款",
  "Service fee": "服务费", "6.5% of net revenue": "净收入的 6.5%",
  "10% held back, returned over time": "扣留 10%，按约定逐步返还",
  "Settlement": "结算", "Weekly, T+7": "每周结算 · T+7",
  "Download CSV": "下载 CSV", "Download PDF": "下载 PDF",
  "amounts converted at settlement rates": "金额按结算汇率折算",
  /* 打印件 / CSV */
  "Bestfulfill": "Bestfulfill", "Settlement Statement": "结算对账单", "Customer": "客户", "Account": "账户",
  "Period": "周期", "Status:": "状态：", "Finalised:": "定稿：", "Line": "项目", "Group": "分组",
  "Amount USD": "金额（美元）", "Generated": "生成日期", "Shop": "店铺",
  "Service fee: 6.5% of net revenue. Reserve: 10%, released on schedule. Settlements run weekly, T+7.":
    "服务费：净收入的 6.5%。准备金：10%，按约定释放。结算周期：每周，T+7。",
  /* 登录 */
  "Sign in": "登录", "Signing in…": "登录中…",
  "Use the email your account manager set up for you.": "请使用客户经理为您开通的邮箱登录。",
  "Email": "邮箱", "Password": "密码", "Forgot?": "忘记密码？", "Remember this device": "记住此设备",
  "Prototype demo: enter anything — you'll be signed in.": "演示原型：任意输入均可登录。",
  "New here?": "首次使用？", "Request access": "申请开通",
  "Everything you hold with us, in one calm place.": "您与我司的全部资金往来，尽在一处，从容查看。",
  "Real-time balances across Advance, Ads and Fulfillment": "垫资、广告、代发余额实时更新",
  "Orders and payouts, per store and per payment account": "订单与打款，按店铺、按收款账户分列",
  "Weekly settlement statements, yours to download anytime": "每周对账单，随时自助下载",
};
const RULES = [
  [/^Total (\d+) items$/, "共 $1 条"],
  [/^Page (\d+) of (\d+)$/, "第 $1 / $2 页"],
  [/^Rows per page (\d+)$/, "每页 $1 行"],
  [/^(\d+) orders$/, "$1 笔订单"],
  [/^(\d+) records$/, "$1 笔记录"],
  [/^(\d+) shops$/, "$1 家店铺"],
  [/^(\d+) stores$/, "$1 家店铺"],
  [/^across (\d+) stores$/, "覆盖 $1 家店铺"],
  [/^(\d+) statements posted to your wallet$/, "已入账 $1 期对账单"],
  [/^([A-Z]{2}-\d+) · approved$/, "$1 · 已审批"],
  [/^([A-Z]{2}-\d+) · completed$/, "$1 · 已完成"],
  [/^(ST-\d+-\d+)\.csv downloaded$/, "$1.csv 已下载"],
  [/^(\w{3} \d{2} – \w{3} \d{2}, \d{4}) · settled (\d{4}-\d{2}-\d{2})$/, "$1 · 已于 $2 结算"],
  [/^(\d+) stores · amounts converted at settlement rates · finalised (.+)$/, "$1 家店铺 · 金额按结算汇率折算 · 定稿于 $2"],
];

let LANG = "en";
try { LANG = localStorage.getItem("adv-lang") === "zh" ? "zh" : "en"; } catch (e) {}
const ORIG_EN = new WeakMap();

function trLine(text, inPill) {
  const t = text.trim();
  if (!t || LANG !== "zh") return null;
  if (inPill && STATUS_ZH[t]) return STATUS_ZH[t];
  if (DICT[t]) return DICT[t];
  for (const [re, rep] of RULES) { const m = t.match(re); if (m) return t.replace(re, rep); }
  return null;
}
function tr(s) { return trLine(s, false) || s; }

const RAW_ZH = typeof RAW_EN !== "undefined" ? Object.fromEntries(Object.entries(RAW_EN).map(([z, e]) => [e, z])) : {};
function applyLang(root) {
  const walker = document.createTreeWalker(root || document.body, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = walker.nextNode())) {
    const p = n.parentElement;
    if (!p || p.closest("script, style, svg, .num")) continue;
    const t = n.data.trim();
    if (LANG === "en") {
      if (ORIG_EN.has(n)) { n.data = ORIG_EN.get(n); continue; }
      const en = typeof RAW_EN !== "undefined" ? RAW_EN[t] : null;
      if (en) { ORIG_EN.set(n, n.data); n.data = n.data.replace(t, en); }
      continue;
    }
    const hit = trLine(n.data, !!p.closest(".pill")) || RAW_ZH[t];
    if (!hit) continue;
    if (!ORIG_EN.has(n)) ORIG_EN.set(n, n.data);
    const lead = (n.data.match(/^\s*/) || [""])[0], tail = (n.data.match(/\s*$/) || [""])[0];
    n.data = lead + hit + tail;
  }
}
function setLang(l) {
  LANG = l === "zh" ? "zh" : "en";
  try { localStorage.setItem("adv-lang", LANG); } catch (e) {}
  document.querySelectorAll(".langsw button").forEach(b => b.classList.toggle("on", b.dataset.l === LANG));
  applyLang(document.body);
  const t = (document.title || "").trim(), hit = LANG === "zh" ? DICT[t] : null;
  if (hit) document.title = hit; else if (LANG === "en") {
    for (const [k, v] of Object.entries(DICT)) if (v === t && k.startsWith("Advance ·")) { document.title = k; break; }
  }
}
let _moQ = false;
function watchLang() {
  if (_moQ || LANG !== "zh") return;
  _moQ = true;
  requestAnimationFrame(() => { _moQ = false; applyLang(document.body); });
}

/* v4 新增词条 */
Object.assign(DICT, {
  "Every order from your stores, tagged with its payout. Fields come straight from your Shopify export and the channel statements.":
    "各店铺的全部订单及其打款情况，字段直接取自 Shopify 导出与渠道流水。",
  "Counted": "已计入", "Unmatched": "未匹配", "Refund offset": "退款冲抵", "Self-collected": "客户自收",
  "in current scope": "当前筛选范围", "Order value": "订单金额", "sum of Shopify totals": "Shopify 订单额合计",
  "per payout": "按笔统计", "Received": "实际收款", "matched payout gross": "已匹配打款毛额",
  "Product": "商品", "Order amount": "订单金额", "Statement no.": "平台账单号",
  "Posted": "记账金额", "View in transactions": "在流水中查看",
  "No transaction yet — payout not matched for this order.": "暂无流水——该订单尚未匹配到打款。",
  "Payout": "打款", "Payouts": "打款", "Refunds": "退款",
  "What actually landed in each payment account — payouts in, refunds and fees out. Every row links back to its order.":
    "各收款账户的实际资金进出——打款入账、退款与费用出账，每行可回溯对应订单。",
  "payout gross": "打款毛额", "taken by the providers": "由支付渠道收取", "after conversion": "折算后",
  "Search statement no. / store / order": "搜索账单号 / 店铺 / 订单",
  "Search statement no. / store / payment ref": "搜索账单号 / 店铺 / 支付参考号",
  "Conversion": "汇率链", "Received on channels": "渠道实际收款", "channel gross": "渠道毛额",
  "Order side → channel side": "订单侧 → 渠道侧", "Order revenue": "订单收入",
  "Unmatched orders": "未匹配订单", "Refund offsets on payouts": "打款端退款冲抵",
  "Not collected by us": "非我司收款", "Converted to": "折算为", "Deductions": "扣减项",
  "held as security, released per schedule": "作为担保扣留，按约定释放",
  "every amount below is clickable — open it to see the exact orders or transactions behind it":
    "下方每个金额均可点击，可查看对应的订单或流水",
  "Back to statement": "返回对账单", "from statement": "来自对账单",
  "Store revenue": "店铺收入", "View all": "查看全部", "Open": "打开",
  "Advance balance · 15 days": "垫资余额 · 近 15 天", "period scope": "当前周期",
  "Channel": "渠道", "Type": "类型", "Order": "订单", "Store": "店铺",
  "Money in": "入账金额", "Latest statement": "最新对账单",
  "Transactions linked to": "关联流水：", "via payment ref": "通过支付参考号匹配",
});
Object.assign(STATUS_ZH, { "Counted": "已计入", "Unmatched": "未匹配", "Self-collected": "客户自收", "Refund offset": "退款冲抵", "Payout": "打款" });
RULES.push(
  [/^(\d+) counted orders$/, "已计入 $1 笔"],
  [/^(\d+) orders, no payout yet$/, "$1 笔暂无打款"],
  [/^(\d+) orders paid short by channel$/, "$1 笔由渠道直接冲抵"],
  [/^(\d+) orders on your own gateway — excluded$/, "$1 笔走自有收款渠道，不计入"],
  [/^(\d+) refund transactions, (.+) before conversion$/, "$1 笔退款流水，折算前 $2"],
  [/^(\d+) counted · (\d+) total orders$/, "计入 $1 · 共 $2 笔"],
  [/^(\d+) orders · received (.+)$/, "$1 笔 · 收款 $2"],
  [/^Net settlement · (.+)$/, "结算净额 · $1"],
  [/^gross (.+) × ([\d.]+) \(to USD\) × ([\d.]+)$/, "毛额 $1 × $2（转美元）× $3"],
);

/* v5 文档对齐词条 */
Object.assign(DICT, {
  "Refund reversals": "退款取消", "CB reversals": "拒付取消", "3DS fees": "3DS处理费",
  "Refund reversal": "退款取消", "Chargeback reversal": "拒付取消", "Dispute fee": "争议费", "3DS fee": "3DS处理费",
  "Disputes & chargebacks": "争议与拒付", "listed separately for this channel": "该渠道单独列示",
  "(incl. chargebacks)": "（含拒付）",
  "Order payment ref → payout payment_id / request_id (in… / r… codes)": "订单支付参考号 → 流水 payment_id / request_id（in… / r… 编码）",
  "Order no. ↔ Shopify order no. (backend unique ids)": "订单号 ↔ Shopify 订单号（后台唯一编号）",
  "Order payment ref ↔ payout statement no.": "订单支付参考号 ↔ 流水账单号",
});
RULES.push(
  [/^(\d+) refund transactions( \(incl\. chargebacks\))?$/, "$1 笔退款流水$2"],
  [/^(\d+) × (US\$|€)([\d.]+)( \+ (US\$|€)([\d.]+) actual)?$/, "$1 笔 × $2$3$4"],
);

Object.assign(DICT, { "payouts · per-channel rates": "笔数 × 各渠道费率", "payments · per-channel rates": "笔数 × 各渠道费率" });
RULES.push([/^(\d+) payouts · per-channel rates$/, "$1 笔 × 各渠道费率"]);

RULES.push(
  [/^(\d+) days · USD → EUR$/, "$1 天 · 美元→欧元"],
  [/^(\d+) days · EUR → EUR$/, "$1 天 · 欧元→欧元"],
  [/^gross (.+) × ([\d.]+) \(→ USD\) × ([\d.]+) \(→ EUR\)$/, "毛额 $1 × $2（→美元）× $3（→欧元）"],
  [/^gross (.+) × ([\d.]+) \(→ EUR\)$/, "毛额 $1 × $2（→欧元）"],
);
DICT["View details"] = "查看详情";

Object.assign(DICT, {
  "Transaction fee (refunds)": "交易费用（退款）", "Transaction fee (chargebacks)": "交易费用（拒付）",
  "Transaction fee (abnormal)": "交易费用（异常）", "Fulfillment cost": "履约成本",
  "one fee per refund txn": "每笔退款伴随一笔费用", "$18–25 per dispute": "每笔争议 $18–25",
  "fees on failed attempts": "失败交易同样计费", "charged on shipped orders": "按已发货订单计收",
  "Transaction fee": "交易费用", "Refund fee": "交易费用（退款）", "Chargeback fee": "交易费用（拒付）", "Other fee": "交易费用（异常）",
  "CB fees": "拒付费", "Refund fees": "退款费", "Txn fees": "交易费",
});
RULES.push([/^(× [\d.]+ × [\d.]+)$/, "$1"], [/^([\d.]+) days · USD → EUR$/, "$1 天 · 美元→欧元"]);

Object.assign(DICT, {
  "Order ↔ Payouts": "订单 ↔ 流水",
  "How each store order links to channel transactions via payment reference — the same matching finance uses to build the statement.":
    "订单通过支付参考号与渠道流水建立关联——与财务出具对账单所用的匹配逻辑完全一致。",
  "matched": "已匹配", "unmatched": "未匹配", "self-collected": "客户自收",
  "Orders": "订单", "1 : N orders": "一对多订单", "Transactions": "流水",
  "incl. refunds & fees": "含退款与费用", "Order − received": "订单额 − 收款额",
  "paid-short gap (EUR)": "渠道冲抵差额（欧元）",
  "Search order no. or statement no.": "搜索订单号或账单号",
  "Matched": "已匹配", "Unmatched": "未匹配", "Self-collected": "客户自收",
  "No payout matched yet — this order will appear in a later statement once the channel settles it.":
    "暂无匹配流水——渠道结算后该订单将出现在后续对账单中。",
  "STORES": "店铺", "交易金额 Order side": "交易金额（订单侧）", "实际收款 → 结算 Settlement (EUR)": "实际收款 → 结算（欧元）",
  "order side": "订单侧", "· receipts": "· 收款", "Refunds": "退款", "Chargebacks": "拒付",
  "shipped orders": "已发货订单", "base = Total Revenue": "基数 = 实际收款合计",
  "= Total Revenue + deductions · ": "= 实际收款 + 各扣减项 · ",
  "see matching": "查看关联", "View details": "查看详情",
});
RULES.push(
  [/^(\d+) matched · (\d+) unmatched · (\d+) self-collected$/, "匹配 $1 · 未匹配 $2 · 自收 $3"],
  [/^1 : (\d+)$/, "1 对 $1"],
  [/^(\d+) orders$/, "$1 笔订单"],
);

Object.assign(DICT, {
  "Payouts": "流水", "Show all": "查看全部", "Back to orders": "返回订单",
  "txn": "笔流水", "txns": "笔流水",
});
RULES.push(
  [/^All transactions for$/, "该订单的全部流水"],
  [/^(\d+) txn$/, "$1 笔流水"],
  [/^(\d+) txns$/, "$1 笔流水"],
);

Object.assign(DICT, {
  "Action": "操作", "View linked transactions": "查看关联交易明细", "No payouts yet": "暂无关联流水",
});

Object.assign(DICT, {
  "Order ↔ Payouts": "订单 ↔ 流水", "Order ↔ Payments": "订单 ↔ 流水",
  "Time range": "时间范围", "All time": "全部时间", "Last 30 days": "近 30 天", "Last 90 days": "近 90 天",
  "Statements by period →": "按周期查看对账单 →",
  "from statement period": "来自对账周期", "Clear range": "清除范围",
  "multiple payouts per order": "每单多笔入账", "matched payout gross": "已匹配入账毛额",
  "payout gross": "入账毛额", "Payouts": "流水", "Payout": "入账",
  "1 : N orders": "一对多订单", "Order − received": "订单额 − 收款额",
  "paid-short gap (EUR)": "渠道冲抵差额（欧元）",
  "· receipts": "· 入账", "receipts": "入账",
  "Refunds": "退款", "Chargebacks": "拒付",
  "Transaction fee (refunds)": "交易费用（退款）", "Transaction fee (chargebacks)": "交易费用（拒付）",
  "Transaction fee (abnormal)": "交易费用（异常）",
});
RULES.push(
  [/^(\d+) payouts$/, "$1 笔入账"],
  [/^(\d+) payouts · per-channel rates$/, "$1 笔 × 各渠道费率"],
  [/^(\d+) payments · per-channel rates$/, "$1 笔 × 各渠道费率"],
  [/^from statement period (.+)$/, "来自对账周期 $1"],
);

Object.assign(DICT, {
  "Transaction fee": "交易费用", "10% reserve": "10% 准备金",
});
RULES.push([/^(\d+)% reserve$/, "$1% 准备金"], [/^(\d+)% Service fee$/, "服务费 $1%"]);

Object.assign(DICT, {
  "Settlement period": "结算周期", "All periods": "全部周期", "Payment ref": "支付参考号",
  "Amount (exact)": "金额（精确）", "Match payment refs": "匹配支付参考号",
  "Statement no.": "账单号", "Fuzzy match": "模糊匹配", "Match status": "匹配状态",
  "Matched to order": "已匹配订单", "Unmatched": "未匹配", "Clear filters": "清除筛选",
});

Object.assign(DICT, {
  "Show everything": "显示全部",
});
RULES.push([/^From statement · (.+)$/, "来自对账单 · $1"], [/^rows: (.+)$/, "科目：$1"]);

Object.assign(DICT, {
  "Reserve held": "准备金余额", "Cumulative withdrawn": "累计已提现金额", "paid out to your bank account": "已提现至银行账户累计",
});

Object.assign(DICT, {
  "Order side": "交易金额（订单侧）",
  "Every order from your stores, tagged with the payments it settled into. Fields come straight from your Shopify export and the channel statements.":
    "各店铺的全部订单，并标注归属的结算入账。字段直接取自 Shopify 导出与渠道流水。",
  "sum of receipts · settled in": "收款合计 · 结算币种",
  "per-payment fixed + actual, by channel": "按笔固定费 + 实收费，分渠道",
  "sum of Shopify totals": "Shopify 订单额合计",
});
RULES.push([/^Settlement \((USD|EUR)\)$/, "实际收款 → 结算（$1）"]);

Object.assign(DICT, {
  "Settlement wallet": "垫资", "Settlement balance · 15 days": "垫资余额 · 近 15 天",
  "Inside the settlement wallet": "垫资钱包明细", "Settlement wallet · USD": "垫资钱包 · 美元",
  "Settlement wallet · EUR": "垫资钱包 · 欧元", "Settlement total (USD)": "垫资合计（美元）",
  "Top this up from your settlement wallet to run campaigns": "从垫资钱包划入，用于投放广告",
  "Real-time balances across your settlement, ads and fulfillment wallets": "垫资、广告、代发余额实时更新",
});

DICT["Orders and payments, matched line by line"] = "订单与资金，逐笔对齐";
