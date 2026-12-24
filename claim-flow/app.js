/* Fund 一键认领原型：三步向导 + 流水找转账审核单（置顶高亮、预充优先、默认选中） */
const FLOW = {
  id: '2026122419028073400480089959054', time: '2026-12-24 19:53:35',
  day: '2026-12-24', platform: 'Worldfirst', currency: 'USD', amount: 214.50
};
const CHANNELS = ['Wise','Airwallex','Payoneer','Worldfirst','PingPong','Bank Transfer','Others','PayPal','Stripe','HSBC USD (Swift)','Slash','大新银行','汇丰银行','OceanPayment','支付宝','Mercury（水星支付）'];
const FLOWS = [
  ['Worldfirst','Worldfirst-Breeze','BREEZE ECOM LIMITED',FLOW.id,FLOW.time,'USD','214.50','待认领'],
  ['Worldfirst','Worldfirst-Breeze','BREEZE ECOM LIMITED','2026122419028073400480090001682','2026-12-24 19:58:21','USD','6000.00','待认领'],
  ['Worldfirst','Worldfirst-Bluesky','BLUESKY ECOM LIMITED','202612241902807340063009002933','2026-12-24 19:52:48','USD','7695.00','待认领'],
  ['Worldfirst','Worldfirst-Muxuehk01','MUXUE TRADE LIMITED','2026122419028073400880091483876','2026-12-24 18:08:38','USD','64.35','已认领','广告'],
  ['Worldfirst','Worldfirst-Breeze','BREEZE ECOM LIMITED','2026122419028073400480089983074','2026-12-24 17:54:25','EUR','34.80','已认领','履约'],
];
const MERCHANTS = {
  '履约': [['18872','Alexandre--身体油--Enna'],['22130','Djileo']],
  '广告': [['12053','Kain/Jeroen'],['14220','星辰出海 广告主账户']],
};
/* 存量未匹配审核单（已创建），按商户分组 */
const VOUCHERS = {
  '18872': [
    {no:'2136052306854195200', merchant:'18872', name:'Alexandre--身体油--Enna', line:'履约', platform:'Worldfirst', currency:'USD', amount:215.02, created:'2026-12-22 10:12', prepay:true},
    {no:'2136051797606969344', merchant:'18872', name:'Alexandre--身体油--Enna', line:'履约', platform:'Worldfirst', currency:'USD', amount:214.50, created:'2026-12-24 09:40', prepay:false},
    {no:'2136051797606969355', merchant:'18872', name:'Alexandre--身体油--Enna', line:'履约', platform:'Worldfirst', currency:'USD', amount:214.80, created:'2026-12-20 15:02', prepay:false},
    {no:'2136051797606969366', merchant:'18872', name:'Alexandre--身体油--Enna', line:'履约', platform:'Worldfirst', currency:'USD', amount:210.00, created:'2026-12-10 11:30', prepay:false},
    {no:'2136051797606969377', merchant:'18872', name:'Alexandre--身体油--Enna', line:'履约', platform:'Worldfirst', currency:'USD', amount:216.90, created:'2026-12-23 17:21', prepay:false},
    {no:'2136051797606969388', merchant:'19001', name:'STEINBERG LLC', line:'履约', platform:'Worldfirst', currency:'USD', amount:214.50, created:'2026-12-24 08:15', prepay:false},
  ],
  '12053': [
    {no:'2136052306854195301', merchant:'12053', name:'Kain/Jeroen', line:'广告', platform:'Worldfirst', currency:'USD', amount:216.00, created:'2026-12-22 12:00', prepay:true},
    {no:'2136052306854195302', merchant:'12053', name:'Kain/Jeroen', line:'广告', platform:'Worldfirst', currency:'USD', amount:214.50, created:'2026-12-24 09:10', prepay:false},
    {no:'2136052306854195303', merchant:'12053', name:'Kain/Jeroen', line:'广告', platform:'Worldfirst', currency:'USD', amount:213.90, created:'2026-12-23 14:44', prepay:false},
    {no:'2136052306854195304', merchant:'12053', name:'Kain/Jeroen', line:'广告', platform:'Worldfirst', currency:'USD', amount:210.00, created:'2026-12-05 10:00', prepay:false},
  ],
  '22130': [
    {no:'2136052306854195401', merchant:'22130', name:'Djileo', line:'履约', platform:'Worldfirst', currency:'USD', amount:214.50, created:'2026-12-24 08:30', prepay:false},
  ],
  '14220': [],
};

const state = {
  scenario: 'prepay', step: 1, line: '履约', merchant: '18872',
  created: true, query: '', selected: null, newAmount: FLOW.amount,
};

const $ = s => document.querySelector(s);
const fmt = n => 'USD ' + n.toFixed(2);
const dayGap = d => Math.round((new Date(FLOW.day) - new Date(d.split(' ')[0])) / 864e5);

function baseVouchers() {
  let list = (VOUCHERS[state.merchant] || []).map(v => ({...v}));
  if (state.scenario === 'noprepay') list.forEach(v => v.prepay = false);
  if (state.scenario === 'miss') list = list.filter(v => !isHit(v));
  if (state.scenario === 'prepay' || state.scenario === 'noprepay' || state.scenario === 'new') { /* full list */ }
  return list;
}
function isHit(v) {
  if (v.merchant !== state.merchant || v.line !== state.line) return false;
  if (v.platform !== FLOW.platform || v.currency !== FLOW.currency) return false;
  const g = dayGap(v.created);
  if (g < 0 || g > 30) return false;
  const d = Math.abs(FLOW.amount - v.amount);
  return d <= 0.005 || d <= 1 || d <= v.amount * 0.01 + 0.000001;
}
function ranked() {
  const hits = baseVouchers().filter(isHit);
  hits.sort((a,b) => (Math.abs(FLOW.amount-a.amount) - Math.abs(FLOW.amount-b.amount))
    || (dayGap(a.created) - dayGap(b.created))
    || (a.created < b.created ? 1 : -1));
  const pre = hits.filter(v => v.prepay), rest = hits.filter(v => !v.prepay);
  return [...pre, ...rest];
}

/* ---------- render ---------- */
function renderChannelTabs() {
  $('#channelTabs').innerHTML = CHANNELS.map(c => `<button class="${c===FLOW.platform?'on':''}">${c}</button>`).join('')
    + '<span style="margin-left:auto"><button class="btn">手动上传Excel</button> <button class="btn">下载Excel模版</button> <button class="btn primary">导出数据</button></span>';
}
function renderFlows() {
  $('#flowRows').innerHTML = FLOWS.map((r,i) => `<tr>
    <td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td>
    <td title="${r[3]}">${r[3].slice(0,22)}…</td><td>${r[4]}</td><td>${r[5]}</td>
    <td class="money">${r[6]}</td><td>${r[8]||'-'}</td><td>${r[8]||'-'}</td>
    <td>${r[7]==='待认领' ? '<span class="tag wait">待认领</span>' : '<span class="tag done">已认领</span>'}</td>
    <td>${r[7]==='待认领' ? `<span class="op" data-claim>一键认领</span> · <span class="op">操作日志</span>` : '<span class="op">操作日志</span>'}</td>
  </tr>`).join('');
}
function flowHead() {
  return `<div class="blk gray"><h4>收款流水</h4><div class="kv">
    <div><div class="k">交易 ID</div><div class="v">${FLOW.id}</div></div>
    <div><div class="k">交易时间（UTC+8）</div><div class="v">${FLOW.time}</div></div>
    <div><div class="k">支付渠道</div><div class="v">${FLOW.platform}</div></div>
    <div><div class="k">流水金额</div><div class="v money">${fmt(FLOW.amount)}</div></div>
  </div></div>`;
}
function merchantChip() {
  const name = (MERCHANTS[state.line].find(m => m[0]===state.merchant)||['',''])[1];
  return `<div style="margin-bottom:12px;color:var(--t2)">当前认领商户：<span class="tag" style="background:#e6f4ff;color:#0958d9;border:1px solid #91caff">${state.line}</span> <b style="margin-left:6px">USD | ${state.merchant} ${name}</b></div>`;
}

function renderStep1() {
  const opts = MERCHANTS[state.line].map(([id,name]) => `<option value="${id}" ${id===state.merchant?'selected':''}>${id}&nbsp;&nbsp;${name}</option>`).join('');
  return flowHead() + `<div class="blk"><h4>认领信息</h4>
    <div class="form-row">
      <div class="fitem"><label><em>*</em>业务线</label><div class="radios">
        <label><input type="radio" name="line" value="广告" ${state.line==='广告'?'checked':''}/>广告</label>
        <label><input type="radio" name="line" value="履约" ${state.line==='履约'?'checked':''}/>履约</label>
        <label title="拒付业务线无认领流水需求，本次不在范围"><input type="radio" name="line" value="拒付" disabled/>拒付</label>
      </div></div>
      <div class="fitem"><label><em>*</em>商户</label><select id="mSel">${opts}</select></div>
    </div>
    <p class="hint" style="margin-top:12px">先确定入账商户，下一步再关联已有审核单或填写新单信息。</p></div>`;
}

function renderStep2() {
  const all = baseVouchers();
  const hits = ranked();
  const hitSet = new Set(hits.map(v => v.no));
  let list = all;
  if (state.query) list = all.filter(v => v.no.includes(state.query));
  else list = [...hits, ...all.filter(v => !hitSet.has(v.no))];
  const rows = list.map(v => `<tr class="${hitSet.has(v.no)?'hit':''} ${state.selected===v.no?'sel':''}">
    <td><input type="radio" name="vsel" value="${v.no}" ${state.selected===v.no?'checked':''}/></td>
    <td>${v.no}${v.prepay?'<span class="prepay">预充</span>':''}</td>
    <td>${v.merchant} ${v.name}</td><td>${v.line}</td><td>${v.platform}</td>
    <td>${fmt(v.amount)}</td><td>${v.created}</td>
    <td><span class="tag wait">待匹配</span></td></tr>`).join('');
  const prepayTip = hits.some(v => v.prepay)
    ? `<div class="note-orange">⚠ 该商户存在预充的转账审核单，请留意回收预充金额</div>` : '';
  return flowHead() + merchantChip()
    + `<div class="note-yellow">该商户有 ${all.length} 张转账币种与流水一致的待匹配审核单，建议优先关联，避免重复创建。</div>`
    + `<div class="form-row" style="margin-bottom:10px"><div class="fitem"><label><em>*</em>是否已创建转账审核单</label>
       <div class="radios">
         <label><input type="radio" name="created" value="1" ${state.created?'checked':''}/>已创建</label>
         <label><input type="radio" name="created" value="0" ${!state.created?'checked':''}/>未创建</label>
       </div></div></div>`
    + (state.created ? prepayTip
        + `<div class="search-row"><input id="vQuery" placeholder="输入转账审核单号查询" value="${state.query}"/><button class="btn primary" id="btnQuery">查 询</button></div>
           <table class="grid vtable"><thead><tr><th></th><th>转账审核单号</th><th>商户</th><th>子业务</th><th>渠道</th><th>转账金额</th><th>创建时间</th><th>状态</th></tr></thead>
           <tbody>${rows || '<tr><td colspan="8" class="empty">无匹配单号</td></tr>'}</tbody></table>
           <p class="foot-note">仅待匹配且转账币种与流水一致的审核单可关联，默认展示前 50 条。绿色底为推荐命中单（置顶排序：预充优先 → 金额差额小 → 自然日近 → 创建时间近）。</p>`
      : `<div class="note-yellow">未创建：填写新单信息，新建单不参与推荐。</div>
         <div class="form-row">
           <div class="fitem"><label>转账平台</label><input value="${FLOW.platform}" disabled/></div>
           <div class="fitem"><label>转账币种</label><input value="USD" disabled/></div>
           <div class="fitem"><label><em>*</em>转账金额</label><input type="number" id="newAmt" value="${state.newAmount}" step="0.01"/></div>
           <div class="fitem"><label>转账凭证</label><input placeholder="上传凭证（图片/PDF）" disabled/></div>
         </div>`);
}

function renderStep3() {
  let transfer = state.newAmount;
  if (state.created) { const v = baseVouchers().find(x => x.no === state.selected); transfer = v ? v.amount : FLOW.amount; }
  const diff = +(transfer - FLOW.amount).toFixed(2);
  const threshold = Math.max(1, transfer * 0.01);
  const over = Math.abs(diff) > threshold + 0.000001;
  const v = state.created ? baseVouchers().find(x => x.no === state.selected) : null;
  return flowHead() + merchantChip()
    + `<div class="blk gray"><h4>手续费补足</h4><div class="kv">
        <div><div class="k">流水金额</div><div class="v money">${fmt(FLOW.amount)}</div></div>
        <div><div class="k">转账金额</div><div class="v money">${fmt(transfer)}</div></div>
        <div><div class="k">手续费差额</div><div class="v" style="color:${over?'var(--err)':'var(--ok)'}">${fmt(Math.abs(diff))}</div></div>
        <div><div class="k">本次手续费补足</div><div class="v">${diff > 0 && !over ? fmt(diff) : '-'}</div></div>
      </div>${over ? `<div class="note-red">✕ 手续费差额已超出阈值（${fmt(threshold)}），请修改转账审核单对应金额。</div>` : ''}
      ${v && v.prepay ? '<div class="note-orange">⚠ 该单为预充转账审核单，请留意回收预充金额</div>' : ''}</div>
      <div class="blk gray"><h4>入账换算</h4><div class="kv">
        <div><div class="k">换算基数</div><div class="v money">${fmt(FLOW.amount)}</div></div>
        <div><div class="k">入账换算金额</div><div class="v money">${fmt(FLOW.amount)}</div></div>
      </div><div class="note-blue" style="margin:10px 0 0">ℹ 流水与商户币种相同，按原币种入账，无需汇率换算。</div></div>
      <div class="blk gray"><h4>最终入账</h4><div class="kv"><div><div class="k">最终入账金额</div>
        <div class="v ${over?'hint':''}">${over ? '暂不能入账' : fmt(FLOW.amount)}</div></div></div></div>`;
}

function renderWizard() {
  document.querySelectorAll('.st').forEach(el => {
    const n = +el.dataset.step;
    el.classList.toggle('on', n === state.step);
    el.classList.toggle('done', n < state.step);
    el.querySelector('i').textContent = n < state.step ? '✓' : n;
  });
  $('#stepBody').innerHTML = state.step === 1 ? renderStep1() : state.step === 2 ? renderStep2() : renderStep3();
  $('#btnPrev').style.display = state.step === 1 ? 'none' : '';
  $('#btnCancel').style.display = state.step === 1 ? '' : 'none';
  $('#btnNext').hidden = state.step === 3;
  $('#btnConfirm').hidden = state.step !== 3;
  if (state.step === 2) {
    $('#btnNext').disabled = state.created ? !state.selected : !(state.newAmount > 0);
    $('#btnNext').title = state.created && !state.selected ? '请先选择转账审核单' : '';
  } else $('#btnNext').disabled = false;
  if (state.step === 3) {
    const transfer = state.created ? (baseVouchers().find(x => x.no === state.selected)?.amount ?? FLOW.amount) : state.newAmount;
    const over = Math.abs(transfer - FLOW.amount) > Math.max(1, transfer * 0.01) + 0.000001;
    $('#btnConfirm').disabled = over;
  }
}

/* ---------- events ---------- */
function openWizard() {
  state.step = 1; state.selected = null; state.query = '';
  state.created = state.scenario !== 'new';
  $('#mask').hidden = false; renderWizard();
}
function autoSelectTop() {
  const hits = ranked();
  state.selected = hits.length ? hits[0].no : null;
}
$('#flowRows').addEventListener('click', e => { if (e.target.dataset.claim !== undefined) openWizard(); });
$('#btnClose').onclick = $('#btnCancel').onclick = () => $('#mask').hidden = true;
$('#btnPrev').onclick = () => { state.step = Math.max(1, state.step - 1); renderWizard(); };
$('#btnNext').onclick = () => {
  if (state.step === 1) { state.step = 2; if (state.created) autoSelectTop(); }
  else if (state.step === 2) {
    if (state.created && !state.selected) return;
    state.step = 3;
  }
  renderWizard();
};
$('#btnConfirm').onclick = () => {
  toast('已提交认领，走现有充值流程');
  $('#mask').hidden = true;
  FLOWS[0][7] = '已认领'; renderFlows();
};
$('#stepBody').addEventListener('change', e => {
  if (e.target.name === 'line') {
    state.line = e.target.value;
    state.merchant = MERCHANTS[state.line][0][0];
    state.selected = null; renderWizard();
  } else if (e.target.id === 'mSel') { state.merchant = e.target.value; state.selected = null; renderWizard(); }
  else if (e.target.name === 'created') { state.created = e.target.value === '1'; state.selected = null; if (state.created) autoSelectTop(); renderWizard(); }
  else if (e.target.name === 'vsel') { state.selected = e.target.value; renderWizard(); }
  else if (e.target.id === 'newAmt') { state.newAmount = +e.target.value; renderWizard(); }
});
$('#stepBody').addEventListener('click', e => { if (e.target.id === 'btnQuery') { state.query = $('#vQuery').value.trim(); renderWizard(); } });
$('#stepBody').addEventListener('input', e => { if (e.target.id === 'vQuery' && !e.target.value) { state.query = ''; renderWizard(); } });
$('#scenarioSeg').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  document.querySelectorAll('#scenarioSeg button').forEach(x => x.classList.toggle('on', x === b));
  state.scenario = b.dataset.scenario;
  openWizard();
});
function toast(msg, warn) {
  const el = document.createElement('div');
  el.className = 'toast' + (warn ? ' warn' : '');
  el.textContent = msg;
  $('#toasts').appendChild(el);
  setTimeout(() => el.remove(), 2400);
}
renderChannelTabs(); renderFlows();
/* 打开页面即展示一键认领弹窗（默认第 1 步），与线上系统截图一致 */
openWizard();
