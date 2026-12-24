/* Fund 收款明细 / 一键认领原型 v3
   第1步：系统推荐认领商户（命中默认打开使用推荐并预填业务线+商户）
   第2步：流水找转账审核单（命中置顶+统一高亮，预充最前+常驻提示，默认选中第一笔，单选） */
const FLOW_DAY = '2026-12-24';
const CHANNELS = ['Wise','Airwallex','Payoneer','Worldfirst','PingPong','Bank Transfer','Others','PayPal','Stripe','HSBC USD (Swift)','Bank Wise EUR (SEPA)','Bank Wise GBP (domestic)','Bank Wise USD (Swift)','Slash','大新银行','汇丰银行','OceanPayment','支付宝','农业银行','招商银行','内部调拨虚拟账户','Mercury（水星支付）','摩根大通（大通银行）','工商银行'];
const FILTERS = ['账户别名','主体名称','交易时间','认领类型','认领业务','认领时间','认领状态','认领商户ID','交易ID','交易金额(最小金额)','交易金额(最大金额)','交易币种','推荐业务线','推荐商户ID','应收单标记','业务员','业务经理','付款方名称','付款方账号','电商平台/支付网关','收款人店铺','附言','备注'];
/* rec: 系统推荐（历史数据判定 业务线+商户id） */
const FLOWS = [
  {p:'Worldfirst',acc:'Worldfirst-Muxuehk01',ent:'MUXUE TRADE LIMITED',id:'202612241902807340088009150028',time:'2026-12-24 21:13:12',cur:'USD',amt:1500.00,payer:'1/BEH STARSHINE LLC 2/91 GERRY ST APT 3/US/BROOKLYN,11206 8183,NY',acctNo:'483106962151',memo:'B/O BANK=483106962151 …',src:'api',rec:{line:'履约',mid:'22130',name:'Djileo',reason:'近 90 天该付款方账号 483106962151 的 8 笔 USD 流水均认领至 22130 Djileo（履约）'}},
  {p:'Worldfirst',acc:'Worldfirst-Breeze',ent:'BREEZE ECOM LIMITED',id:'2026122419028073400480089961488',time:'2026-12-24 20:01:17',cur:'USD',amt:103971.50,payer:'JFM HOLDING GROU',acctNo:'-',memo:'-',src:'api',rec:null},
  {p:'Worldfirst',acc:'Worldfirst-Breeze',ent:'BREEZE ECOM LIMITED',id:'2026122419028073400480089981568',time:'2026-12-24 20:00:27',cur:'USD',amt:97.80,payer:'ecommix B.V.',acctNo:'-',memo:'-',src:'api',rec:null},
  {p:'Worldfirst',acc:'Worldfirst-Bluesky',ent:'BLUESKY ECOM LIMITED',id:'2026122419028073400630090040227',time:'2026-12-24 19:58:40',cur:'USD',amt:87.50,payer:'BFJ LIMITED',acctNo:'-',memo:'-',src:'api',rec:null},
  {p:'Worldfirst',acc:'Worldfirst-Breeze',ent:'BREEZE ECOM LIMITED',id:'2026122419028073400480089987003',time:'2026-12-24 19:58:30',cur:'USD',amt:20.00,payer:'Aston E Business Ltd',acctNo:'-',memo:'-',src:'api',rec:null},
  {p:'Worldfirst',acc:'Worldfirst-Breeze',ent:'BREEZE ECOM LIMITED',id:'2026122419028073400480090001682',time:'2026-12-24 19:58:21',cur:'USD',amt:60.00,payer:'ANDREIA CONSULTI',acctNo:'-',memo:'-',src:'api',rec:null},
  {p:'Worldfirst',acc:'Worldfirst-Breeze',ent:'BREEZE ECOM LIMITED',id:'2026122419028073400480089961476',time:'2026-12-24 19:58:12',cur:'USD',amt:74.00,payer:'Aston E Business Ltd',acctNo:'-',memo:'-',src:'api',rec:null},
  {p:'Worldfirst',acc:'Worldfirst-Breeze',ent:'BREEZE ECOM LIMITED',id:'2026122419028073400480089959054',time:'2026-12-24 19:53:35',cur:'USD',amt:214.50,payer:'SLASH - ROWAN HE',acctNo:'-',memo:'-',src:'api',rec:{line:'履约',mid:'18872',name:'Alexandre--身体油--Enna',reason:'近 90 天付款方账号 483106962151 的 12 笔 USD 流水均认领至 18872 Alexandre--身体油--Enna（履约），金额档位命中第二档'}},
  {p:'Worldfirst',acc:'Worldfirst-Breeze',ent:'BREEZE ECOM LIMITED',id:'2026122419028073400880091503015',time:'2026-12-24 17:46:10',cur:'USD',amt:3957.00,payer:'SLASH - NCMETRIC',acctNo:'-',memo:'-',src:'api',rec:{line:'履约',mid:'14638',name:'Nick',reason:'近 90 天该付款方流水 6 笔中 5 笔认领至 14638 Nick（履约），推荐可信度高'}},
];
const MERCHANTS = {
  '履约': [['18872','Alexandre--身体油--Enna'],['14638','Nick'],['22130','Djileo']],
  '广告': [['12053','Kain/Jeroen'],['14220','星辰出海 广告主账户']],
};
/* 存量未匹配审核单（已创建），按商户分组；金额围绕对应流水设计 */
const VOUCHERS = {
  '18872': [
    {no:'2136052306854195200', mid:'18872', name:'Alexandre--身体油--Enna', line:'履约', platform:'Worldfirst', cur:'USD', amount:215.02, created:'2026-12-22 10:12', prepay:true},
    {no:'2136051797606969344', mid:'18872', name:'Alexandre--身体油--Enna', line:'履约', platform:'Worldfirst', cur:'USD', amount:214.50, created:'2026-12-24 09:40', prepay:false},
    {no:'2136051797606969355', mid:'18872', name:'Alexandre--身体油--Enna', line:'履约', platform:'Worldfirst', cur:'USD', amount:214.80, created:'2026-12-20 15:02', prepay:false},
    {no:'2136051797606969366', mid:'18872', name:'Alexandre--身体油--Enna', line:'履约', platform:'Worldfirst', cur:'USD', amount:210.00, created:'2026-12-10 11:30', prepay:false},
    {no:'2136051797606969377', mid:'18872', name:'Alexandre--身体油--Enna', line:'履约', platform:'Worldfirst', cur:'USD', amount:216.90, created:'2026-12-23 17:21', prepay:false},
    {no:'2136051797606969388', mid:'19001', name:'STEINBERG LLC', line:'履约', platform:'Worldfirst', cur:'USD', amount:214.50, created:'2026-12-24 08:15', prepay:false},
    {no:'2136051797606969391', mid:'18872', name:'Alexandre--身体油--Enna', line:'履约', platform:'Worldfirst', cur:'USD', amount:180.00, created:'2026-12-19 10:05', prepay:false},
    {no:'2136051797606969392', mid:'18872', name:'Alexandre--身体油--Enna', line:'履约', platform:'Worldfirst', cur:'USD', amount:220.00, created:'2026-12-18 16:47', prepay:false},
    {no:'2136051797606969393', mid:'18872', name:'Alexandre--身体油--Enna', line:'履约', platform:'Worldfirst', cur:'USD', amount:250.00, created:'2026-12-16 09:12', prepay:false},
    {no:'2136051797606969394', mid:'18872', name:'Alexandre--身体油--Enna', line:'履约', platform:'Worldfirst', cur:'USD', amount:199.99, created:'2026-12-15 13:38', prepay:false},
    {no:'2136051797606969395', mid:'18872', name:'Alexandre--身体油--Enna', line:'履约', platform:'Worldfirst', cur:'USD', amount:300.00, created:'2026-12-12 11:26', prepay:false},
    {no:'2136051797606969396', mid:'18872', name:'Alexandre--身体油--Enna', line:'履约', platform:'Worldfirst', cur:'USD', amount:150.00, created:'2026-12-08 15:52', prepay:false},
  ],
  '14638': [
    {no:'2136052306854195311', mid:'14638', name:'Nick', line:'履约', platform:'Worldfirst', cur:'USD', amount:3960.00, created:'2026-12-22 16:40', prepay:true},
    {no:'2136052306854195312', mid:'14638', name:'Nick', line:'履约', platform:'Worldfirst', cur:'USD', amount:3957.00, created:'2026-12-24 15:05', prepay:false},
    {no:'2136052306854195313', mid:'14638', name:'Nick', line:'履约', platform:'Worldfirst', cur:'USD', amount:3900.00, created:'2026-12-18 09:22', prepay:false},
  ],
  '22130': [
    {no:'2136052306854195401', mid:'22130', name:'Djileo', line:'履约', platform:'Worldfirst', cur:'USD', amount:1500.00, created:'2026-12-23 08:30', prepay:false},
    {no:'2136052306854195402', mid:'22130', name:'Djileo', line:'履约', platform:'Worldfirst', cur:'USD', amount:1498.20, created:'2026-12-21 14:10', prepay:false},
  ],
  '12053': [
    {no:'2136052306854195301', mid:'12053', name:'Kain/Jeroen', line:'广告', platform:'Worldfirst', cur:'USD', amount:216.00, created:'2026-12-22 12:00', prepay:true},
    {no:'2136052306854195302', mid:'12053', name:'Kain/Jeroen', line:'广告', platform:'Worldfirst', cur:'USD', amount:214.50, created:'2026-12-24 09:10', prepay:false},
  ],
  '14220': [],
};

const state = {
  scenario: 'prepay', flow: null, step: 1, line: '', merchant: '',
  created: true, query: '', selected: null, newAmount: 0, showReason: false, claimed: {},
};

const $ = s => document.querySelector(s);
const fmt = (n, cur) => (cur || (state.flow ? state.flow.cur : 'USD')) + ' ' + Number(n).toLocaleString('en-US', {minimumFractionDigits:2, maximumFractionDigits:2});
const dayGap = d => Math.round((new Date(state.flow.time.slice(0,10)) - new Date(d.split(' ')[0])) / 864e5);
const money = v => v.toLocaleString('en-US', {minimumFractionDigits:2, maximumFractionDigits:2});

function recOf(f) {
  if (!f.rec) return null;
  if (state.scenario === 'norec') return null;
  return f.rec;
}
function baseVouchers() {
  let list = (VOUCHERS[state.merchant] || []).map(v => ({...v}));
  if (state.scenario === 'noprepay') list.forEach(v => v.prepay = false);
  if (state.scenario === 'miss') list = list.filter(v => !isHit(v));
  return list;
}
function isHit(v) {
  const f = state.flow;
  if (!f) return false;
  if (v.mid !== state.merchant || v.line !== state.line) return false;
  if (v.platform !== f.p || v.cur !== f.cur) return false;
  const g = dayGap(v.created);
  if (g < 0 || g > 30) return false;
  const d = Math.abs(f.amt - v.amount);
  return d <= 0.005 || d <= 1 || d <= v.amount * 0.01 + 0.000001;
}
function ranked() {
  const hits = baseVouchers().filter(isHit);
  hits.sort((a,b) => (Math.abs(state.flow.amt-a.amount) - Math.abs(state.flow.amt-b.amount))
    || (dayGap(a.created) - dayGap(b.created))
    || (a.created < b.created ? 1 : -1));
  return [...hits.filter(v => v.prepay), ...hits.filter(v => !v.prepay)];
}

/* ---------- page render ---------- */
function renderFilters() {
  $('#filters').innerHTML = FILTERS.map((f,i) => {
    const ph = f==='交易时间' ? '开始日期 → 结束日期' : f==='认领时间' ? '开始日期 → 结束日期' : f==='认领状态' ? '待认领' : f==='交易币种' ? 'USD' : f==='应收单标记' ? '选择应收单标记' : f==='认领类型' ? '选择认领类型' : f==='认领业务' ? '选择认领业务' : f==='推荐业务线' ? '选择推荐业务线' : f==='交易金额(最小金额)' || f==='交易金额(最大金额)' ? '如 1000' : '输入' + f;
    const sel = ['认领类型','认领业务','认领时间','认领状态','交易币种','推荐业务线','应收单标记'].includes(f);
    return `<label>${f}${sel ? `<select><option>${ph}</option></select>` : `<input placeholder="${ph}"/>`}</label>`;
  }).join('')
  + `<div class="f-actions"><button class="btn primary">搜 索</button><button class="btn">重 置</button><span class="fold">收起 ⌃</span></div>`;
}
function renderChannelTabs() {
  $('#channelTabs').innerHTML = CHANNELS.map(c => `<button class="${c==='Worldfirst'?'on':''}">${c}</button>`).join('');
}
function renderFlows() {
  $('#flowRows').innerHTML = FLOWS.map((f,i) => {
    const claimed = state.claimed[f.id];
    return `<tr>
    <td>${f.p}</td><td>${f.acc}</td><td>${f.ent}</td>
    <td title="${f.id}">${f.id.slice(0,22)}…</td><td>${f.time}</td><td>${f.cur}</td>
    <td class="money">${money(f.amt)}</td>
    <td>${claimed ? '<span class="tag done">已认领</span>' : '<span class="tag unclaim">未认领</span>'}</td>
    <td>${claimed ? (recOf(f)?.line || '-') : '-'}</td><td>-</td><td>-</td>
    <td><span class="tag gray">否</span></td><td>0.00</td>
    <td title="${f.payer}">${f.payer.length>20?f.payer.slice(0,20)+'…':f.payer}</td><td>${f.acctNo}</td><td>-</td><td>-</td>
    <td title="${f.memo}">${f.memo.length>18?f.memo.slice(0,18)+'…':f.memo}</td><td>${f.src}</td>
    <td>${claimed ? '<span class="op">操作日志</span>' : `<span class="op" data-claim="${i}">一键认领</span><span class="op">操作日志</span>`}</td>
  </tr>`;
  }).join('');
}

/* ---------- wizard ---------- */
function flowHead() {
  const f = state.flow;
  return `<div class="blk gray"><h4>收款流水</h4><div class="kv">
    <div><div class="k">交易 ID</div><div class="v">${f.id}</div></div>
    <div><div class="k">交易时间（UTC+8）</div><div class="v">${f.time}</div></div>
    <div><div class="k">支付渠道</div><div class="v">${f.p}</div></div>
    <div><div class="k">流水金额</div><div class="v money">${fmt(f.amt, f.cur)}</div></div>
  </div></div>`;
}
function merchantChip() {
  const name = (MERCHANTS[state.line] || []).find(m => m[0] === state.merchant);
  return `<div style="margin-bottom:12px;color:var(--t2)">当前认领商户：<span class="tag" style="background:#e6f4ff;color:#0958d9;border:1px solid #91caff">${state.line}</span> <b style="margin-left:6px">${state.flow.cur} | ${state.merchant} ${name?name[1]:''}</b></div>`;
}
function renderStep1() {
  const rec = recOf(state.flow);
  const opts = (MERCHANTS[state.line] || []).map(([id,name]) => `<option value="${id}" ${id===state.merchant?'selected':''}>${state.line}　${state.flow.cur}　${id}&nbsp;&nbsp;${name}</option>`).join('');
  const on = rec && state.line === rec.line && state.merchant === rec.mid;
  return flowHead()
  + `<div class="blk"><h4>认领信息</h4>
    <div class="form-row">
      <div class="fitem"><label><em>*</em>业务线</label><div class="radios">
        <label><input type="radio" name="line" value="广告" ${state.line==='广告'?'checked':''}/>广告</label>
        <label><input type="radio" name="line" value="履约" ${state.line==='履约'?'checked':''}/>履约</label>
        <label title="拒付业务线无认领流水需求，本次不在范围"><input type="radio" name="line" value="拒付" disabled/>拒付</label>
      </div></div>
      <div class="fitem wide"><label><em>*</em>商户</label><select id="mSel" ${state.line?'':'disabled'}>
        <option value="">${state.line?'请输入商户名搜索':'请先选择业务线'}</option>${opts}</select></div>
    </div>
    <p class="hint" style="margin-top:12px">先确定入账商户，下一步再关联已有审核单或填写新单信息。</p></div>`
  + (rec ? `<div class="blk"><div class="rec-head"><b>系统推荐认领商户</b>
      <div class="rec-switch">使用推荐<button type="button" class="switch ${on?'on':''}" id="recSwitch" aria-label="使用推荐"></button></div></div>
      <div class="rec-body">${rec.name}（${rec.mid}）<a id="recReason">查看原因</a></div>
      ${state.showReason ? `<div class="rec-reason">${rec.reason}</div>` : ''}
      <p class="hint">系统推荐仅供参考，可修改业务线和商户。</p></div>` : '');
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
    <td>${v.mid} ${v.name}</td><td>${v.line}</td><td>${v.platform}</td>
    <td>${fmt(v.amount, v.cur)}</td><td>${v.created}</td>
    <td>${v.prepay?'<span class="tag" style="background:#fff7e6;color:#d46b08;border:1px solid #ffd591">是</span>':'否'}</td>
    <td><span class="tag wait">待匹配</span></td></tr>`).join('');
  const prepayTip = hits.some(v => v.prepay)
    ? `<div class="note-orange">⚠ 该商户存在预充的转账审核单，请留意回收预充金额</div>` : '';
  return flowHead() + merchantChip()
    + `<div class="note-yellow">该商户有 ${all.filter(v => v.cur === state.flow.cur).length} 张转账币种与流水一致的待匹配审核单，建议优先关联，避免重复创建。</div>`
    + `<div class="form-row" style="margin-bottom:10px"><div class="fitem"><label><em>*</em>是否已创建转账审核单</label>
       <div class="radios">
         <label><input type="radio" name="created" value="1" ${state.created?'checked':''}/>已创建</label>
         <label><input type="radio" name="created" value="0" ${!state.created?'checked':''}/>未创建</label>
       </div></div></div>`
    + (state.created ? prepayTip
        + `<div class="search-row"><input id="vQuery" placeholder="输入转账审核单号查询" value="${state.query}"/><button class="btn primary" id="btnQuery">查 询</button></div>
           <div class="vscroll"><table class="grid vtable"><thead><tr><th></th><th>转账审核单号</th><th>商户</th><th>子业务</th><th>渠道</th><th>转账金额</th><th>创建时间</th><th>是否使用预充</th><th>状态</th></tr></thead>
           <tbody>${rows || '<tr><td colspan="9" class="empty">该商户暂无可关联的未匹配审核单</td></tr>'}</tbody></table></div>
           <p class="foot-note">仅待匹配且转账币种与流水一致的审核单可关联，默认展示前 50 条。黄色底为推荐命中单（浅橙为当前选中），置顶排序：预充优先 → 金额差额小 → 自然日近 → 创建时间近。</p>`
      : `<div class="note-yellow">未创建：填写新单信息，新建单不参与推荐。</div>
         <div class="form-row">
           <div class="fitem"><label>转账平台</label><input value="${state.flow.p}" disabled/></div>
           <div class="fitem"><label>转账币种</label><input value="${state.flow.cur}" disabled/></div>
           <div class="fitem"><label><em>*</em>转账金额</label><input type="number" id="newAmt" value="${state.newAmount}" step="0.01"/></div>
           <div class="fitem"><label>转账凭证</label><input placeholder="上传凭证（图片/PDF）" disabled/></div>
         </div>`);
}
function renderStep3() {
  const f = state.flow;
  let transfer = state.newAmount;
  if (state.created) { const v = baseVouchers().find(x => x.no === state.selected); transfer = v ? v.amount : f.amt; }
  const diff = +(transfer - f.amt).toFixed(2);
  const threshold = Math.max(1, transfer * 0.01);
  const over = Math.abs(diff) > threshold + 0.000001;
  const v = state.created ? baseVouchers().find(x => x.no === state.selected) : null;
  return flowHead() + merchantChip()
    + `<div class="blk gray"><h4>手续费补足</h4><div class="kv">
        <div><div class="k">流水金额</div><div class="v money">${fmt(f.amt, f.cur)}</div></div>
        <div><div class="k">转账金额</div><div class="v money">${fmt(transfer, f.cur)}</div></div>
        <div><div class="k">手续费差额</div><div class="v" style="color:${over?'var(--err)':'var(--ok)'}">${fmt(Math.abs(diff), f.cur)}</div></div>
        <div><div class="k">本次手续费补足</div><div class="v">${diff > 0 && !over ? fmt(diff, f.cur) : '-'}</div></div>
      </div>${over ? `<div class="note-red">✕ 手续费差额已超出阈值（${fmt(threshold, f.cur)}），请修改转账审核单对应金额。</div>` : ''}
      ${v && v.prepay ? '<div class="note-orange">⚠ 该单为预充转账审核单，请留意回收预充金额</div>' : ''}</div>
      <div class="blk gray"><h4>入账换算</h4><div class="kv">
        <div><div class="k">换算基数</div><div class="v money">${fmt(f.amt, f.cur)}</div></div>
        <div><div class="k">入账换算金额</div><div class="v money">${fmt(f.amt, f.cur)}</div></div>
      </div><div class="note-blue" style="margin:10px 0 0">ℹ 流水与商户币种相同，按原币种入账，无需汇率换算。</div></div>
      <div class="blk gray"><h4>最终入账</h4><div class="kv"><div><div class="k">最终入账金额</div>
        <div class="v ${over?'hint':''}">${over ? '暂不能入账' : fmt(f.amt, f.cur)}</div></div></div></div>`;
}
function renderWizard() {
  document.querySelectorAll('.st').forEach(el => {
    const n = +el.dataset.step;
    el.classList.toggle('on', n === state.step);
    el.classList.toggle('done', n < state.step);
    el.querySelector('i').textContent = n < state.step ? '✓' : n;
  });
  const body = state.step === 1 ? renderStep1() : state.step === 2 ? renderStep2() : renderStep3();
  $('#stepBody').innerHTML = `<div class="pane${state.step === 2 ? ' fix' : ''}">${body}</div>`;
  $('#btnPrev').style.display = state.step === 1 ? 'none' : '';
  $('#btnCancel').style.display = state.step === 1 ? '' : 'none';
  $('#btnNext').hidden = state.step === 3;
  $('#btnConfirm').hidden = state.step !== 3;
  if (state.step === 1) $('#btnNext').disabled = !(state.line && state.merchant);
  if (state.step === 2) {
    $('#btnNext').disabled = state.created ? !state.selected : !(state.newAmount > 0);
    $('#btnNext').title = state.created && !state.selected ? '请先选择转账审核单' : '';
  }
  if (state.step === 3) {
    const f = state.flow;
    const transfer = state.created ? (baseVouchers().find(x => x.no === state.selected)?.amount ?? f.amt) : state.newAmount;
    $('#btnConfirm').disabled = Math.abs(transfer - f.amt) > Math.max(1, transfer * 0.01) + 0.000001;
  }
}
function openWizard(i) {
  const f = FLOWS[i];
  state.flow = f; state.step = 1; state.selected = null; state.query = ''; state.showReason = false;
  state.created = state.scenario !== 'new';
  state.newAmount = f.amt;
  const rec = recOf(f);
  if (rec) { state.line = rec.line; state.merchant = rec.mid; }   /* 命中推荐：默认打开使用推荐并预填 */
  else { state.line = ''; state.merchant = ''; }
  $('#mask').hidden = false; renderWizard();
}
function autoSelectTop() {
  const hits = ranked();
  state.selected = hits.length ? hits[0].no : null;
}

/* ---------- events ---------- */
$('#flowRows').addEventListener('click', e => {
  const el = e.target.closest('[data-claim]');
  if (el) openWizard(+el.dataset.claim);
});
$('#btnClose').onclick = $('#btnCancel').onclick = () => $('#mask').hidden = true;
$('#btnPrev').onclick = () => { state.step = Math.max(1, state.step - 1); renderWizard(); };
$('#btnNext').onclick = () => {
  if (state.step === 1) { if (!(state.line && state.merchant)) return; state.step = 2; if (state.created) autoSelectTop(); }
  else if (state.step === 2) { if (state.created && !state.selected) return; state.step = 3; }
  renderWizard();
};
$('#btnConfirm').onclick = () => {
  toast('已提交认领，走现有充值流程');
  $('#mask').hidden = true;
  state.claimed[state.flow.id] = true; renderFlows();
};
$('#stepBody').addEventListener('click', e => {
  if (e.target.id === 'recSwitch') {
    const rec = recOf(state.flow); if (!rec) return;
    const on = state.line === rec.line && state.merchant === rec.mid;
    if (on) { state.line = ''; state.merchant = ''; } else { state.line = rec.line; state.merchant = rec.mid; }
    renderWizard();
  } else if (e.target.id === 'recReason') { state.showReason = !state.showReason; renderWizard(); }
  else if (e.target.id === 'btnQuery') { state.query = $('#vQuery').value.trim(); renderWizard(); }
});
$('#stepBody').addEventListener('change', e => {
  if (e.target.name === 'line') { state.line = e.target.value; state.merchant = ''; state.selected = null; renderWizard(); }
  else if (e.target.id === 'mSel') { state.merchant = e.target.value; state.selected = null; renderWizard(); }
  else if (e.target.name === 'created') { state.created = e.target.value === '1'; state.selected = null; if (state.created) autoSelectTop(); renderWizard(); }
  else if (e.target.name === 'vsel') { state.selected = e.target.value; renderWizard(); }
  else if (e.target.id === 'newAmt') { state.newAmount = +e.target.value; renderWizard(); }
});
$('#stepBody').addEventListener('input', e => { if (e.target.id === 'vQuery' && !e.target.value) { state.query = ''; renderWizard(); } });
$('#scenarioSeg').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  document.querySelectorAll('#scenarioSeg button').forEach(x => x.classList.toggle('on', x === b));
  state.scenario = b.dataset.scenario;
  $('#mask').hidden = true;
  toast('场景已切换：点击列表「一键认领」查看效果', true);
});
function toast(msg, warn) {
  const el = document.createElement('div');
  el.className = 'toast' + (warn ? ' warn' : '');
  el.textContent = msg;
  $('#toasts').appendChild(el);
  setTimeout(() => el.remove(), warn ? 2000 : 2400);
}
renderFilters(); renderChannelTabs(); renderFlows();
