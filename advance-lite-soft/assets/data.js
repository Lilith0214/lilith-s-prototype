/* advance-lite — mock data (deterministic seeded) */
function rng(seed) { return function () { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const R = rng(20261217);
const pick = a => a[Math.floor(R() * a.length)];
const randAmt = (lo, hi, dp = 2) => +(lo + R() * (hi - lo)).toFixed(dp);

const FX = { USD: 1, EUR: 1.1 };

const WALLETS = [
  { line: "Advance",     ccy: "USD", available: 25431.87, frozen: 3210.00 },
  { line: "Advance",     ccy: "EUR", available: 8120.42,  frozen: 0 },
  { line: "Ads",         ccy: "USD", available: 12800.50, frozen: 0 },
  { line: "Fulfillment", ccy: "USD", available: 3214.66,  frozen: 180.00 },
];
const usdOf = w => w.available * FX[w.ccy];
const TOTAL_USD = WALLETS.reduce((a, w) => a + usdOf(w), 0);
const ADV_USD = WALLETS.filter(w => w.line === "Advance").reduce((a, w) => a + usdOf(w), 0);

const RESERVE = { balance: 18960.35, frozen: 5410.20 };

const SHOPS = [
  { id: "luxegear",  name: "LuxeGear US",    domain: "luxegear-us.com",  ccy: "USD", channel: "PayPal" },
  { id: "hometrend", name: "HomeTrend EU",   domain: "hometrend-eu.com", ccy: "EUR", channel: "Shopify Payments" },
  { id: "petpal",    name: "PetPal Store",   domain: "petpal-store.com", ccy: "USD", channel: "Airwallex" },
  { id: "gadget",    name: "GadgetHaven US", domain: "gadgethaven.com",  ccy: "USD", channel: "OceanPayment" },
];

const PERIODS = ["Dec 06 – Dec 12", "Nov 29 – Dec 05", "Nov 22 – Nov 28", "Nov 15 – Nov 21"];
const METHODS = ["PayPal", "Visa", "Mastercard", "Apple Pay", "Google Pay"];
const OSTAT = ["Paid", "Paid", "Paid", "Paid", "Partially refunded", "Refunded"];

const ORDERS = [];
let oid = 20480;
for (const s of SHOPS) {
  const n = s.id === "luxegear" ? 10 : s.id === "hometrend" ? 8 : s.id === "petpal" ? 7 : 6;
  for (let i = 0; i < n; i++) {
    oid += Math.floor(randAmt(1, 4, 0));
    const day = 17 - Math.floor(R() * 28);
    const mo = day >= 1 ? "Dec" : "Nov";
    const dd = day >= 1 ? day : 30 + day;
    const period = day >= 6 ? PERIODS[0] : day >= 29 ? PERIODS[1] : day >= 22 ? PERIODS[2] : PERIODS[3];
    ORDERS.push({
      id: "#" + oid, shop: s.name, shopId: s.id,
      paid: `2026-${mo === "Dec" ? "12" : "11"}-${String(dd).padStart(2, "0")} ${String(6 + Math.floor(R() * 16)).padStart(2, "0")}:${String(Math.floor(R() * 60)).padStart(2, "0")}`,
      method: pick(METHODS), ref: (s.channel === "PayPal" ? "PP-" : s.channel === "Airwallex" ? "AW-" : s.channel === "OceanPayment" ? "OP-" : "SP-") + Math.floor(randAmt(50000, 99999, 0)),
      ccy: s.ccy, total: randAmt(s.id === "hometrend" ? 40 : 35, s.id === "luxegear" ? 340 : 260),
      period, status: pick(OSTAT),
    });
  }
}
ORDERS.sort((a, b) => b.paid.localeCompare(a.paid));

const CHANNELS = ["PayPal", "Airwallex", "OceanPayment", "Shopify Payments"];
const TTYPES = ["Payment", "Payment", "Payment", "Payout", "Refund", "Chargeback", "Fee"];
const TSTAT = { Payment: "Success", Payout: "Processing", Refund: "Refunded", Chargeback: "Action required", Fee: "Success" };
const CHANNEL_TXN = [];
for (let i = 0; i < 34; i++) {
  const ch = CHANNELS[i % 4];
  const shop = SHOPS.find(s => s.channel === ch) || pick(SHOPS);
  const type = pick(TTYPES);
  const gross = type === "Fee" ? randAmt(2, 40) : type === "Chargeback" || type === "Refund" ? -randAmt(30, 900) : randAmt(180, 14000);
  const fees = type === "Payout" || type === "Payment" ? -Math.abs(gross) * randAmt(0.029, 0.044, 4) : 0;
  const day = 17 - Math.floor(R() * 28);
  CHANNEL_TXN.push({
    time: `2026-${day >= 1 ? "12" : "11"}-${String(day >= 1 ? day : 30 + day).padStart(2, "0")} ${String(Math.floor(R() * 24)).padStart(2, "0")}:${String(Math.floor(R() * 60)).padStart(2, "0")}`,
    ref: (ch === "PayPal" ? "PP-" : ch === "Airwallex" ? "AW-" : ch === "OceanPayment" ? "OP-" : "SP-") + Math.floor(randAmt(50000, 99999, 0)),
    channel: ch, shop: shop.name, type,
    ccy: shop.ccy, gross: +gross.toFixed(2), fees: +fees.toFixed(2), net: +(gross + fees).toFixed(2),
    period: day >= 6 ? PERIODS[0] : day >= 29 ? PERIODS[1] : day >= 22 ? PERIODS[2] : PERIODS[3],
    status: TSTAT[type],
  });
}
CHANNEL_TXN.sort((a, b) => b.time.localeCompare(a.time));

const MOVES = [
  { date: "Dec 15, 09:12", title: "Statement ST-2026-50 issued", sub: "Net settlement · Dec 06 – Dec 12", amt: 98629.54, dir: "in" },
  { date: "Dec 14, 02:44", title: "Transfer to Ads", sub: "TR-7721 · approved", amt: -5000.00, dir: "out" },
  { date: "Dec 12, 08:30", title: "Transfer to Fulfillment", sub: "TR-7718 · completed", amt: -2000.00, dir: "out" },
  { date: "Dec 10, 11:41", title: "PayPal payout received", sub: "PP-88512 · LuxeGear US", amt: 13390.36, dir: "in" },
  { date: "Dec 09, 14:30", title: "Settlement posted", sub: "ST-2026-49 · Nov 29 – Dec 05", amt: 91008.70, dir: "in" },
];

const TREND30 = [22.1, 22.4, 23.0, 23.2, 23.9, 24.6, 25.4].map(v => v);
const ADV_TREND = (() => { const a = []; let v = 41; for (let i = 0; i < 30; i++) { v += (R() - .42) * 2.4; a.push(+Math.max(30, v).toFixed(1)); } return a; })();

/* ---- statements (added) ---- */
const r2 = n => Math.round(n * 100) / 100;
function buildStatement(id, period, shops, gross, o = {}) {
  const refunds = -r2(gross * 0.028), chargebacks = -r2(gross * 0.022);
  const txnFee = -r2(gross * 0.061), shopFee = -r2(gross * 0.011), disputeFee = -r2(gross * 0.0014);
  const netRev = gross + refunds + chargebacks + txnFee + shopFee + disputeFee;
  const svc = -r2(Math.abs(netRev) * 0.065), resv = -r2(Math.abs(netRev) * 0.10);
  const rel = o.release || 0, ads = -(o.ads || 0), ful = -(o.fulfill || 0), settled = -(o.settled || 0);
  const net = r2(netRev + svc + resv + rel + ads + ful + settled);
  const groups = [
    ["Income", [["Gross revenue", r2(gross)], ["Refunds", refunds], ["Chargebacks", chargebacks]]],
    ["Channel fees", [["Transaction fees", txnFee], ["Shopify fees", shopFee], ["Dispute fees", disputeFee]]],
    ["Service", [["Service fee (6.5%)", svc]]],
    ["Reserve", [["Reserve deduction (10%)", resv], ["Reserve release", rel]]],
    ["Business lines", [["Transfer to Ads", ads], ["Transfer to Fulfillment", ful], ["Previously settled", settled]]],
  ];
  const share = { luxegear: .46, hometrend: .27, petpal: .15, gadget: .12 };
  const byShop = SHOPS.slice(0, shops).map(s => {
    const p = share[s.id], g = r2(gross * p), rf = r2(g * .03), fe = r2(g * .072);
    return { name: s.name, gross: g, refunds: -rf, fees: -fe, net: r2(g - rf - fe), ccy: s.ccy };
  });
  return { id, period, shops, gross: r2(gross), deductions: r2(gross - net), net, ccy: "USD",
    status: o.status || "Posted", updated: o.updated || "", groups, byShop };
}
const STATEMENTS = [
  buildStatement("ST-2026-50", "Dec 06 – Dec 12, 2026", 4, 112840.20, { release: 4200, status: "Awaiting confirmation", updated: "2026-12-15 09:12" }),
  buildStatement("ST-2026-49", "Nov 29 – Dec 05, 2026", 4, 104212.80, { release: 3200, ads: 5000, fulfill: 2000, updated: "2026-12-09 14:30" }),
  buildStatement("ST-2026-48", "Nov 22 – Nov 28, 2026", 4, 98210.10, { release: 2800, ads: 3000, fulfill: 1500, updated: "2026-12-02 11:05" }),
  buildStatement("ST-2026-47", "Nov 15 – Nov 21, 2026", 4, 89120.40, { release: 2400, ads: 2000, updated: "2026-11-26 16:44" }),
  buildStatement("ST-2026-46", "Nov 08 – Nov 14, 2026", 3, 76410.20, { release: 2200, settled: 8000, updated: "2026-11-19 10:21" }),
  buildStatement("ST-2026-45", "Nov 01 – Nov 07, 2026", 3, 71208.90, { release: 1800, updated: "2026-11-12 09:02" }),
];

const ADVANCE = { customer: "Northwind Trading Co.", code: "ADV-10245", nextSettlement: "Dec 21, 2026", termsDays: 7 };
