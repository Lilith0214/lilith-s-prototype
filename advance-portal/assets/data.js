/* Advance Client Portal — mock data (single source for all pages) */
const DATA = {
  customer: {
    name: "Northwind Trading Co.",
    code: "ADV-10245",
    currency: "USD",
    serviceFeePct: 6.5,
    reservePct: 10,
    reserveFreezePct: 20,
    termsDays: 7,
    creditLimit: 150000,
    creditUsed: 42300,
    nextSettlement: "2026-12-21",
    currentPeriod: "Dec 06 – Dec 12, 2026",
  },

  wallets: [
    { line: "Advance",      icon: "💠", color: "var(--primary)", ccy: "USD", available: 25431.87,  frozen: 3210.00,  updated: "17:42 UTC+0", note: "Main settlement wallet" },
    { line: "Ads",          icon: "📣", color: "var(--purple)",  ccy: "USD", available: 12800.50,  frozen: 0,        updated: "17:42 UTC+0", note: "Media buying balance" },
    { line: "Fulfillment",  icon: "📦", color: "var(--orange)",  ccy: "USD", available: 3214.66,   frozen: 180.00,   updated: "17:42 UTC+0", note: "Order fulfillment credit" },
    { line: "Advance",      icon: "💠", color: "var(--primary)", ccy: "EUR", available: 8120.42,   frozen: 0,        updated: "17:42 UTC+0", note: "EU store settlements" },
  ],

  reserve: { balance: 18960.35, accruedTotal: 26410.80, releasedTotal: 7450.45 },

  shops: [
    { id: "luxegear",   name: "LuxeGear US",      domain: "luxegear-us.com",   platform: "Shopify", channel: "PayPal",          ccy: "USD", orders30: 1284, revenue30: 187420.66, refunds30: 6410.20, fees30: 11208.44, net30: 169802.02, lastPeriod: "Dec 06 – Dec 12", status: "Active" },
    { id: "hometrend",  name: "HomeTrend EU",     domain: "hometrend-eu.com",  platform: "Shopify", channel: "Shopify Payments",ccy: "EUR", orders30: 862,  revenue30: 96210.40,  refunds30: 2110.00, fees30: 4802.10,  net30: 89298.30,  lastPeriod: "Dec 06 – Dec 12", status: "Active" },
    { id: "petpal",     name: "PetPal Store",     domain: "petpal-store.com",  platform: "Shopify", channel: "Airwallex",       ccy: "USD", orders30: 540,  revenue30: 41236.90,  refunds30: 980.00,  fees30: 2604.32,  net30: 37652.58,  lastPeriod: "Nov 29 – Dec 05", status: "Active" },
    { id: "gadget",     name: "GadgetHaven US",   domain: "gadgethaven.com",   platform: "Shopify", channel: "OceanPayment",    ccy: "USD", orders30: 312,  revenue30: 28910.10,  refunds30: 1450.60, fees30: 1806.90,  net30: 25652.60,  lastPeriod: "Nov 29 – Dec 05", status: "Reconciling" },
  ],

  statements: [
    { id: "ST-2026-50", period: "Dec 06 – Dec 12, 2026", shops: 4, gross: 112840.20, deductions: 14210.66, net: 98629.54, ccy: "USD",
      status: "Awaiting confirmation", updated: "2026-12-15 09:12",
      breakdown: [
        ["Income", "Gross revenue", 118960.20], ["Income", "Refunds", -3120.00], ["Income", "Chargebacks", -3000.00],
        ["Channel fees", "Transaction fees", -6810.20], ["Channel fees", "Shopify fees", -1240.46], ["Channel fees", "Dispute fees", -160.00],
        ["Service", "Service fee (6.5%)", -7154.62],
        ["Reserve", "Reserve deduction (10%)", -11010.92], ["Reserve", "Reserve release", 4200.00],
        ["Business lines", "Transfer to Ads", 0], ["Business lines", "Transfer to Fulfillment", 0], ["Business lines", "Previously settled", 0],
      ] },
    { id: "ST-2026-49", period: "Nov 29 – Dec 05, 2026", shops: 4, gross: 104212.80, deductions: 13204.10, net: 91008.70, ccy: "USD",
      status: "Posted", updated: "2026-12-09 14:30",
      breakdown: [
        ["Income", "Gross revenue", 109840.80], ["Income", "Refunds", -2830.00], ["Income", "Chargebacks", -2798.00],
        ["Channel fees", "Transaction fees", -6210.40], ["Channel fees", "Shopify fees", -1180.70], ["Channel fees", "Dispute fees", -160.00],
        ["Service", "Service fee (6.5%)", -6520.18],
        ["Reserve", "Reserve deduction (10%)", -10203.82], ["Reserve", "Reserve release", 3200.00],
        ["Business lines", "Transfer to Ads", -5000.00], ["Business lines", "Transfer to Fulfillment", -2000.00], ["Business lines", "Previously settled", 0],
      ] },
    { id: "ST-2026-48", period: "Nov 22 – Nov 28, 2026", shops: 4, gross: 98210.10, deductions: 12400.80, net: 85809.30, ccy: "USD",
      status: "Posted", updated: "2026-12-02 11:05",
      breakdown: [
        ["Income", "Gross revenue", 103410.10], ["Income", "Refunds", -2400.00], ["Income", "Chargebacks", -2800.00],
        ["Channel fees", "Transaction fees", -5900.80], ["Channel fees", "Shopify fees", -990.00], ["Channel fees", "Dispute fees", -140.00],
        ["Service", "Service fee (6.5%)", -6100.20],
        ["Reserve", "Reserve deduction (10%)", -9610.80], ["Reserve", "Reserve release", 2800.00],
        ["Business lines", "Transfer to Ads", -3000.00], ["Business lines", "Transfer to Fulfillment", -1500.00], ["Business lines", "Previously settled", 0],
      ] },
    { id: "ST-2026-47", period: "Nov 15 – Nov 21, 2026", shops: 4, gross: 89120.40, deductions: 11802.10, net: 77318.30, ccy: "USD",
      status: "In dispute", updated: "2026-11-26 16:44",
      breakdown: [
        ["Income", "Gross revenue", 94210.40], ["Income", "Refunds", -2490.00], ["Income", "Chargebacks", -2600.00],
        ["Channel fees", "Transaction fees", -5602.10], ["Channel fees", "Shopify fees", -900.00], ["Channel fees", "Dispute fees", -200.00],
        ["Service", "Service fee (6.5%)", -5500.20],
        ["Reserve", "Reserve deduction (10%)", -8900.80], ["Reserve", "Reserve release", 2400.00],
        ["Business lines", "Transfer to Ads", -2000.00], ["Business lines", "Transfer to Fulfillment", -1000.00], ["Business lines", "Previously settled", 0],
      ] },
    { id: "ST-2026-46", period: "Nov 08 – Nov 14, 2026", shops: 3, gross: 76410.20, deductions: 9800.60, net: 66609.60, ccy: "USD",
      status: "Posted", updated: "2026-11-19 10:21", breakdown: [] },
    { id: "ST-2026-45", period: "Nov 01 – Nov 07, 2026", shops: 3, gross: 71208.90, deductions: 9204.30, net: 62004.60, ccy: "USD",
      status: "Posted", updated: "2026-11-12 09:02", breakdown: [] },
  ],

  transactions: [
    { date: "2026-12-15 09:12", type: "Statement issued",       wallet: "Advance", ref: "ST-2026-50",  amount: 98629.54,  after: 25431.87, status: "Awaiting confirmation" },
    { date: "2026-12-14 02:44", type: "Transfer to Ads",        wallet: "Ads",     ref: "TR-7721",     amount: 5000.00,   after: 12800.50, status: "Completed" },
    { date: "2026-12-12 08:30", type: "Transfer to Fulfillment",wallet: "Fulfill", ref: "TR-7718",     amount: 2000.00,   after: 3214.66,  status: "Completed" },
    { date: "2026-12-10 11:41", type: "Channel receipt",        wallet: "Advance", ref: "PP-88512",    amount: 14210.66,  after: 20431.87, status: "Completed" },
    { date: "2026-12-09 14:30", type: "Settlement credit",      wallet: "Advance", ref: "ST-2026-49",  amount: 91008.70,  after: 15431.87, status: "Posted" },
    { date: "2026-12-09 14:30", type: "Service fee",            wallet: "Advance", ref: "ST-2026-49",  amount: -6520.18,  after: 15431.87, status: "Posted" },
    { date: "2026-12-09 14:30", type: "Reserve deduction",      wallet: "Advance", ref: "ST-2026-49",  amount: -10203.82, after: 15431.87, status: "Posted" },
    { date: "2026-12-09 14:30", type: "Reserve release",        wallet: "Advance", ref: "ST-2026-49",  amount: 3200.00,   after: 15431.87, status: "Posted" },
    { date: "2026-12-08 16:05", type: "Withdrawal",             wallet: "Advance", ref: "WD-3301",     amount: -20000.00, after: 12431.87, status: "Completed" },
    { date: "2026-12-05 09:22", type: "Refund clawback",        wallet: "Advance", ref: "RB-2210",     amount: -2830.00,  after: 32431.87, status: "Completed" },
    { date: "2026-12-02 11:05", type: "Settlement credit",      wallet: "Advance", ref: "ST-2026-48",  amount: 85809.30,  after: 35431.87, status: "Posted" },
    { date: "2026-12-02 11:05", type: "Transfer to Ads",        wallet: "Ads",     ref: "TR-7690",     amount: 3000.00,   after: 7800.50,  status: "Completed" },
  ],

  transfers: [
    { date: "2026-12-15 10:02", to: "Ads",         amount: 8000.00, ccy: "USD", ref: "TR-7725", status: "Pending approval", by: "You" },
    { date: "2026-12-14 02:44", to: "Ads",         amount: 5000.00, ccy: "USD", ref: "TR-7721", status: "Completed", by: "You" },
    { date: "2026-12-12 08:30", to: "Fulfillment", amount: 2000.00, ccy: "USD", ref: "TR-7718", status: "Completed", by: "You" },
    { date: "2026-12-02 11:05", to: "Ads",         amount: 3000.00, ccy: "USD", ref: "TR-7690", status: "Completed", by: "You" },
    { date: "2026-11-28 15:40", to: "Fulfillment", amount: 1500.00, ccy: "USD", ref: "TR-7655", status: "Rejected", by: "You" },
    { date: "2026-11-25 09:10", to: "Ads",         amount: 2000.00, ccy: "USD", ref: "TR-7620", status: "Completed", by: "You" },
  ],

  reserveChain: [
    { period: "Dec 06 – Dec 12", opening: 15760.35, accrued: 11010.92, released: -4200.00, closing: 22571.27, status: "Pending confirmation" },
    { period: "Nov 29 – Dec 05", opening: 12760.35, accrued: 10203.82, released: -3200.00, closing: 15760.35, status: "Posted" },
    { period: "Nov 22 – Nov 28", opening: 9560.35,  accrued: 9610.80,  released: -2800.00, closing: 12760.35, status: "Posted" },
    { period: "Nov 15 – Nov 21", opening: 6160.35,  accrued: 8900.80,  released: -2400.00, closing: 9560.35,  status: "In dispute" },
    { period: "Nov 08 – Nov 14", opening: 3260.35,  accrued: 7600.60,  released: -2200.00, closing: 6160.35,  status: "Posted" },
  ],

  incoming: [
    { ref: "PP-88512", shop: "LuxeGear US",    channel: "PayPal",           type: "Payment",   gross: 14210.66, fees: -820.30, net: 13390.36, ccy: "USD", period: "Dec 06 – Dec 12", status: "Success",  proof: "No proof required", time: "2026-12-10 11:41" },
    { ref: "PP-88487", shop: "LuxeGear US",    channel: "PayPal",           type: "Payment",   gross: 9820.40,  fees: -585.12, net: 9235.28,  ccy: "USD", period: "Dec 06 – Dec 12", status: "Success",  proof: "No proof required", time: "2026-12-09 08:15" },
    { ref: "SP-33201", shop: "HomeTrend EU",   channel: "Shopify Payments", type: "Payout",    gross: 12040.00, fees: -602.00, net: 11438.00, ccy: "EUR", period: "Dec 06 – Dec 12", status: "Processing", proof: "No proof required", time: "2026-12-08 02:30" },
    { ref: "AW-55210", shop: "PetPal Store",   channel: "Airwallex",        type: "Payment",   gross: 6210.80,  fees: -372.60, net: 5838.20,  ccy: "USD", period: "Nov 29 – Dec 05", status: "Success",  proof: "No proof required", time: "2026-12-05 16:22" },
    { ref: "PP-88301", shop: "LuxeGear US",    channel: "PayPal",           type: "Refund",    gross: -1240.00, fees: 0,       net: -1240.00,  ccy: "USD", period: "Nov 29 – Dec 05", status: "Refunded", proof: "No proof required", time: "2026-12-04 10:05" },
    { ref: "OP-71120", shop: "GadgetHaven US", channel: "OceanPayment",     type: "Payment",   gross: 4820.10,  fees: -289.20, net: 4530.90,  ccy: "USD", period: "Nov 29 – Dec 05", status: "Action required", proof: "Proof processing", time: "2026-12-03 09:44" },
    { ref: "PP-88256", shop: "LuxeGear US",    channel: "PayPal",           type: "Chargeback",gross: -600.00,  fees: -15.00,  net: -615.00,  ccy: "USD", period: "Nov 22 – Nov 28", status: "Failed",   proof: "No proof required", time: "2026-11-30 12:10" },
    { ref: "AW-55102", shop: "PetPal Store",   channel: "Airwallex",        type: "Payment",   gross: 5120.30,  fees: -307.20, net: 4813.10,  ccy: "USD", period: "Nov 22 – Nov 28", status: "Success",  proof: "No proof required", time: "2026-11-28 07:50" },
  ],

  orders: [
    { id: "#10422", name: "20422", shop: "LuxeGear US",    paid: "2026-12-12 21:04", ccy: "USD", total: 189.90, method: "PayPal",  ref: "PP-90211", period: "Dec 06 – Dec 12", status: "Paid" },
    { id: "#10421", name: "20421", shop: "LuxeGear US",    paid: "2026-12-12 18:40", ccy: "USD", total: 249.00, method: "Visa",    ref: "PP-90208", period: "Dec 06 – Dec 12", status: "Paid" },
    { id: "#8810",  name: "8810",  shop: "HomeTrend EU",   paid: "2026-12-12 15:22", ccy: "EUR", total: 132.50, method: "Mastercard", ref: "SP-33201", period: "Dec 06 – Dec 12", status: "Paid" },
    { id: "#5521",  name: "5521",  shop: "PetPal Store",   paid: "2026-12-11 22:10", ccy: "USD", total: 76.20,  method: "Apple Pay", ref: "AW-55210", period: "Dec 06 – Dec 12", status: "Paid" },
    { id: "#10402", name: "20402", shop: "LuxeGear US",    paid: "2026-12-10 09:31", ccy: "USD", total: 320.00, method: "PayPal",  ref: "PP-90122", period: "Dec 06 – Dec 12", status: "Partially refunded" },
    { id: "#3320",  name: "3320",  shop: "GadgetHaven US", paid: "2026-12-09 20:15", ccy: "USD", total: 95.40,  method: "Visa",    ref: "OP-71120", period: "Nov 29 – Dec 05", status: "Paid" },
    { id: "#8795",  name: "8795",  shop: "HomeTrend EU",   paid: "2026-12-08 11:02", ccy: "EUR", total: 210.00, method: "Mastercard", ref: "SP-33188", period: "Nov 29 – Dec 05", status: "Refunded" },
    { id: "#5502",  name: "5502",  shop: "PetPal Store",   paid: "2026-12-07 14:44", ccy: "USD", total: 58.90,  method: "Apple Pay", ref: "AW-55190", period: "Nov 29 – Dec 05", status: "Paid" },
  ],

  creditUsage: [
    { date: "2026-12-15", type: "Statement hold",   ref: "ST-2026-50", amount: 42300.00, dir: "hold",   after: 42300.00, status: "Active" },
    { date: "2026-12-09", type: "Release",          ref: "ST-2026-49", amount: -38100.00,dir: "release",after: 42300.00, status: "Released" },
    { date: "2026-12-08", type: "Transfer hold",    ref: "TR-7721",    amount: 5000.00,  dir: "hold",   after: 80400.00, status: "Active" },
    { date: "2026-12-02", type: "Release",          ref: "ST-2026-48", amount: -35800.00,dir: "release",after: 75400.00, status: "Released" },
    { date: "2026-11-26", type: "Statement hold",   ref: "ST-2026-47", amount: 30200.00, dir: "hold",   after: 111200.00,status: "Active" },
    { date: "2026-11-19", type: "Release",          ref: "ST-2026-46", amount: -28600.00,dir: "release",after: 81000.00, status: "Released" },
  ],

  balanceSeries: {
    "7D":  [22.1, 22.4, 23.0, 23.2, 23.9, 24.6, 25.4],
    "30D": [12.1, 13.2, 12.8, 14.4, 15.1, 14.9, 16.2, 17.0, 16.4, 17.9, 18.6, 19.1, 18.8, 19.9, 20.6, 21.2, 20.8, 21.9, 22.4, 23.0, 22.6, 23.4, 24.1, 23.8, 24.5, 25.0, 24.6, 25.1, 25.3, 25.4],
    "90D": [4.2, 5.1, 4.8, 6.2, 7.0, 6.6, 8.1, 9.0, 8.6, 10.2, 11.0, 10.4, 12.1, 13.2, 12.8, 14.4, 15.1, 14.9, 16.2, 17.0, 16.4, 17.9, 18.6, 19.1, 18.8, 19.9, 20.6, 21.2, 20.8, 21.9, 22.4, 23.0, 22.6, 23.4, 24.1, 23.8, 24.5, 25.0, 24.6, 25.4],
  },

  shopRevenueSeries: {
    luxegear:  [52, 58, 55, 61, 66, 70, 68, 74, 71, 78, 82, 80, 86, 91],
    hometrend: [30, 33, 31, 36, 38, 41, 39, 44, 42, 46, 49, 47, 51, 54],
    petpal:    [14, 16, 15, 18, 19, 21, 20, 23, 22, 25, 27, 26, 29, 31],
    gadget:    [9, 10, 10, 12, 13, 12, 14, 15, 14, 16, 17, 16, 18, 19],
  },
};
