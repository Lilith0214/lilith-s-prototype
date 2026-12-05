(function() {
  'use strict';
  const R = window.Recon;
  const storageKey='advance-reconciliation-v2-demo';
  let state;
  try { state=JSON.parse(localStorage.getItem(storageKey)||'null'); } catch(_) {}
  if(!state||state.schema!==22) state=R.seed();
  if(!state.lastUpload) state.lastUpload={added:8,failed:2};
  let view = {page:'balances', customer:'DEMO-1001', currency:'EUR', status:'', from:'2026-10-01', to:'2026-10-31', q:'', period:'', flow:'', detail:'', account:'', syncFail:false, channel:'', balanceTab:'periods', balanceBook:'weekly', stmtTab:'multi', flowCustomer:'', flowPeriod:'', flowPlatform:'', flowMatched:'', flowBill:'', flowTimezone:'UTC+8 北京/上海'};
  let modal = null;
  const root = document.getElementById('app'), overlay = document.getElementById('overlay');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money = (n, cur) => `${Number(n / 100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})} ${cur || ''}`.trim();
  const date = iso => iso ? iso.slice(0,10) : '—';
  const customer = () => R.customer(state,view.customer);
  const periods = () => state.periods.filter(p => (!view.period || p.id===view.period) && p.customer===view.customer && p.currency===view.currency && (!view.status || p.status===view.status) && (!view.from || p.end>=view.from) && (!view.to || p.start<=view.to));
  const allFlows = () => state.flows.filter(f => f.customer===view.customer && f.currency===view.currency && (!view.q || [f.id,f.bill,f.eventId,f.channel,f.account].join(' ').toLowerCase().includes(view.q.toLowerCase())) && (!view.period || f.period===view.period) && (!view.channel || f.channel===view.channel) && (!view.from || f.date>=view.from) && (!view.to || f.date<=view.to));
  const paypalFlows = () => allFlows().filter(f => f.channel==='PayPal');
  const badge = (s) => `<span class="badge ${({'已匹配':'ok','已确认':'ok','已同步 Fund':'ok','已完成':'ok','reviewed':'ok','synced':'ok','已通过':'ok','执行成功':'ok','多重匹配':'warn','待确认':'warn','待执行':'warn','审批中':'warn','已驳回':'bad','执行失败':'bad','未匹配':'bad','failed':'bad','draft':'plain'}[s]||'plain')}">${esc(s)}</span>`;
  const icon = n => `<span class="icon">${n}</span>`;
  function toast(msg){const t=document.getElementById('toast');t.textContent=msg;t.className='show';clearTimeout(toast.t);toast.t=setTimeout(()=>t.className='',3000);}
  function nav(page){view.page=page;view.detail='';view.period='';view.flow='';view.q='';view.channel='';view.balanceCustomer='';view.balanceView='';view.balanceSyncFor='';location.hash=page;render();}
  function shell(){
    const active=view.page, title={balances:'余额表',paypal:'垫资 PayPal 明细',flows:'平台收款明细',matching:'订单匹配',statements:'对账管理',orders:'店铺订单明细',fund:'Fund 联动',customers:'客户管理'}[active]||'余额表';
    root.innerHTML=`<aside class="sidebar"><div class="brand"><span class="mark">垫</span><b>垫资对账</b></div>
      <div class="nav-title">数据管理</div><button class="nav ${active==='customers'?'active':''}" data-nav="customers">${icon('客')}客户管理</button><button class="nav ${active==='orders'?'active':''}" data-nav="orders">${icon('店')}店铺订单明细</button><button class="nav ${active==='flows'?'active':''}" data-nav="flows">${icon('收')}平台收款明细</button>
      <div class="nav-title">对账管理</div><button class="nav ${active==='statements'?'active':''}" data-nav="statements">${icon('单')}对账管理</button><button class="nav ${active==='matching'?'active':''}" data-nav="matching">${icon('链')}订单匹配</button><button class="nav ${active==='balances'?'active':''}" data-nav="balances">${icon('余')}余额表</button>
      <div class="sidebar-foot">原型演示 · 全部为模拟数据<br><button class="link" id="reset-demo">重置演示</button></div></aside>
      <main class="main"><header class="topbar"><div class="menu-glyph">☰</div><div class="crumb"><b>${esc(title)}</b></div><div class="topright"><span>经典</span><span class="theme-on">亮色</span><span>${new Date().toLocaleString('zh-CN',{hour12:false})}</span></div></header><section class="content" id="content"></section></main>`;
    root.querySelectorAll('[data-nav]').forEach(b=>b.onclick=()=>nav(b.dataset.nav));
  }
  function customerSelect(){return `<select id="customer">${state.customers.map(c=>`<option value="${c.id}" ${view.customer===c.id?'selected':''}>${esc(c.name)}（${c.id}）</option>`).join('')}</select>`;}
  function filters(){return `<div class="filters"><div><label>客户</label>${customerSelect()}</div><div><label>币种</label><select id="currency"><option>${view.currency}</option></select></div><div><label>对账周期</label><select id="period"><option value="">全部周期</option>${state.periods.filter(p=>p.customer===view.customer).map(p=>`<option value="${p.id}" ${view.period===p.id?'selected':''}>${p.start} ~ ${p.end}</option>`).join('')}</select></div><div><label>周期状态</label><select id="status"><option value="">全部状态</option>${[['draft','对账中'],['reviewed','待客户确认'],['confirmed','已确认'],['synced','已同步 Fund'],['failed','同步失败']].map(([v,t])=>`<option value="${v}" ${view.status===v?'selected':''}>${t}</option>`).join('')}</select></div><div><label>日期范围</label><div class="range"><input id="from" type="date" value="${view.from}"><span>至</span><input id="to" type="date" value="${view.to}"></div></div><div class="filter-actions"><button class="btn primary" id="search">查询</button><button class="btn" id="reset">重置</button></div></div>`;}
  function bindFilters(){
    document.getElementById('customer').onchange=e=>{view.customer=e.target.value||'DEMO-1001';view.currency=R.customer(state,view.customer).currency;view.period='';render();};
    ['currency','period','status','from','to'].forEach(id=>document.getElementById(id).onchange=e=>view[id]=e.target.value);
    document.getElementById('search').onclick=render;document.getElementById('reset').onclick=()=>{view.status='';view.period='';view.from='2026-10-01';view.to='2026-10-31';render();};
  }
  function statCards(){const s=R.summary(state,view.customer), c=customer();return `<div class="cards"><div class="stat"><span>客户当前结算余额</span><strong>${s.expected===null?'待设置期初':money(s.expected,c.currency)}</strong><small>期初 + 已确认结算 + Fund 已执行变动</small></div><div class="stat"><span>Fund 账户余额合计</span><strong>${s.mirrored===null?'待回传':money(s.mirrored,c.currency)}</strong><small>${s.fund===null?'存在未设置期初余额':'已收到的 Fund 余额快照'}</small></div><div class="stat"><span>待同步 Fund</span><strong class="${s.pending?'amber':''}">${money(s.pending,c.currency)}</strong><small>${s.pending?'有已确认或失败记录':'无待处理记录'}</small></div><div class="stat"><span>余额差异</span><strong class="${s.expected!==s.mirrored?'red':''}">${s.expected===null||s.mirrored===null?'待回传':money(s.expected-s.mirrored,c.currency)}</strong><small>${s.expected===s.mirrored&&s.expected!==null?'与 Fund 回传余额一致':'含待入账金额或未回传变动'}</small></div></div>`;}
  function fundMerchantId(id){return ({'DEMO-1001':'9001001','DEMO-1002':'9001002','DEMO-1003':'9001003','DEMO-1004':'9001004'})[id]||'';}
  function balancePeriodLabel(p){return p.start+' ~ '+p.end;}
  function balancePeriodOptions(){
    const map=new Map();
    state.periods.forEach(p=>{const key=p.start+'~'+p.end;if(!map.has(key))map.set(key,{start:p.start,end:p.end,label:balancePeriodLabel(p)});});
    return [...map.values()].sort((a,b)=>a.end<b.end?1:a.end>b.end?-1:0);
  }
  function balancePeriodSuggest(q){
    const text=String(q||'').trim().toLowerCase().replace(/\s/g,'');
    return balancePeriodOptions().filter(p=>!text||p.label.toLowerCase().replace(/\s/g,'').includes(text)||p.start.includes(text)||p.end.includes(text)).slice(0,8);
  }
  function selectedBalancePeriod(){
    const q=String(view.balancePeriod||'').trim();
    const all=balancePeriodOptions();
    if(!q) return all[0]||null;
    if(q==='__none__') return null;
    return all.find(p=>p.label===q||p.start===q||p.end===q)||balancePeriodSuggest(q)[0]||null;
  }
  function balanceAsOf(){const p=selectedBalancePeriod();return p?p.end:'';}
  function balanceAccountName(id){
    return ({'A-PP':'PayPal-HQY 10','A-OP':'Oceanpayment-HUACHAO','B-AW':'Airwallex-try.swellfree.co/p1','B-SP':'ShopifyPayments-volmer-h','C-PP':'PayPal-HQY 14'})[id] || id;
  }
  function signedMoney(n, cur){
    if(n == null) return '—';
    return (n>0?'+':'') + money(n, cur);
  }
  function balanceLedger(a){
    const lines=[];
    if(a.opening!==null) lines.push({time:(a.openingAt||'')+' 23:59', source:'Fund', type:'期初余额', delta:a.opening, count:true, note:'Fund 维护的期初余额', ref:'OPENING'});
    state.events.filter(e=>e.account===a.id && e.kind==='advance-settlement').forEach(e=>{
      lines.push({time:e.time.slice(0,16).replace('T',' '), source:'Fund', type:'垫资客户结算', delta:e.delta, count:true, note:`单平台对账单 ${e.reference} 确认后同步到 Fund`, ref:e.reference});
    });
    state.events.filter(e=>e.account===a.id && e.kind==='settlement').forEach(e=>{
      const p=state.periods.find(x=>x.id===e.reference);
      lines.push({time:(p?p.end+' 18:00':e.time.slice(0,16).replace('T',' ')), source:'垫资对账', type:'对账单结算', delta:e.delta, count:true, note:p?`对账管理已确认 ${p.start} ~ ${p.end}，Fund 执行成功后计入该资金账户`:'对账单结算已入账', ref:e.reference});
    });
    state.periods.filter(p=>p.customer===a.customer && p.currency===a.currency && ['confirmed','failed'].includes(p.status)).forEach(p=>{
      const row=R.calc(state,p.id).byAccount[a.id];
      if(!row||!row.total) return;
      lines.push({time:p.end+' 18:00', source:'垫资对账', type:'对账单结算', delta:row.total, count:false, note:`对账管理已确认 ${p.start} ~ ${p.end}，Fund 尚未执行成功，当前余额不变`, ref:p.id});
    });
    state.events.filter(e=>e.account===a.id && e.kind!=='settlement' && e.kind!=='advance-settlement').forEach(e=>{
      const op=state.operations.find(o=>o.id===e.reference);
      const other=state.events.find(x=>x.reference===e.reference && x.account!==a.id);
      const where=other?`${e.delta<0?'调往':'来自'} ${balanceAccountName(other.account)}`:'';
      lines.push({time:e.time.slice(0,16).replace('T',' '), source:'Fund', type:e.kind==='transfer'?(e.delta<0?'调拨转出':'调拨转入'):'手动调额', delta:e.delta, count:true, note:[where, op?.reason||''].filter(Boolean).join(' · '), ref:e.reference});
    });
    state.operations.filter(o=>o.source===a.id && o.execution!=='执行成功').forEach(o=>{
      lines.push({time:o.time.slice(0,16).replace('T',' '), source:'Fund', type:o.type==='transfer'?'调拨转出':'手动调额', delta:o.type==='transfer'?-o.amount:o.amount, count:false, note:`${o.reason} · ${o.approval} / ${o.execution}，不计入当前余额`, ref:o.id});
    });
    const rank={期初余额:0,对账单结算:1,垫资客户结算:1,调拨转出:2,调拨转入:3,手动调额:4};
    lines.sort((x,y)=>x.time.localeCompare(y.time)||(rank[x.type]||9)-(rank[y.type]||9));
    let bal=0;
    lines.forEach(l=>{if(l.count){l.after=bal+l.delta;bal=l.after;}else l.after=null;});
    return {lines, balance:a.opening===null?null:bal};
  }
  function sumLines(lines, pred){return lines.filter(pred).reduce((n,l)=>n+l.delta,0);}
  function balanceCustomers(){
    const q=(view.balanceQuery||'').trim().toLowerCase();
    return state.customers.filter(c=>(!view.balanceType || c.book===view.balanceType) && (!q || [c.id,c.name,fundMerchantId(c.id)].join(' ').toLowerCase().includes(q)));
  }
  function balanceLineVisible(line){
    const day=String(line.time||'').slice(0,10);
    if(view.balanceFrom && day<view.balanceFrom) return false;
    if(view.balanceTo && day>view.balanceTo) return false;
    if(view.balanceSource && line.source!==view.balanceSource) return false;
    return true;
  }
  function readBalanceFilters(){
    const q=document.getElementById('balance-q'), from=document.getElementById('balance-from'), to=document.getElementById('balance-to'), source=document.getElementById('balance-source'), channel=document.getElementById('balance-channel');
    if(q) view.balanceQuery=q.value.trim();
    if(from) view.balanceFrom=from.value;
    if(to) view.balanceTo=to.value;
    if(source) view.balanceSource=source.value;
    if(channel) view.balanceChannel=channel.value;
  }
  function balanceSuggest(q){
    const text=(q||'').trim().toLowerCase();
    return state.customers.filter(c=>!text || [c.id,c.name,fundMerchantId(c.id)].join(' ').toLowerCase().includes(text)).slice(0,8);
  }
  function dayOf(value){return String(value||'').slice(0,10);}
  function periodOverlaps(p){
    if(view.balanceFrom && p.end<view.balanceFrom) return false;
    if(view.balanceTo && p.start>view.balanceTo) return false;
    return true;
  }
  function merchantSheet(c, currency){
    const cur=currency||c.currency;
    const accounts=state.accounts.filter(a=>a.customer===c.id && a.currency===cur);
    const ready=accounts.length>0 && accounts.every(a=>a.opening!==null);
    const periods=state.periods.filter(p=>p.customer===c.id && p.currency===cur).sort((a,b)=>a.start<b.start?-1:a.start>b.start?1:0);
    const fundEvents=state.events.filter(e=>e.customer===c.id && e.currency===cur && e.kind!=='settlement');
    const pendingOps=state.operations.filter(o=>{const a=state.accounts.find(x=>x.id===o.source);return a && a.customer===c.id && a.currency===cur && o.execution!=='执行成功';});
    const used=new Set();
    let running=ready?accounts.reduce((n,a)=>n+a.opening,0):null;
    const rows=[];
    const moveOf=(list)=>{
      const transfer=list.filter(e=>e.kind==='transfer').reduce((n,e)=>n+e.delta,0);
      const adjust=list.filter(e=>e.kind==='adjust').reduce((n,e)=>n+e.delta,0);
      const other=list.filter(e=>e.kind!=='transfer'&&e.kind!=='adjust').reduce((n,e)=>n+e.delta,0);
      return {transfer,adjust,other,hasTransfer:list.some(e=>e.kind==='transfer'),hasAdjust:list.some(e=>e.kind==='adjust'),hasOther:list.some(e=>e.kind!=='transfer'&&e.kind!=='adjust')};
    };
    periods.forEach(p=>{
      const posted=state.events.some(e=>e.kind==='settlement'&&e.reference===p.id);
      const settlement=posted?state.events.filter(e=>e.kind==='settlement'&&e.reference===p.id).reduce((n,e)=>n+e.delta,0):R.calc(state,p.id).total;
      const mine=fundEvents.filter(e=>{const day=dayOf(e.time);return day>=p.start&&day<=p.end;});
      mine.forEach(e=>used.add(e.id));
      const move=moveOf(mine);
      const pending=pendingOps.filter(o=>{const day=dayOf(o.time);return day>=p.start&&day<=p.end&&o.type!=='transfer';}).reduce((n,o)=>n+o.amount,0);
      const startBal=running;
      if(ready) running=running+(posted?settlement:0)+move.transfer+move.adjust+move.other;
      if(periodOverlaps(p)) rows.push({p,startBal,settlement,posted,open:R.editable(p),...move,pending,endBal:running,outside:false,live:false,current:false});
    });
    const today=localToday();
    const containing=rows.find(r=>r.p&&r.p.start<=today&&today<=r.p.end);
    if(containing) containing.current=true;
    const latestEnd=periods.length?periods[periods.length-1].end:'';
    if(!containing&&latestEnd&&today>latestEnd){
      const start=R.addDays(latestEnd,1);
      const end=R.addDays(start,(c.days||7)-1);
      const mine=fundEvents.filter(e=>!used.has(e.id)&&dayOf(e.time)>=start&&dayOf(e.time)<=end);
      mine.forEach(e=>used.add(e.id));
      const move=moveOf(mine);
      const pending=pendingOps.filter(o=>{const day=dayOf(o.time);return day>=start&&day<=end&&o.type!=='transfer';}).reduce((n,o)=>n+o.amount,0);
      const startBal=running;
      if(ready) running=running+move.transfer+move.adjust+move.other;
      rows.push({p:{id:'current-'+c.id,start,end},startBal,settlement:0,posted:false,open:true,...move,pending,endBal:running,outside:false,live:false,current:true,virtual:true});
    }
    const outside=fundEvents.filter(e=>!used.has(e.id));
    const outsidePending=pendingOps.filter(o=>!periods.some(p=>dayOf(o.time)>=p.start&&dayOf(o.time)<=p.end)&&o.type!=='transfer');
    const outsideDay=outside.map(e=>dayOf(e.time)).concat(outsidePending.map(o=>dayOf(o.time))).sort()[0]||'';
    const outsideVisible=!view.balanceFrom&&!view.balanceTo || (outsideDay && (!view.balanceFrom||outsideDay>=view.balanceFrom) && (!view.balanceTo||outsideDay<=view.balanceTo));
    if((outside.length||outsidePending.length)&&outsideVisible){
      const move=moveOf(outside);
      const pending=outsidePending.reduce((n,o)=>n+o.amount,0);
      const startBal=running;
      if(ready) running=running+move.transfer+move.adjust+move.other;
      rows.push({p:null,startBal,settlement:0,posted:true,...move,pending,endBal:running,outside:true,live:false});
    }
    const balance=ready?accounts.reduce((n,a)=>n+R.fundBalance(state,a.id),0):null;
    return {ready,balance,rows};
  }
  function rateLabel(bps){
    const n=bps/100;
    return `${Number.isInteger(n)?n.toFixed(0):n.toFixed(1)}%`;
  }
  function statementDetail(period){
    if(!period||!state.periods.some(p=>p.id===period.id)) return null;
    const x=R.calc(state,period.id);
    const matched=state.flows.filter(f=>f.period===period.id&&R.flowStatus(state,f)==='已匹配');
    const saved=state.periods.find(p=>p.id===period.id);
    const lines=saved.statementFees||[];
    return {revenue:x.gross,refund:x.refund,refundRows:matched.filter(f=>f.type==='refund').length,dispute:x.dispute,disputeRows:matched.filter(f=>f.type==='dispute'||f.type==='recovery').length,fee:x.fee,service:x.service,platform:x.platform||0,platformRows:lines.filter(f=>f.type==='platform').length,other:x.other||0,otherRows:lines.filter(f=>f.type==='other').length,reserve:x.reserve,serviceRate:saved.service,reserveRate:saved.reserve};
  }
  function detailCell(amount,cur,note){
    if(amount==null) return '<td class="money">—</td>';
    const sub=note?`<span class="sub">${esc(note)}</span>`:'';
    return `<td class="money"><div class="balance-move${amount===0?' zero':''}">${signedMoney(amount,cur)}${sub}</div></td>`;
  }
  function fundMoveCell(row,cur,exclude){
    const net=(row.transfer||0)+(row.adjust||0)+(row.other||0)-(exclude||0);
    const bits=[];
    if(!exclude){
      if(row.hasTransfer) bits.push('调拨 '+signedMoney(row.transfer,cur));
      if(row.hasAdjust) bits.push('调额 '+signedMoney(row.adjust,cur));
      if(row.hasOther) bits.push('其他 '+signedMoney(row.other,cur));
    }
    const pendingHtml=row.pending?`<span class="sub">待审批 ${signedMoney(row.pending,cur)} · 未入账</span>`:'';
    return `<div class="balance-move">${signedMoney(net,cur)}${bits.length?`<span class="sub">${bits.join(' · ')}</span>`:''}${pendingHtml}</div>`;
  }
  function periodRechargeSample(row){
    const id=row.outside?'outside':(row.p&&row.p.id)||'';
    const samples={P11:[18000,24000],P12:[9000,6000],P13:[15000,11000],P21:[22000,8000],P22:[7000,13000],P23:[16000,5000],H11:[12000,9000],H12:[8000,14000],H13:[10000,7000],H14:[6000,11000],H15:[14000,4000],H21:[11000,15000],H22:[5000,9000],H23:[17000,6000],H24:[8000,12000],H25:[9000,3000],SD1:[20000,15000],SD2:[12000,18000],NA4:[7000,9000],outside:[3000,2000]};
    const hit=samples[id]||[4500,2800];
    return {ad:hit[0],fulfill:hit[1]};
  }
  function executedFundDelta(c, asOf){
    const cur=c.book==='single'?'USD':c.currency;
    return state.events.filter(e=>e.customer===c.id && e.currency===cur && (e.kind==='transfer'||e.kind==='adjust') && dayOf(e.time)<=asOf).reduce((n,e)=>n+e.delta,0);
  }
  function accountDayMove(accountId, date){
    const list=state.events.filter(e=>e.account===accountId && dayOf(e.time)===date && e.kind!=='settlement' && e.kind!=='excel-sync');
    const transfer=list.filter(e=>e.kind==='transfer').reduce((n,e)=>n+e.delta,0);
    const adjust=list.filter(e=>e.kind==='adjust').reduce((n,e)=>n+e.delta,0);
    const other=list.filter(e=>e.kind!=='transfer'&&e.kind!=='adjust').reduce((n,e)=>n+e.delta,0);
    const pending=state.operations.filter(o=>o.source===accountId && o.execution!=='执行成功' && o.type==='adjust' && dayOf(o.time)===date).reduce((n,o)=>n+o.amount,0);
    return {transfer,adjust,other,hasTransfer:list.some(e=>e.kind==='transfer'),hasAdjust:list.some(e=>e.kind==='adjust'),hasOther:list.some(e=>e.kind!=='transfer'&&e.kind!=='adjust'),pending};
  }
  function walletView(c){
    const sheet=merchantSheet(c);
    const latest=sheet.rows.filter(r=>r.p).at(-1)||null;
    const live=sheet.rows.find(r=>r.live);
    const realtime=live?(live.transfer||0)+(live.adjust||0)+(live.other||0):0;
    return {sheet,latest,realtime,available:sheet.balance,closing:latest?latest.endBal:null};
  }
  function touchBalanceSync(){
    if(view.balanceSyncFor==='balances') return;
    view.balanceSyncAt=new Date().toISOString();
    view.balanceSyncFor='balances';
  }
  function syncClock(iso){
    const d=new Date(iso), p=n=>String(n).padStart(2,'0');
    return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
  }
  function balanceSnapshot(c, asOf, currency){
    const cur=currency||c.currency;
    const accounts=state.accounts.filter(a=>a.customer===c.id && a.currency===cur);
    const ready=accounts.length>0 && accounts.every(a=>a.opening!==null && (!a.openingAt || a.openingAt<=asOf));
    const opening=ready?accounts.reduce((n,a)=>n+a.opening,0):null;
    const posted=state.events.filter(e=>e.kind==='settlement' && e.customer===c.id && e.currency===cur && state.periods.some(p=>p.id===e.reference && p.end<=asOf)).reduce((n,e)=>n+e.delta,0);
    const fund=state.events.filter(e=>e.customer===c.id && e.currency===cur && e.kind!=='settlement' && dayOf(e.time)<=asOf).reduce((n,e)=>n+e.delta,0);
    const settlement=ready?opening+posted:null;
    const notes=[];
    if(!ready) notes.push('待设置期初');
    if(state.periods.some(p=>p.customer===c.id && p.currency===cur && !R.editable(p) && p.status!=='synced' && p.end<=asOf)) notes.push('有已确认未入账的结算，未计入结算余额');
    if(state.operations.some(o=>{const a=state.accounts.find(x=>x.id===o.source);return a&&a.customer===c.id&&a.currency===cur&&o.execution!=='执行成功'&&dayOf(o.time)<=asOf;})) notes.push('有待审批或未执行的 Fund 资金变动，未计入');
    return {settlement,fund,current:settlement==null?null:settlement+fund,note:notes.join('；')};
  }
  function openBalance(id, layer){
    const picked=R.customer(state,id);
    view.balanceCustomer=picked.id;view.customer=picked.id;view.currency=picked.currency;view.detailCurrency=picked.currency;view.detailPeriod='';view.balanceView=layer;render();
  }
  function balanceCutoff(){return view.balanceDate||localToday();}
  function bookTabs(){return `<div class="stmt-tabs" role="tablist"><button class="flow-tab ${view.balanceBook==='excel'?'':'active'}" id="book-weekly">周对账单</button><button class="flow-tab ${view.balanceBook==='excel'?'active':''}" id="book-excel">无手续费</button></div>`;}
  function bindBookTabs(){const w=document.getElementById('book-weekly'),e=document.getElementById('book-excel');if(!w||!e)return;w.onclick=()=>{view.balanceBook='weekly';render();};e.onclick=()=>{view.balanceBook='excel';render();};}
  function appendExcelBalances(asOf){
    const rows=(state.paypalDaily||[]).filter(r=>!view.balanceQuery||[r.customer,R.customer(state,r.customer).name].join(' ').toLowerCase().includes(view.balanceQuery.toLowerCase())).slice().sort((a,b)=>a.date<b.date?1:-1);
    const excelCustomers=state.customers.filter(c=>c.book==='excel');
    const fundRows=excelCustomers.map(c=>{
      const acct=state.accounts.find(a=>a.customer===c.id&&a.channel==='PayPal');
      const wallet=state.accounts.find(a=>a.customer===c.id&&a.channel==='垫资钱包');
      const synced=acct&&state.events.some(e=>e.kind==='excel-sync'&&e.customer===c.id);
      return `<tr><td>${esc(c.name)}</td><td>${acct?esc(acct.id):'—'}</td><td class="money">${acct&&acct.opening!==null?money(R.fundBalance(state,acct.id),c.currency):'未同步'}</td><td>${wallet?esc(wallet.id):'—'}</td><td class="money">${wallet&&wallet.opening!==null?money(R.fundBalance(state,wallet.id),c.currency):'—'}</td><td>${synced?'已同步':'未同步'}</td></tr>`;
    }).join('');
    const ops=state.operations.filter(o=>state.accounts.some(a=>a.id===o.source&&excelCustomers.some(c=>c.id===a.customer)));
    document.getElementById('content').insertAdjacentHTML('beforeend',`<section class="excel-balance"><div class="page-head"><div><h2>无手续费</h2><p>不做明细对账，没有对账周期。客户余额 = 当天提现 + PayPal 日终。日余额同步到 Fund 之后，Fund 已执行的资金调拨和手工调额会计入余额表。发起调拨和手工调额只在 Fund。</p></div><div class="head-actions"><button class="btn primary" id="excel-sync">同步到 Fund</button></div></div><div class="panel table-panel"><div class="table-wrap"><table class="balance-sheet"><thead><tr><th>日期</th><th>客户</th><th>币种</th><th>日终余额</th><th>当天提现</th><th>客户余额</th></tr></thead><tbody>${rows.map(r=>{const c=R.customer(state,r.customer);return `<tr><td>${esc(r.date)}</td><td>${esc(c.name)}</td><td>${esc(c.currency)}</td><td class="money">${money(r.eod,c.currency)}</td><td class="money">${money(r.withdraw,c.currency)}</td><td class="money"><b>${money(R.excelBalance(r),c.currency)}</b></td></tr>`;}).join('')||'<tr><td colspan="6" class="empty">没有 PayPal 日终数据</td></tr>'}</tbody></table></div></div><div class="panel table-panel"><div class="table-head"><b>Fund</b></div><div class="table-wrap"><table><thead><tr><th>客户</th><th>PayPal 账户</th><th>Fund 账面余额</th><th>调入账户</th><th>钱包余额</th><th>同步</th></tr></thead><tbody>${fundRows}</tbody></table></div><div class="table-wrap"><table><thead><tr><th>申请单号</th><th>类型</th><th>金额</th><th>审批</th><th>执行</th><th>操作</th></tr></thead><tbody>${ops.map(o=>`<tr><td class="mono">${o.id}</td><td>${o.type==='transfer'?'资金调拨':'手工调整'}</td><td class="money">${money(o.amount,excelCustomers[0]?.currency||'')}</td><td>${badge(o.approval)}</td><td>${badge(o.execution)}</td><td class="ops">${o.approval==='审批中'?`<button class="link" data-approve="${o.id}">模拟审批通过</button>`:''}${o.approval==='已通过'&&o.execution!=='执行成功'?`<button class="link" data-execute="${o.id}">模拟 Fund 执行</button>`:''}</td></tr>`).join('')||'<tr><td colspan="6" class="empty">还没有调拨或手工调整</td></tr>'}</tbody></table></div></div></section>`);
    document.getElementById('excel-sync').onclick=()=>{try{const ids=[...new Set(rows.map(r=>r.customer))];if(!ids.length) throw new Error('没有可同步的客户');ids.forEach(id=>R.syncExcelToFund(state,id));toast('日余额已同步到 Fund');render();}catch(err){toast(err.message);}};
    document.querySelectorAll('[data-approve]').forEach(b=>b.onclick=()=>{R.approve(state,b.dataset.approve,true);toast('已模拟审批通过，尚未入账');render();});
    document.querySelectorAll('[data-execute]').forEach(b=>b.onclick=()=>{try{toast(R.execute(state,b.dataset.execute));render();}catch(err){toast(err.message);}});
  }
  function renderExcelBalances(asOf){
    const rows=(state.paypalDaily||[]).filter(r=>!view.balanceQuery||[r.customer,R.customer(state,r.customer).name].join(' ').toLowerCase().includes(view.balanceQuery.toLowerCase())).slice().sort((a,b)=>a.date<b.date?1:-1);
    const excelCustomers=state.customers.filter(c=>c.book==='excel');
    const fundRows=excelCustomers.map(c=>{
      const acct=state.accounts.find(a=>a.customer===c.id&&a.channel==='PayPal');
      const wallet=state.accounts.find(a=>a.customer===c.id&&a.channel==='垫资钱包');
      const synced=acct&&state.events.some(e=>e.kind==='excel-sync'&&e.customer===c.id);
      return `<tr><td>${esc(c.name)}</td><td>${acct?esc(acct.id):'—'}</td><td class="money">${acct&&acct.opening!==null?money(R.fundBalance(state,acct.id),c.currency):'未同步'}</td><td>${wallet?esc(wallet.id):'—'}</td><td class="money">${wallet&&wallet.opening!==null?money(R.fundBalance(state,wallet.id),c.currency):'—'}</td><td>${synced?'已同步':'未同步'}</td></tr>`;
    }).join('');
    const ops=state.operations.filter(o=>state.accounts.some(a=>a.id===o.source&&excelCustomers.some(c=>c.id===a.customer)));
    document.getElementById('content').innerHTML=`<div class="page-head"><div><h1>余额表</h1></div><div class="head-actions"><button class="btn primary" id="excel-sync">同步到 Fund</button><button class="btn" id="balance-log">日志</button></div></div>${bookTabs()}<p class="book-note">这批客户不做明细对账，余额表按天展示。客户余额 = 提现金额 + PayPal 日终余额。日余额同步到 Fund 之后，Fund 已执行的资金调拨和手工调额会计入余额表。发起调拨和手工调额只在 Fund。</p><div class="panel table-panel"><div class="table-wrap"><table class="balance-sheet"><thead><tr><th>日期</th><th>客户</th><th>币种</th><th>日终余额</th><th>当天提现</th><th>客户余额</th></tr></thead><tbody>${rows.map(r=>{const c=R.customer(state,r.customer);return `<tr><td>${esc(r.date)}</td><td>${esc(c.name)}</td><td>${esc(c.currency)}</td><td class="money">${money(r.eod,c.currency)}</td><td class="money">${money(r.withdraw,c.currency)}</td><td class="money"><b>${money(R.excelBalance(r),c.currency)}</b></td></tr>`;}).join('')||'<tr><td colspan="6" class="empty">没有 PayPal 日终数据</td></tr>'}</tbody></table></div></div><div class="panel table-panel"><div class="table-head"><b>Fund</b><span class="sub">同步的是最近一天的客户余额。调拨和手工调整在审批通过并执行后才改变 Fund 账面。</span></div><div class="table-wrap"><table><thead><tr><th>客户</th><th>PayPal 账户</th><th>Fund 账面余额</th><th>调入账户</th><th>钱包余额</th><th>同步</th></tr></thead><tbody>${fundRows}</tbody></table></div><div class="table-wrap"><table><thead><tr><th>申请单号</th><th>类型</th><th>金额</th><th>审批</th><th>执行</th><th>操作</th></tr></thead><tbody>${ops.map(o=>`<tr><td class="mono">${o.id}</td><td>${o.type==='transfer'?'资金调拨':'手工调整'}</td><td class="money">${money(o.amount,excelCustomers[0]?.currency||'')}</td><td>${badge(o.approval)}</td><td>${badge(o.execution)}</td><td class="ops">${o.approval==='审批中'?`<button class="link" data-approve="${o.id}">模拟审批通过</button>`:''}${o.approval==='已通过'&&o.execution!=='执行成功'?`<button class="link" data-execute="${o.id}">模拟 Fund 执行</button>`:''}</td></tr>`).join('')||'<tr><td colspan="6" class="empty">还没有调拨或手工调整</td></tr>'}</tbody></table></div></div>`;
    bindBookTabs();
    document.getElementById('balance-log').onclick=()=>auditDialog();
    document.getElementById('excel-sync').onclick=()=>{try{const ids=[...new Set(rows.map(r=>r.customer))];if(!ids.length) throw new Error('没有可同步的客户');ids.forEach(id=>R.syncExcelToFund(state,id));toast('日余额已同步到 Fund');render();}catch(e){toast(e.message);}};
    document.querySelectorAll('[data-approve]').forEach(b=>b.onclick=()=>{R.approve(state,b.dataset.approve,true);toast('已模拟审批通过，尚未入账');render();});
    document.querySelectorAll('[data-execute]').forEach(b=>b.onclick=()=>{try{toast(R.execute(state,b.dataset.execute));render();}catch(e){toast(e.message);}});
  }
  function openExcelFund(type){
    const c=state.customers.find(x=>x.book==='excel');
    if(!c){toast('没有无手续费客户');return;}
    const accts=state.accounts.filter(a=>a.customer===c.id);
    if(accts.some(a=>a.channel==='PayPal'&&a.opening===null)){toast('请先把日余额同步到 Fund');return;}
    view.customer=c.id;view.currency=c.currency;
    const source=accts.find(a=>a.channel==='PayPal')||accts[0];
    const target=accts.find(a=>a.id!==source.id)||accts[0];
    modal={type:'operation',op:type,source:source?.id||'',target:target?.id||'',amount:'',reason:''};
    renderModal();
  }
  function renderBalanceList(){
    const asOf=balanceCutoff();
    const list=balanceCustomers();
    const rows=list.map(c=>{
      const fundId=fundMerchantId(c.id);
      const margin=R.marginBalance(state,c.id);
      const pending=state.periods.some(p=>p.customer===c.id&&R.editable(p)&&(p.reserveAdjustments||[]).some(a=>!a.posted));
      const marginCell=`<td class="money"><b>${margin==null?'待设置期初':money(margin,c.currency)}</b>${pending?'<span class="sub">有待确认的保证金调整</span>':''}</td>`;
      if(c.book==='excel'){
        const latest=(state.paypalDaily||[]).filter(r=>r.customer===c.id&&r.date<=asOf).slice().sort((a,b)=>a.date<b.date?1:-1)[0];
        const base=latest?R.excelBalance(latest):null;
        const fund=executedFundDelta(c,asOf);
        const bal=base==null?null:base+fund;
        return `<tr><td>${esc(asOf)}</td><td>${esc(c.name)}</td><td class="mono">${esc(fundId)}</td><td>${esc(c.currency)}</td><td>无手续费</td><td class="money"><b>${bal==null?'待公式':money(bal,c.currency)}</b><span class="sub">客户可用余额为示例数${fund?`，已含 Fund 调拨和调额 ${signedMoney(fund,c.currency)}`:''}</span></td>${marginCell}<td class="ops"><button class="link" data-balance-daily="${c.id}">日终余额明细</button></td></tr>`;
      }
      if(c.book==='single'){
        const base=R.paypalCustomerBalance(state,c.id);
        const fund=executedFundDelta(c,asOf);
        const bal=base==null?(fund?fund:null):base+fund;
        return `<tr><td>${esc(asOf)}</td><td>${esc(c.name)}</td><td class="mono">${esc(fundId)}</td><td>USD</td><td>单平台对账</td><td class="money"><b>${bal==null?'未确认':money(bal,'USD')}</b><span class="sub">已确认对账单的客户余额 USD，未确认不计入${fund?`；已含 Fund 调拨和调额 ${signedMoney(fund,'USD')}`:''}</span></td>${marginCell}<td class="ops"><button class="link" data-balance-periods="${c.id}">周期明细</button></td></tr>`;
      }
      const snap=balanceSnapshot(c,asOf);
      return `<tr><td>${esc(asOf)}</td><td>${esc(c.name)}</td><td class="mono">${esc(fundId)}</td><td>${esc(c.currency)}</td><td>多平台对账</td><td class="money"><b>${snap.current==null?'待设置期初':money(snap.current,c.currency)}</b></td>${marginCell}<td class="ops"><button class="link" data-balance-periods="${c.id}">周期明细</button></td></tr>`;
    }).join('')||'<tr><td colspan="8" class="empty">没有符合筛选的商户</td></tr>';
    document.getElementById('content').innerHTML=`<div class="page-head"><div><h1>余额表</h1><p>三类客户都有保证金。对账单里的准备金记在保证金余额。Fund 已执行的资金调拨和手工调额都会改变这里的余额；发起调拨和手工调额只在 Fund。</p></div><div class="head-actions"><button class="btn" id="balance-log">日志</button></div></div><div class="panel balance-filter"><div class="balance-search"><div class="balance-field grow"><label for="balance-q">客户</label><div class="balance-search-box"><input id="balance-q" placeholder="输入客户名称或客户 ID，支持模糊搜索" value="${esc(view.balanceQuery||'')}" autocomplete="off"><div id="balance-suggest" class="balance-suggest" hidden></div></div></div><div class="balance-field date"><label for="balance-date">统计日期</label><input id="balance-date" type="date" value="${esc(asOf)}"></div><div class="balance-field"><label for="balance-type">客户类型</label><select id="balance-type"><option value="">全部</option><option value="weekly" ${view.balanceType==='weekly'?'selected':''}>多平台对账</option><option value="single" ${view.balanceType==='single'?'selected':''}>单平台对账</option><option value="excel" ${view.balanceType==='excel'?'selected':''}>无手续费</option></select></div><div class="balance-field actions"><button class="btn primary" id="balance-search">查询</button><button class="btn" id="balance-reset">重置</button><button class="btn" id="export-balance">导出余额表</button></div></div></div><div class="panel table-panel"><div class="table-wrap"><table class="balance-sheet"><thead><tr><th>统计日期(截止余额)</th><th>客户</th><th>商户ID</th><th>币种</th><th>客户类型</th><th>可用余额</th><th>保证金余额</th><th>操作</th></tr></thead><tbody>${rows}</tbody></table></div></div>`;
    const input=document.getElementById('balance-q'), box=document.getElementById('balance-suggest');
    const paint=()=>{const hits=balanceSuggest(input.value);box.innerHTML=hits.map(c=>`<button type="button" data-pick="${esc(c.id)}">${esc(c.name)}<span>${esc(fundMerchantId(c.id))}</span></button>`).join('')||'<div class="empty">没有匹配的客户</div>';box.hidden=false;};
    input.onfocus=paint;input.oninput=paint;
    input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();document.getElementById('balance-search').click();}};
    box.onclick=e=>{const b=e.target.closest('[data-pick]');if(!b)return;view.balanceQuery=b.dataset.pick?R.customer(state,b.dataset.pick).name:'';view.balanceDate=document.getElementById('balance-date').value||localToday();view.balanceType=document.getElementById('balance-type').value;const picked=R.customer(state,b.dataset.pick);view.customer=picked.id;view.currency=picked.currency;render();};
    document.getElementById('balance-type').onchange=e=>{view.balanceType=e.target.value;view.balanceQuery=input.value.trim();view.balanceDate=document.getElementById('balance-date').value||localToday();render();};
    document.getElementById('balance-search').onclick=()=>{view.balanceQuery=input.value.trim();view.balanceDate=document.getElementById('balance-date').value||localToday();view.balanceType=document.getElementById('balance-type').value;render();};
    document.getElementById('balance-reset').onclick=()=>{view.balanceQuery='';view.balanceDate='';view.balanceType='';render();};
    document.querySelectorAll('[data-balance-periods]').forEach(b=>b.onclick=()=>openBalance(b.dataset.balancePeriods,'periods'));
    document.querySelectorAll('[data-balance-daily]').forEach(b=>b.onclick=()=>openBalance(b.dataset.balanceDaily,'daily'));
    document.getElementById('balance-log').onclick=()=>auditDialog();
    document.getElementById('export-balance').onclick=()=>{
      exportRows(list.map(c=>{
        const margin=R.marginBalance(state,c.id);
        const marginText=margin==null?'':(margin/100).toFixed(2);
        if(c.book==='excel'){const latest=(state.paypalDaily||[]).filter(r=>r.customer===c.id&&r.date<=asOf).slice().sort((a,b)=>a.date<b.date?1:-1)[0];const base=latest?R.excelBalance(latest):null;const bal=base==null?null:base+executedFundDelta(c,asOf);return [asOf,c.name,fundMerchantId(c.id),c.currency,'无手续费',bal==null?'':(bal/100).toFixed(2),marginText];}
        if(c.book==='single'){const base=R.paypalCustomerBalance(state,c.id);const fund=executedFundDelta(c,asOf);const bal=base==null?(fund?fund:null):base+fund;return [asOf,c.name,fundMerchantId(c.id),'USD','单平台对账',bal==null?'':(bal/100).toFixed(2),marginText];}
        const snap=balanceSnapshot(c,asOf);return [asOf,c.name,fundMerchantId(c.id),c.currency,'多平台对账',snap.current==null?'':(snap.current/100).toFixed(2),marginText];
      }),['统计日期(截止余额)','客户','商户ID','币种','客户类型','可用余额','保证金余额']);
    };
  }
  function renderBalancePeriods(){
    const c=R.customer(state,view.balanceCustomer);
    if(c.book==='excel'){view.balanceView='daily';render();return;}
    const cur=c.currency;
    const sheet=merchantSheet(c,cur);
    const periodQuery=String(view.detailPeriod||'').trim().toLowerCase().replace(/\s/g,'');
    const ordered=sheet.rows.filter(r=>r.current).concat(sheet.rows.filter(r=>!r.current&&!r.outside).slice().reverse(),sheet.rows.filter(r=>r.outside));
    const visible=ordered.filter(r=>{
      if(!periodQuery) return true;
      if(r.outside) return '未归入周期'.includes(periodQuery);
      const label=(r.p.start+'~'+r.p.end+' '+(r.current?'当前最新周期':'')).toLowerCase().replace(/\s/g,'');
      return label.includes(periodQuery)||r.p.start.includes(periodQuery)||r.p.end.includes(periodQuery);
    });
    const asOf=localToday();
    const snap=balanceSnapshot(c,asOf,cur);
    const marginMap=R.marginRunning(state,c.id);
    const rows=visible.map(r=>{
      const label=r.outside?'未归入周期':r.current?`当前最新周期<span class="sub">${esc(r.p.start)} ~ ${esc(r.p.end)}</span>`:`${esc(r.p.start)} ~ ${esc(r.p.end)}`;
      const mg=r.p&&marginMap[r.p.id];
      const marginCell=!mg?'—':`${money(mg.bal,cur)}${mg.posted?'':'<span class="sub">未确认，本期未计入</span>'}${mg.pending?`<span class="sub">待确认 ${signedMoney(mg.pending,cur)}</span>`:''}`;
      const settle=r.outside||r.virtual?'—':`${signedMoney(r.settlement,cur)} ${r.posted?'<span class="sync-pill ok">已入账</span>':r.open?'<span class="sync-pill warn">未确认</span>':'<span class="sync-pill warn">未入账</span>'}`;
      const end=sheet.ready?money(r.endBal,cur):'待设置期初';
      const start=sheet.ready?money(r.startBal,cur):'待设置期初';
      const detail=r.outside||r.virtual?null:statementDetail(r.p);
      const recharge=periodRechargeSample(r);
      const fund=fundMoveCell(r,cur,recharge.ad+recharge.fulfill);
      const dash='<td class="money">—</td>';
      if(c.book==='single'){
        const revenue=detail?detailCell(detail.revenue,cur):dash;
        const service=detail?detailCell(detail.service,cur,rateLabel(detail.serviceRate)):dash;
        const reserve=detail?detailCell(detail.reserve,cur,rateLabel(detail.reserveRate)):dash;
        const other=detail?detailCell(detail.other,cur,detail.otherRows>1?`${detail.otherRows} 行收款合计`:''):dash;
        return `<tr class="${r.current?'cycle-current':''}"><td>${label}</td><td class="money">${start}</td>${revenue}${service}${reserve}<td class="money">${money(recharge.fulfill,cur)}</td><td class="money">${money(recharge.ad,cur)}</td>${other}<td class="money tone-pair">${settle}</td><td class="tone-pair">${fund}</td><td class="money end-bal">${end}</td></tr>`;
      }
      const blanks=dash.repeat(8);
      const details=detail?[detailCell(detail.revenue,cur),detailCell(detail.refund,cur,detail.refundRows>1?`${detail.refundRows} 行收款合计`:''),detailCell(detail.dispute,cur,detail.disputeRows>1?`${detail.disputeRows} 行收款合计`:''),detailCell(detail.fee,cur),detailCell(detail.service,cur,rateLabel(detail.serviceRate)),detailCell(detail.platform,cur,detail.platformRows>1?`${detail.platformRows} 行收款合计`:''),detailCell(detail.other,cur,detail.otherRows>1?`${detail.otherRows} 行收款合计`:''),detailCell(detail.reserve,cur,rateLabel(detail.reserveRate))].join(''):blanks;
      return `<tr class="${r.current?'cycle-current':''}"><td>${label}</td><td class="money">${start}</td>${details}<td class="money tone-pair">${settle}</td><td class="money">${money(recharge.ad,cur)}</td><td class="money">${money(recharge.fulfill,cur)}</td><td class="tone-pair">${fund}</td><td class="money end-bal">${end}</td><td class="money">${marginCell}</td></tr>`;
    }).join('')||`<tr><td colspan="${c.book==='single'?11:16}" class="empty">没有符合筛选的周期</td></tr>`;
    const periodOptions=sheet.rows.filter(r=>r.p).map(r=>r.p.start+' ~ '+r.p.end);
    const heads=c.book==='single'
      ?['结算周期','期初余额','收入','服务费','保证金','履约充值','广告充值','其他费用','垫资对账结算','Fund资金变动','期末余额']
      :['周期','期初余额','收入','退款','争议费','交易手续费','服务费','平台服务费','其他费用','保证金','垫资对账结算','广告充值','履约充值','Fund资金变动','期末余额','保证金余额'];
    const head=heads.map(h=>`<th class="${h==='垫资对账结算'||h==='Fund资金变动'?'tone-pair':''}">${h}</th>`).join('');
    document.getElementById('content').innerHTML=`<div class="page-head"><div><h1>${esc(c.name)}</h1><p>商户ID ${esc(fundMerchantId(c.id))} · ${esc(cur)} · 业务线 垫资。本期期初取上一期期末。</p></div><div class="head-actions"><button class="btn" id="export-transfers">导出资金调拨明细</button><button class="btn" id="balance-back">返回余额表</button></div></div><div class="panel balance-filter"><div class="balance-search"><div class="balance-field period"><label for="detail-period">对账周期</label><div class="balance-search-box"><input id="detail-period" placeholder="输入周期起止日期，支持模糊搜索" value="${esc(view.detailPeriod||'')}" autocomplete="off"><div id="detail-period-suggest" class="balance-suggest" hidden></div></div></div><div class="balance-field actions"><button class="btn primary" id="detail-search">查询</button><button class="btn" id="detail-reset">重置</button></div></div></div><section class="balance-merchant"><header><div><b>周期余额</b><span>垫资对账结算是本期确认后计入钱包的增量。收入和各项费用取当期对账单的收款列，同一费用项有多行时先合计。Fund资金变动含本周期内的调拨、调额和其他变动。最上面一行是当前最新周期。</span></div><div class="balance-total"><span>可用余额</span><strong>${snap.current==null?'待设置期初':money(snap.current,cur)}</strong><span>截止 ${esc(asOf)}</span></div><div class="balance-total"><span>保证金余额</span><strong>${R.marginBalance(state,c.id)==null?'待设置期初':money(R.marginBalance(state,c.id),cur)}</strong><span>确认后才计入</span></div></header><div class="table-wrap"><table class="balance-periods"><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div></section>`;
    const periodInput=document.getElementById('detail-period'), periodBox=document.getElementById('detail-period-suggest');
    const paintPeriods=()=>{const text=periodInput.value.trim().toLowerCase().replace(/\s/g,'');const hits=periodOptions.filter(p=>!text||p.toLowerCase().replace(/\s/g,'').includes(text)).slice(0,8);periodBox.innerHTML=hits.map(p=>`<button type="button" data-period="${esc(p)}">${esc(p)}</button>`).join('')||'<div class="empty">没有匹配的对账周期</div>';periodBox.hidden=false;};
    periodInput.onfocus=paintPeriods;periodInput.oninput=paintPeriods;
    periodInput.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();document.getElementById('detail-search').click();}};
    periodBox.onclick=e=>{const b=e.target.closest('[data-period]');if(!b)return;view.detailPeriod=b.dataset.period;render();};
    document.getElementById('detail-search').onclick=()=>{view.detailPeriod=periodInput.value.trim();render();};
    document.getElementById('detail-reset').onclick=()=>{view.detailPeriod='';render();};
    document.getElementById('export-transfers').onclick=()=>{const span=sheet.rows.filter(r=>r.p);modal={type:'transfer-export',customer:c.id,start:span[0]?span[0].p.start:'',end:span.length?span[span.length-1].p.end:''};renderModal();};
    document.getElementById('balance-back').onclick=()=>{view.balanceCustomer='';view.balanceView='';render();};
  }
  function renderExcelDaily(){
    const c=R.customer(state,view.balanceCustomer);
    if(c.book!=='excel'){view.balanceView='periods';render();return;}
    const from=view.dailyFrom||'', to=view.dailyTo||'';
    const rows=(state.paypalDaily||[]).filter(r=>r.customer===c.id&&(!from||r.date>=from)&&(!to||r.date<=to)).slice().sort((a,b)=>a.date<b.date?1:-1);
    const sampleMoney=(v,cur)=>Number.isSafeInteger(v)?money(v,cur):'—';
    const headers=['日期','币种','PayPal后台金额','保证金（冻结金额-接口）','履约充值','广告充值','当日客户提现','银行卡提现','历史银行卡提现','其他费用','服务费','日终可用余额'];
    const body=rows.map(r=>{const cur=r.currency||c.currency;const other=Number.isSafeInteger(r.otherFee)?sampleMoney(r.otherFee,cur):'-';return `<tr><td>${esc(r.date)}</td><td>${esc(cur)}</td><td class="money">${sampleMoney(r.paypalAmount,cur)}</td><td class="money">${sampleMoney(r.frozen,cur)}</td><td class="money">${sampleMoney(r.fulfillmentTopup,cur)}</td><td class="money">${sampleMoney(r.adTopup,cur)}</td><td class="money">${sampleMoney(r.customerWithdraw,cur)}</td><td class="money">${sampleMoney(r.bankWithdraw,cur)}</td><td class="money">${sampleMoney(r.historyBankWithdraw,cur)}</td><td class="money">${other}</td><td class="money">${sampleMoney(r.serviceFee,cur)}</td><td class="money">${sampleMoney(r.dailyAvailable,cur)}</td></tr>`;}).join('')||'<tr><td colspan="12" class="empty">没有日终余额</td></tr>';
    document.getElementById('content').innerHTML=`<div class="page-head"><div><h1>${esc(c.name)}</h1></div></div><div class="panel balance-filter"><div class="balance-search"><div class="balance-field date"><label for="daily-from">开始日期</label><input id="daily-from" type="date" value="${esc(from)}"></div><div class="balance-field date"><label for="daily-to">结束日期</label><input id="daily-to" type="date" value="${esc(to)}"></div><div class="balance-field actions"><button class="btn primary" id="daily-search">查询</button><button class="btn" id="daily-export">导出</button></div></div></div><section class="balance-merchant"><header><div><b>日终余额</b></div></header><div class="table-wrap"><table class="balance-sheet"><thead><tr>${headers.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table></div></section>`;
    document.getElementById('daily-search').onclick=()=>{const start=document.getElementById('daily-from').value,end=document.getElementById('daily-to').value;if(start&&end&&start>end){toast('结束日期不能早于开始日期');return;}view.dailyFrom=start;view.dailyTo=end;render();};
    document.getElementById('daily-export').onclick=()=>{const amount=v=>Number.isSafeInteger(v)?(v/100).toFixed(2):'';exportRows(rows.map(r=>[r.date,r.currency||c.currency,amount(r.paypalAmount),amount(r.frozen),amount(r.fulfillmentTopup),amount(r.adTopup),amount(r.customerWithdraw),amount(r.bankWithdraw),amount(r.historyBankWithdraw),Number.isSafeInteger(r.otherFee)?amount(r.otherFee):'-',amount(r.serviceFee),amount(r.dailyAvailable)]),headers);};
  }
  function renderBalances(){if(view.balanceView==='daily'&&view.balanceCustomer) renderExcelDaily(); else if(view.balanceView==='periods'&&view.balanceCustomer) renderBalancePeriods(); else renderBalanceList();}
  function renderFlows(){
    const channels=[['','全部渠道'],['Airwallex','Airwallex'],['PayPal','PayPal'],['Oceanpayment','OceanPayment'],['ShopifyPayments','ShopifyPayments']];
    const flowRows=()=>state.flows.filter(f=>{const c=state.customers.find(x=>x.id===f.customer);const text=[f.customer,c?.name||'',f.account,f.id,f.eventId,f.bill].join(' ').toLowerCase();const p=state.periods.find(x=>x.id===f.period);return (!view.flowCustomer||text.includes(view.flowCustomer.toLowerCase()))&&(!view.flowPeriod||[f.period,p?.start||'',p?.end||''].join(' ').toLowerCase().includes(view.flowPeriod.toLowerCase()))&&(!view.flowPlatform||f.channel===view.flowPlatform)&&(!view.flowMatched||(view.flowMatched==='已对账匹配'?R.flowStatus(state,f)==='已匹配':view.flowMatched==='未匹配'?R.flowStatus(state,f)==='未匹配':true))&&(!view.flowBill||String(f.bill||'').toLowerCase().includes(view.flowBill.toLowerCase()))&&(!view.flowFrom||f.date>=view.flowFrom)&&(!view.flowTo||f.date<=view.flowTo)&&(!view.channel||f.channel===view.channel)});
    const rows=flowRows();
    const accountNames={'A-PP':'PayPal-HQY 10','A-OP':'Oceanpayment-HUACHAO','B-AW':'Airwallex-try.swellfree.co/p1','B-SP':'ShopifyPayments-volmer-h','C-PP':'PayPal-HQY 14'};
    const payerNames=['Anthony Custodi','Linda Pike','Debora Soule','Jennifer Roers','Carol Triebe','Steve','Clifford','Brett','Adam'];
    const payerAccounts=['6JBJ998ND8A4A','CHRMQW7U2SQEL','REPHQ958XW3KS','Y6AVG645AWDDS','KUPJ7485PX9EY'];
    const typeText=(f)=>{
      if(f.channel==='Airwallex') return f.type==='reserve_hold'?'Payment Reserve Hold':f.type==='refund'?'Refund':'Payment';
      if(f.channel==='Oceanpayment') return f.type==='refund'?'退款':f.type==='payment'?'成功':(f.type||'—');
      if(f.channel==='ShopifyPayments') return f.type==='refund'?'REFUND':f.type==='payment'?'CHARGE':(f.type||'—').toUpperCase();
      if(f.type==='reserve_hold') return '准备金冻结';
      if(f.type==='refund') return '付款退款';
      return '快速结账付款';
    };
    const value=(f,key)=>{
      const idx=Math.abs(Number(String(f.id).replace(/\\D/g,''))||1);
      if(key==='order') return f.bill && f.bill!=='—' ? f.bill : `#${66860+idx}`;
      if(key==='payer') return payerNames[idx%payerNames.length];
      if(key==='payerAccount') return payerAccounts[idx%payerAccounts.length];
      if(key==='custom') return `CN-${String(100000+idx)}`;
      return '';
    };
    const common=(f)=>[
      `<td class="mono">${esc(f.customer)}</td>`,
      `<td>${esc(state.customers.find(x=>x.id===f.customer)?.name||f.customer)}</td>`,
      `<td>${esc(accountNames[f.account]||f.account)}</td>`,
      `<td>${f.date}</td>`
    ];
    const commonHead='<th>商户 ID</th><th>客户名称</th><th>账户别名</th><th>交易时间</th>';
    let head=commonHead, body='';
    if(!view.channel){
      head=commonHead+'<th>平台</th><th>账单号</th><th>交易类型</th><th>交易币种</th><th>交易金额</th><th>手续费</th><th>交易 ID</th><th>对账周期</th>';
      body=rows.map(f=>{const p=state.periods.find(x=>x.id===f.period);return `<tr>${common(f).join('')}<td><b>${f.channel}</b></td><td class="mono"><span class="bill-with-status">${esc(value(f,'order'))}${badge(R.flowStatus(state,f))}</span></td><td>${typeText(f)}</td><td>${f.currency}</td><td class="money ${f.amount<0?'minus':'plus'}">${f.amount>=0?'+':''}${money(f.amount,f.currency)}</td><td class="money ${f.fee<0?'minus':'plus'}">${money(f.fee,f.currency)}</td><td class="mono">${esc(f.eventId||f.id)}</td><td>${p?`${p.start} ~ ${p.end}`:'—'}${f.override?'<span class="sub">人工改期</span>':''}</td><td class="ops">${(p&&!R.editable(p))?'<button class="link" disabled>已锁定</button>':'<button class="link" data-adjust-flow="'+f.id+'">调整周期</button>'}</td></tr>`;}).join('');
    } else if(view.channel==='Airwallex'){
      head=commonHead+'<th>Order ID</th><th>类型</th><th>交易币种</th><th>交易金额</th><th>手续费</th><th>交易 ID</th><th>付款方名称</th><th>付款方账号</th><th>备注</th><th>对账周期</th>';
      body=rows.map(f=>{const p=state.periods.find(x=>x.id===f.period);return `<tr>${common(f).join('')}<td class="mono">${esc(value(f,'order'))}</td><td>${typeText(f)}</td><td>${f.currency}</td><td class="money ${f.amount<0?'minus':'plus'}">${f.amount>=0?'+':''}${money(f.amount,f.currency)}</td><td class="money ${f.fee<0?'minus':'plus'}">${money(f.fee,f.currency)}</td><td class="mono">${esc(f.eventId||f.id)}</td><td>${esc(value(f,'payer'))}</td><td>${esc(value(f,'payerAccount'))}</td><td>—</td><td>${p?`${p.start} ~ ${p.end}`:'—'}${f.override?'<span class="sub">人工改期</span>':''}</td><td class="ops">${(p&&!R.editable(p))?'<button class="link" disabled>已锁定</button>':'<button class="link" data-adjust-flow="'+f.id+'">调整周期</button>'}</td></tr>`;}).join('');
    } else if(view.channel==='PayPal'){
      head=commonHead+'<th>账单号</th><th>交易 ID</th><th>code 类型</th><th>交易币种</th><th>交易金额</th><th>手续费</th><th>关联交易 ID</th><th>付款方名称</th><th>付款方账号</th><th>付款方邮箱</th><th>可用余额</th><th>客户编号</th><th>备注</th><th>对账周期</th>';
      body=rows.map(f=>{const a=state.accounts.find(x=>x.id===f.account),p=state.periods.find(x=>x.id===f.period);return `<tr>${common(f).join('')}<td class="mono">${esc(f.bill||'—')}</td><td class="mono">${esc(f.eventId||f.id)}</td><td>${typeText(f)}</td><td>${f.currency}</td><td class="money ${f.amount<0?'minus':'plus'}">${f.amount>=0?'+':''}${money(f.amount,f.currency)}</td><td class="money ${f.fee<0?'minus':'plus'}">${money(f.fee,f.currency)}</td><td class="mono">${esc('REL-'+(f.eventId||f.id))}</td><td>${esc(value(f,'payer'))}</td><td>${esc(value(f,'payerAccount'))}</td><td>—</td><td class="money">${a?.channelBalance!=null?money(a.channelBalance,a.currency):'—'}</td><td class="mono">${esc(value(f,'custom'))}</td><td>—</td><td>${p?`${p.start} ~ ${p.end}`:'—'}${f.override?'<span class="sub">人工改期</span>':''}</td><td class="ops">${(p&&!R.editable(p))?'<button class="link" disabled>已锁定</button>':'<button class="link" data-adjust-flow="'+f.id+'">调整周期</button>'}</td></tr>`;}).join('');
    } else if(view.channel==='Oceanpayment'){
      head=commonHead+'<th>账户订单号</th><th>交易类型</th><th>交易币种</th><th>交易金额</th><th>手续费</th><th>交易 ID</th><th>记账币种</th><th>记账金额</th><th>付款方名称</th><th>付款方账号</th><th>备注</th><th>对账周期</th>';
      body=rows.map(f=>{const p=state.periods.find(x=>x.id===f.period);return `<tr>${common(f).join('')}<td class="mono">${esc(value(f,'order'))}</td><td>${typeText(f)}</td><td>${f.currency}</td><td class="money ${f.amount<0?'minus':'plus'}">${f.amount>=0?'+':''}${money(f.amount,f.currency)}</td><td class="money ${f.fee<0?'minus':'plus'}">${money(f.fee,f.currency)}</td><td class="mono">${esc(f.eventId||f.id)}</td><td>${f.currency}</td><td class="money">${money(f.amount+f.fee,f.currency)}</td><td>—</td><td>—</td><td>—</td><td>${p?`${p.start} ~ ${p.end}`:'—'}${f.override?'<span class="sub">人工改期</span>':''}</td><td class="ops">${(p&&!R.editable(p))?'<button class="link" disabled>已锁定</button>':'<button class="link" data-adjust-flow="'+f.id+'">调整周期</button>'}</td></tr>`;}).join('');
    } else {
      head=commonHead+'<th>Shopify订单号</th><th>结算日期</th><th>交易类型</th><th>交易币种</th><th>交易金额</th><th>手续费</th><th>净收入金额</th><th>交易 ID</th><th>用户付款金额</th><th>用户付款币种</th><th>银行参考号</th><th>结算 ID</th><th>结算状态</th><th>对账周期</th>';
      body=rows.map(f=>{const p=state.periods.find(x=>x.id===f.period);return `<tr>${common(f).join('')}<td class="mono">${esc(value(f,'order'))}</td><td>—</td><td>${typeText(f)}</td><td>${f.currency}</td><td class="money ${f.amount<0?'minus':'plus'}">${f.amount>=0?'+':''}${money(f.amount,f.currency)}</td><td class="money ${f.fee<0?'minus':'plus'}">${money(f.fee,f.currency)}</td><td class="money ${f.amount+f.fee<0?'minus':'plus'}">${money(f.amount+f.fee,f.currency)}</td><td class="mono">${esc(f.eventId||f.id)}</td><td class="money">${money(f.amount,f.currency)}</td><td>${f.currency}</td><td class="mono">—</td><td class="mono">—</td><td><span class="badge plain">UNGENERATED</span></td><td>${p?`${p.start} ~ ${p.end}`:'—'}${f.override?'<span class="sub">人工改期</span>':''}</td><td class="ops">${(p&&!R.editable(p))?'<button class="link" disabled>已锁定</button>':'<button class="link" data-adjust-flow="'+f.id+'">调整周期</button>'}</td></tr>`;}).join('');
    }
    const activeLabel=channels.find(x=>x[0]===view.channel)?.[1]||'全部渠道';
    document.getElementById('content').innerHTML=`<div class="page-head"><div><h1>平台收款明细</h1><p>流水由 Fund 垫资交易明细自动同步。单渠道 PayPal 对账在 PayPal 标签完成，汇率从 PayPal 后台自动获取。侧栏不再单列垫资 PayPal 明细。</p></div></div><div class="panel flow-filter-panel"><div class="flow-tabs" role="tablist">${channels.map(([k,label])=>`<button class="flow-tab ${view.channel===k?'active':''}" data-flow-channel="${k}">${label}${k?`<span>${state.flows.filter(f=>f.channel===k).length}</span>`:''}</button>`).join('')}</div>${view.channel==='PayPal'?`<div class="paypal-recon-bar"><b>单渠道 PayPal 对账</b><span>汇率 ${esc((state.paypalRate||{}).rate||'—')} ${esc((state.paypalRate||{}).pair||'')} · 来源 ${(state.paypalRate||{}).source||'PayPal 后台自动获取'}</span><button class="btn primary" id="paypal-reconcile">PayPal 对账</button></div>`:''}<div class="platform-filters"><div><label>客户</label><input id="flow-customer" placeholder="输入名称/ID筛选" value="${esc(view.flowCustomer)}"></div><div><label>结算周期</label><input id="flow-period" placeholder="搜索结算周期" value="${esc(view.flowPeriod)}"></div><div><label>平台</label><select id="flow-platform"><option value="">全部平台</option>${[['PayPal','PayPal'],['Airwallex','Airwallex'],['Oceanpayment','OceanPayment'],['ShopifyPayments','ShopifyPayments']].map(([v,t])=>`<option value="${v}" ${view.flowPlatform===v?'selected':''}>${t}</option>`).join('')}</select></div><div><label>账单号（模糊）</label><input id="flow-bill" placeholder="platform_order_id 部分匹配" value="${esc(view.flowBill)}"></div><div><label>对账匹配</label><select id="flow-matched"><option value="">全部</option><option value="已对账匹配" ${view.flowMatched==='已对账匹配'?'selected':''}>已对账匹配</option><option value="未匹配" ${view.flowMatched==='未匹配'?'selected':''}>未匹配</option></select></div><div><label>开始日期</label><input id="flow-from" type="date" value="${view.flowFrom||'2026-10-01'}"></div><div><label>结束日期</label><input id="flow-to" type="date" value="${view.flowTo||'2026-10-31'}"></div><div><label>时区</label><select id="flow-timezone"><option>UTC+8 北京/上海</option><option>美国太平洋（PT）</option><option>美国东部（ET）</option><option>UTC</option></select></div><div class="platform-actions"><button class="btn primary" id="flow-filter-search">查询</button><button class="btn" id="flow-filter-reset">重置</button><button class="btn" id="export-flows">导出 Excel</button><button class="btn" id="sync-flows">手动同步渠道流水</button></div></div><div class="sync-line"><span class="dot green"></span>最近同步（UTC）：${state.lastSync?date(state.lastSync.time)+' '+(state.lastSync.time.slice(11,19)):'未同步'}　新增 ${state.lastSync?.added||0} 笔　重复 ${state.lastSync?.duplicates||0} 笔</div></div><div class="panel table-panel flow-table-panel"><div class="table-head"><div><b>${activeLabel}流水</b></div></div><div class="table-wrap"><table><thead><tr>${head}<th>操作</th></tr></thead><tbody>${body||`<tr><td colspan="20" class="empty">暂无${activeLabel}流水</td></tr>`}</tbody></table></div></div>`;
    document.querySelectorAll('[data-flow-channel]').forEach(b=>b.onclick=()=>{view.channel=b.dataset.flowChannel;view.flowPlatform=b.dataset.flowChannel;view.q='';render();});
    document.getElementById('flow-filter-search').onclick=()=>{view.flowCustomer=document.getElementById('flow-customer').value.trim();view.flowPeriod=document.getElementById('flow-period').value.trim();view.flowPlatform=document.getElementById('flow-platform').value;view.flowMatched=document.getElementById('flow-matched').value;view.flowBill=document.getElementById('flow-bill').value.trim();view.flowFrom=document.getElementById('flow-from').value;view.flowTo=document.getElementById('flow-to').value;view.flowTimezone=document.getElementById('flow-timezone').value;render();};
    document.getElementById('flow-filter-reset').onclick=()=>{view.flowCustomer='';view.flowPeriod='';view.flowPlatform='';view.flowMatched='';view.flowBill='';view.flowFrom='2026-10-01';view.flowTo='2026-10-31';view.flowTimezone='UTC+8 北京/上海';view.channel='';render();};
    document.getElementById('sync-flows').onclick=()=>openSyncFlows();
    const paypalReconcile=document.getElementById('paypal-reconcile'); if(paypalReconcile) paypalReconcile.onclick=()=>{modal={type:'paypal-reconcile',customer:'DEMO-1004',start:'2026-11-24',end:'2026-11-30'};renderModal();};
    document.querySelectorAll('[data-adjust-flow]').forEach(b=>b.onclick=()=>openMove(b.dataset.adjustFlow));
    document.getElementById('export-flows').onclick=()=>exportRows(rows.map(f=>{const p=state.periods.find(x=>x.id===f.period);return [f.customer,state.customers.find(x=>x.id===f.customer)?.name||'',accountNames[f.account]||f.account,f.channel,f.date,p?`${p.start} ~ ${p.end}`:'',f.bill,f.eventId,f.amount/100,f.fee/100,R.flowStatus(state,f)];}),['商户 ID','客户名称','账户别名','平台','交易时间','对账周期','账单号','交易 ID','交易金额','手续费','匹配状态']);
  }
  function renderPaypal(){
    const rows=state.flows.filter(f=>f.channel==='PayPal'&&(!view.ppCustomer||f.customer===view.ppCustomer)&&(!view.from||f.date>=view.from)&&(!view.to||f.date<=view.to)&&(!view.ppCurrency||f.currency===view.ppCurrency)&&(!view.ppBill||f.bill.toLowerCase().includes(view.ppBill.toLowerCase())));
    document.getElementById('content').innerHTML=`<div class="legacy-page"><div class="panel legacy-panel paypal-filter"><div class="legacy-title"><span class="page-icon">P</span><b>垫资 PayPal 明细</b></div><div class="paypal-grid"><div><label>日期范围</label><div class="range"><input id="pp-from" type="date" value="${view.from}"><span>至</span><input id="pp-to" type="date" value="${view.to}"></div></div><div><label>时间段</label><div class="range"><input type="time" step="1" placeholder="开始时间"><span>至</span><input type="time" step="1" placeholder="结束时间"></div></div><div><label>时区</label><select><option>全部</option><option>UTC+8 北京/上海</option></select></div><div><label>客户名称</label><select id="pp-customer"><option value="">全部</option>${state.customers.map(c=>`<option value="${c.id}" ${view.ppCustomer===c.id?'selected':''}>${esc(c.name)}</option>`).join('')}</select></div><div><label>可用余额</label><input placeholder="等值查询" type="number"></div><div><label>可用余额币种</label><select id="pp-currency"><option value="">全部</option>${['USD','EUR'].map(c=>`<option ${view.ppCurrency===c?'selected':''}>${c}</option>`).join('')}</select></div></div><div class="legacy-actions"><button class="btn primary" id="paypal-search">查询</button><button class="btn" id="export-paypal">导出对账单</button><button class="btn" id="paypal-reset">重置</button><button class="btn" id="paypal-more">更多筛选</button></div></div><div class="panel table-panel legacy-panel paypal-table"><div class="table-head"><b>垫资 PayPal 明细</b><button id="pp-columns" class="column-picker" title="列设置" aria-label="列设置">☷</button></div><div class="table-wrap"><table><thead><tr><th>客户名称</th><th>日期</th><th>时间</th><th>买家名称</th><th>时区</th><th>类型</th><th>状态</th><th>币种</th><th>总额</th><th>费用</th><th>可用余额</th><th>可用余额币种</th><th>数据来源</th><th>发件人邮箱</th><th>收件人邮箱</th><th>交易号</th><th>参考交易号</th><th>账单号</th><th>国家/地区代码</th></tr></thead><tbody>${rows.map(f=>{const c=state.customers.find(x=>x.id===f.customer);const dt=(f.date||'').split(' '), typ=({payment:'快速结账付款',refund:'退款',dispute:'准备金冻结',recovery:'准备金放款',reserve_hold:'准备金冻结'}[f.type]||f.type);return `<tr><td>${esc(c?.name||f.customer)}</td><td>${dt[0]||'—'}</td><td>${dt[1]||'—'}</td><td>${esc(f.buyer||'—')}</td><td>—</td><td>${typ}</td><td>${badge('已完成')}</td><td>${f.currency}</td><td class="money ${f.amount<0?'minus':'plus'}">${money(f.amount)}</td><td class="money minus">${money(f.fee)}</td><td class="money plus">—</td><td>${f.currency}</td><td>fund</td><td>—</td><td>—</td><td class="mono">${esc(f.eventId||f.id)}</td><td class="mono">${esc(f.bill||'—')}</td><td class="mono">${esc(f.bill||'—')}</td><td>—</td></tr>`;}).join('')||`<tr><td colspan="19" class="empty">暂无 PayPal 流水</td></tr>`}</tbody></table></div></div></div>`;
    document.getElementById('paypal-search').onclick=()=>{view.ppCustomer=document.getElementById('pp-customer').value;view.ppCurrency=document.getElementById('pp-currency').value;view.ppBill=document.getElementById('pp-bill')?.value||'';view.from=document.getElementById('pp-from').value;view.to=document.getElementById('pp-to').value;render();};
    document.getElementById('paypal-reset').onclick=()=>{view.ppCustomer='';view.ppCurrency='';view.ppBill='';view.from='2026-10-01';view.to='2026-10-31';render();};
    document.getElementById('export-paypal').onclick=()=>exportTable('.paypal-table table');
    document.getElementById('paypal-more').onclick=()=>{const grid=document.querySelector('.paypal-grid');if(document.getElementById('pp-extra')){document.getElementById('pp-extra').remove();return;}grid.insertAdjacentHTML('beforeend',`<div id="pp-extra"><label for="pp-bill">账单号</label><input id="pp-bill" placeholder="输入账单号" value="${esc(view.ppBill||'')}"></div>`);};
    document.getElementById('pp-columns').onclick=()=>{const heads=[...document.querySelectorAll('.paypal-table th')];showDialog('列设置',heads.map((th,i)=>`<label class="column-option"><input type="checkbox" data-column="${i}" ${th.hidden?'':'checked'}>${esc(th.textContent)}</label>`).join(''));document.querySelectorAll('[data-column]').forEach(input=>input.onchange=()=>document.querySelectorAll('.paypal-table tr').forEach(tr=>{tr.cells[Number(input.dataset.column)].hidden=!input.checked;}));};
  }
  function renderMatching(){const orders=state.orders.filter(o=>{if(R.customer(state,o.customer).book==='excel')return false;const fs=state.flows.filter(f=>matchesOrder(o,f)),c=R.customer(state,o.customer),m=view.match||{};return (!m.customer||[c.id,c.name].join(' ').toLowerCase().includes(m.customer.toLowerCase()))&&(!view.from||o.date>=view.from)&&(!view.to||o.date<=view.to)&&(!m.ref||o.refs.join(' ').toLowerCase().includes(m.ref.toLowerCase()))&&(!m.bill||fs.some(f=>f.bill.toLowerCase().includes(m.bill.toLowerCase())))&&(!m.platform||m.platform==='全部'||fs.some(f=>f.channel===m.platform))&&(!m.period||fs.some(f=>{const p=R.period(state,f.period);return [p.id,p.start,p.end].join(' ').includes(m.period);}))&&(!m.status||m.status==='全部'||(m.status==='已匹配'?fs.some(f=>f.type==='payment'):!fs.some(f=>f.type==='payment')))&&(!m.exceptions?.length||fs.some(f=>m.exceptions.includes(f.type)));});document.getElementById('content').innerHTML=`<div class="panel legacy-panel match-filter"><div class="legacy-title"><b>♧ 订单匹配</b></div><div class="notice compact">导入的店铺订单：一行一笔订单；表格列支持支付/退款/拒付/争议费等类型混合展示，可按客户、结算周期、平台、支付时间和异常交易筛选。</div><div class="legacy-filters"><div><label>客户</label><input id="match-customer" placeholder="输入客户ID/筛选"></div><div><label>结算周期</label><input id="match-period" placeholder="搜索结算周期"></div><div><label>平台</label><select id="match-platform"><option>全部</option><option>PayPal</option><option>Airwallex</option><option>Oceanpayment</option><option>ShopifyPayments</option></select></div><div><label>订单支付开始</label><input id="match-from" type="date" value="${view.from}"></div><div><label>订单支付结束</label><input id="match-to" type="date" value="${view.to}"></div><div><label>支付时间时区</label><select><option>UTC+8 北京/上海</option><option>UTC</option></select></div><div class="legacy-checks"><label>异常（关联流水类别，多选为「或」）</label><span><label><input type="checkbox" data-exception="refund"> 有过退款</label><label><input type="checkbox" data-exception="dispute"> 有过拒付</label><label><input type="checkbox" data-exception="dispute_fee"> 有过争议费</label></span></div><div><label>Payment Refs</label><input id="match-ref" placeholder="子串匹配（不区分大小写）"></div><div><label>账单号</label><input id="match-bill" placeholder="流水 platform_order_id 子串"></div><div><label>匹配状态</label><select id="match-status"><option>全部</option><option>已匹配</option><option>未匹配</option></select></div><div><label>每页</label><select><option>50</option><option>100</option></select></div><div class="legacy-actions"><button class="btn primary" id="match-search">查询</button><button class="btn" id="match-reset">重置</button><button class="btn" id="match-export">导出 Excel</button></div></div></div><div class="panel table-panel legacy-panel"><div class="table-wrap"><table class="matching-table"><thead><tr><th>结算周期</th><th>客户</th><th>店铺</th><th>Name</th><th>订单支付时间</th><th>订单金额</th><th>订单币种</th><th>Payment Refs</th><th>匹配状态</th><th>支付账单号</th><th>状态</th><th>支付币种</th><th>支付金额</th><th>PayPal费用</th><th>OP手续费</th><th>退款币种</th><th>退款金额</th><th>拒付币种</th><th>拒付金额</th><th>争议费</th><th>异常交易记账日期</th></tr></thead><tbody>${orders.map(o=>{const fs=state.flows.filter(f=>matchesOrder(o,f));const pay=fs.find(f=>f.type==='payment'), refund=fs.filter(f=>f.type==='refund').reduce((n,f)=>n+f.amount,0);const c=state.customers.find(x=>x.id===o.customer);return `<tr><td>${pay?state.periods.find(p=>p.id===pay.period)?.start+' ~ '+state.periods.find(p=>p.id===pay.period)?.end:'—'}</td><td>${esc(c?.name||o.customer)}</td><td>${esc(o.store)}</td><td>${esc(o.id)}</td><td>${o.date} 00:00</td><td>${(o.amount/100).toFixed(2)}</td><td>${o.currency}</td><td class="mono">${esc(o.refs[0])}</td><td>${pay?badge('已匹配'):badge('未匹配')}</td><td class="mono">${pay?.bill||'—'}</td><td>${pay?'快速结账付款':'—'}</td><td>${pay?.currency||o.currency}</td><td>${pay?(pay.amount/100).toFixed(2):'—'}</td><td>${pay?.channel==='PayPal'?(pay.fee/100).toFixed(2):'0.00'}</td><td>${pay?.channel==='Oceanpayment'?(pay.fee/100).toFixed(2):'0.00'}</td><td>${refund?' '+o.currency:'—'}</td><td>${refund?(refund/100).toFixed(2):'—'}</td><td>—</td><td>—</td><td>—</td><td>—</td></tr>`;}).join('')||`<tr><td colspan="21" class="empty">暂无订单</td></tr>`}</tbody></table></div></div>`;for(const key of ['customer','period','platform','ref','bill','status'])document.getElementById('match-'+key).value=view.match?.[key]||(['platform','status'].includes(key)?'全部':'');document.querySelectorAll('[data-exception]').forEach(i=>i.checked=!!view.match?.exceptions?.includes(i.dataset.exception));document.getElementById('match-search').onclick=()=>{view.match=Object.fromEntries(['customer','period','platform','ref','bill','status'].map(k=>[k,document.getElementById('match-'+k).value]));view.match.exceptions=[...document.querySelectorAll('[data-exception]:checked')].map(i=>i.dataset.exception);view.from=document.getElementById('match-from').value;view.to=document.getElementById('match-to').value;render();};document.getElementById('match-reset').onclick=()=>{view.match={};view.from='2026-10-01';view.to='2026-10-31';render();};document.getElementById('match-export').onclick=()=>exportTable('.matching-table');}
  function orderPeriod(o){if(o.period) return state.periods.find(p=>p.id===o.period)||null;return state.periods.find(p=>p.customer===o.customer&&p.currency===o.currency&&o.date>=p.start&&o.date<=p.end)||null;}
  function periodRanges(p){
    return `<span class="tag tag-blue">周期</span> ${esc(p.start)} ~ ${esc(p.end)}`;
  }
  const matchesOrder=(o,f)=>{if(!(f.customer===o.customer&&f.account===o.account&&f.currency===o.currency&&o.refs.includes(f.bill))) return false;const op=orderPeriod(o);return !op||op.id===f.period;};
  function mertNum(n){return (Number(n)||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});}
  function mertSheetHtml(st){
    const c=R.customer(state,st.customer);
    const sheet=R.computeMert(st);
    const labels=['快速结帐付款','快速结账费用','直接信用卡付款','直接信用卡付款费用','普通付款','即时付款审查（IPR）撤销','即时付款审查（IPR）撤销费用','定期付款','定期付款费用','付款退款','付款退款费用','付款撤销','付款撤销费用','退单','退单费用','争议费','预先批准付款账单用户付款','预先批准付款账单用户付款费用','争议扣划','付款审查冻结'];
    const head2=labels.map(t=>`<th>${t}</th>`).join('')+'<th>合计</th><th>换出</th><th>换入</th>';
    const cells=vals=>vals.map(v=>`<td>${mertNum(v)}</td>`).join('');
    const body=sheet.lines.map(l=>`<tr><td>${l.ccy}</td><td>${mertNum(l.opening)}</td>${cells(l.tx)}<td>${mertNum(l.total)}</td><td>${mertNum(l.fxOut)}</td><td>${mertNum(l.fxIn)}</td><td>${mertNum(l.withdraw)}</td><td>${mertNum(l.withdrawFee)}</td><td>${mertNum(l.generalHold)}</td><td>${mertNum(l.reserveHold)}</td><td>${mertNum(l.paypal)}</td><td>${mertNum(l.usd)}</td></tr>`).join('');
    const t=sheet.total;
    const totalRow=`<tr><td>Total</td><td>${mertNum(t.opening)}</td>${cells(t.tx)}<td>${mertNum(t.total)}</td><td>${mertNum(t.fxOut)}</td><td>${mertNum(t.fxIn)}</td><td>${mertNum(t.withdraw)}</td><td>${mertNum(t.withdrawFee)}</td><td>${mertNum(t.generalHold)}</td><td>${mertNum(t.reserveHold)}</td><td>${mertNum(t.paypal)}</td><td>${mertNum(t.usd)}</td></tr>`;
    const fx=R.MERT_CCY.map(ccy=>`<tr><td>${ccy}</td><td>${Number(sheet.rates[ccy]).toFixed(4)}</td></tr>`).join('');
    const s=sheet.summary;
    const slash=d=>{const [y,m,day]=String(d).split('-');return `${y}/${Number(m)}/${Number(day)}`;};
    return `<section class="panel mert-panel"><div class="mert-title">Paypal对帐单</div><div class="mert-sub">客户：${esc(c.name)}　对帐周期：${esc(slash(st.start))}–${esc(slash(st.end))}</div><p class="hint">客户余额 USD ${mertNum(s.customerUsd)}。${st.status==='confirmed'?'确认后已写入余额表':'未确认，不写入余额表'}</p><div class="table-wrap mert-wrap"><table class="mert-sheet"><thead><tr><th rowspan="2">币种</th><th rowspan="2">帐户期初</th><th colspan="21">累计交易收款</th><th colspan="2">货币兑换</th><th rowspan="2">提现</th><th rowspan="2">提现费用</th><th rowspan="2">普通冻结</th><th rowspan="2">准备金冻结</th><th rowspan="2">paypal余额</th><th rowspan="2">客户余额USD</th></tr><tr>${head2}</tr></thead><tbody>${body}${totalRow}</tbody></table></div><div class="mert-bottom"><table class="mert-sheet fx-sheet"><caption>汇率</caption><thead><tr><th>币种</th><th>对 USD 汇率</th></tr></thead><tbody>${fx}</tbody></table><table class="mert-sheet summary-sheet"><tbody><tr><td>paypal实收资金</td><td>Revenue</td><td>${mertNum(s.revenue)}</td></tr><tr><td>累计20%准备金冻结（未结算）</td><td>PayPal Hold</td><td>${mertNum(s.hold20)}</td></tr><tr><td>paypal可用资金（减准备金冻结）</td><td>Available Amount</td><td>${mertNum(s.available)}</td></tr><tr><td>减：手续费3.1%</td><td>3.1% service fee</td><td>${mertNum(s.fee)}</td></tr><tr><td>减：保证金6.5%</td><td>6.5% reserve</td><td>${mertNum(s.reserve)}</td></tr><tr><td>实际累计结算资金</td><td>Payout Amount</td><td>${mertNum(s.payout)}</td></tr></tbody></table></div></section>`;
  }
  function exportMert(id){
    const st=(state.paypalStatements||[]).find(x=>x.id===id); if(!st) return;
    const sheet=R.computeMert(st);
    const labels=['币种','帐户期初','快速结帐付款','快速结账费用','直接信用卡付款','直接信用卡付款费用','普通付款','即时付款审查（IPR）撤销','即时付款审查（IPR）撤销费用','定期付款','定期付款费用','付款退款','付款退款费用','付款撤销','付款撤销费用','退单','退单费用','争议费','预先批准付款账单用户付款','预先批准付款账单用户付款费用','争议扣划','付款审查冻结','合计','换出','换入','提现','提现费用','普通冻结','准备金冻结','paypal余额','客户余额USD'];
    const pack=l=>[l.ccy,l.opening,...l.tx,l.total,l.fxOut,l.fxIn,l.withdraw,l.withdrawFee,l.generalHold,l.reserveHold,l.paypal,l.usd];
    const rows=sheet.lines.map(pack);
    const t=sheet.total;
    rows.push(['Total',t.opening,...t.tx,t.total,t.fxOut,t.fxIn,t.withdraw,t.withdrawFee,t.generalHold,t.reserveHold,t.paypal,t.usd]);
    rows.push([]);
    rows.push(['币种','对 USD 汇率']);
    R.MERT_CCY.forEach(ccy=>rows.push([ccy,sheet.rates[ccy]]));
    exportRows(rows,labels);
  }
  function syncResultHtml(st){
    if(!st||st.status!=='confirmed') return '';
    const ev=(state.events||[]).find(e=>e.kind==='advance-settlement'&&e.reference===st.id);
    if(!ev) return '';
    return `<section class="panel"><div class="table-head"><b>同步结果</b><span class="sub">交易详情</span></div><div class="table-wrap"><table><thead><tr><th>类型</th><th>账户</th><th>币种</th><th>金额</th><th>关联对账单</th><th>状态</th></tr></thead><tbody><tr><td>垫资客户结算</td><td class="mono">${esc(ev.account)}</td><td>${esc(ev.currency)}</td><td class="money">${money(ev.delta,ev.currency)}</td><td class="mono">${esc(ev.reference)}</td><td>${badge('已同步 Fund')}</td></tr></tbody></table></div></section>`;
  }
  function renderPaypalStatements(){
    const q=(view.stmtQ||'').trim().toLowerCase();
    const list=(state.paypalStatements||[]).filter(st=>{const c=R.customer(state,st.customer);return !q||[c.id,c.name,st.id,st.start,st.end].join(' ').toLowerCase().includes(q);});
    const rows=list.map(st=>{
      const c=R.customer(state,st.customer);
      const draft=st.status==='draft';
      return `<tr><td class="mono">${esc(st.id)}</td><td>${esc(c.name)}</td><td>${esc(st.start)} ~ ${esc(st.end)}</td><td>${badge(st.status==='confirmed'?'已确认':'待确认')}</td><td>自动创建对账任务</td><td>${esc(String(st.createdAt||'').slice(0,16).replace('T',' '))}</td><td class="ops statement-ops"><button class="mini-btn" data-paypal-date="${st.id}">调整日期</button>${draft?'<button class="mini-btn" data-paypal-edit-fee="'+st.id+'">🛠 编辑费用</button><button class="mini-btn confirm" data-paypal-confirm="'+st.id+'">✓ 确认</button>':''}<button class="mini-btn primary" data-paypal-export="${st.id}">⇩ 导出</button><button class="mini-btn" data-paypal-fee="${st.id}">费用明细</button><button class="mini-btn" data-paypal-rerun="${st.id}">⟳ 重跑</button>${draft?'<button class="mini-btn danger" data-paypal-delete="'+st.id+'">删除</button>':''}<button class="mini-btn icon-btn" data-paypal-refresh="${st.id}" aria-label="刷新对账单">↻</button></td></tr>`;
    }).join('')||'<tr><td colspan="7" class="empty">还没有 PayPal 对账单。到平台收款明细的 PayPal 标签，点 PayPal 对账。</td></tr>';
    const detail=(state.paypalStatements||[]).find(st=>st.id===view.paypalStatementId);
    document.getElementById('content').innerHTML=`<div class="stmt-tabs" role="tablist"><button class="flow-tab" id="tab-multi">多平台对账</button><button class="flow-tab active" id="tab-single">单平台对账</button></div><div class="panel statement-filter legacy-panel"><div class="statement-filter-row"><div><input id="stmt-q" value="${esc(view.stmtQ||'')}" placeholder="输入名称/ID 筛选"></div><div class="legacy-actions"><button class="btn primary" id="stmt-search">查询</button><button class="btn" id="stmt-reset">重置</button></div><div class="statement-tools"><span class="sub">由平台收款明细 PayPal 标签的 PayPal 对账自动创建。这里不做周期设置。</span></div></div></div><div class="panel table-panel legacy-panel statement-list"><div class="table-wrap"><table><thead><tr><th>ID</th><th>客户</th><th>账期</th><th>状态</th><th>创建人</th><th>创建时间</th><th>操作</th></tr></thead><tbody>${rows}</tbody></table></div></div>${detail?syncResultHtml(detail)+mertSheetHtml(detail):''}`;
    document.getElementById('tab-multi').onclick=()=>{view.stmtTab='multi';view.paypalStatementId='';render();};
    document.getElementById('tab-single').onclick=()=>{view.stmtTab='single';render();};
    document.getElementById('stmt-search').onclick=()=>{view.stmtQ=document.getElementById('stmt-q').value.trim();render();};
    document.getElementById('stmt-reset').onclick=()=>{view.stmtQ='';render();};
    document.querySelectorAll('[data-paypal-date]').forEach(b=>b.onclick=()=>toast('调整日期与多平台同一操作。单平台对账单的起止日期在生成时确定'));
    document.querySelectorAll('[data-paypal-edit-fee]').forEach(b=>b.onclick=()=>openPaypalFee(b.dataset.paypalEditFee));
    document.querySelectorAll('[data-paypal-fee]').forEach(b=>b.onclick=()=>{view.paypalStatementId=b.dataset.paypalFee;render();});
    document.querySelectorAll('[data-paypal-confirm]').forEach(b=>b.onclick=()=>{const id=b.dataset.paypalConfirm;R.confirmPaypalStatement(state,id);view.paypalStatementId=id;toast('已确认。保证金和客户余额 USD 已写入余额表，并同步一笔垫资客户结算到 Fund');render();});
    document.querySelectorAll('[data-paypal-export]').forEach(b=>b.onclick=()=>exportMert(b.dataset.paypalExport));
    document.querySelectorAll('[data-paypal-rerun]').forEach(b=>b.onclick=()=>{const st=(state.paypalStatements||[]).find(x=>x.id===b.dataset.paypalRerun);if(st)R.computeMert(st);toast('已按 PayPal 对账单公式重算。未确认的客户余额 USD 不写入余额表');render();});
    document.querySelectorAll('[data-paypal-delete]').forEach(b=>b.onclick=()=>toast('演示原型不删除对账单，仅保留操作入口'));
    document.querySelectorAll('[data-paypal-refresh]').forEach(b=>b.onclick=render);
  }
  function renderStatements(){
    const tab=view.stmtTab==='single'?'single':'multi';
    if(tab==='single'){renderPaypalStatements();return;}
    const weekly=p=>R.customer(state,p.customer).book==='weekly';
    const ps=state.periods.filter(p=>weekly(p)&&(tab==='multi'||p.paypalGeneratedAt)&&(!view.period||p.id===view.period)&&(!view.stmtQ||[p.id,p.customer,R.customer(state,p.customer).name].join(' ').toLowerCase().includes(view.stmtQ.toLowerCase()))).slice().sort((a,b)=>a.start<b.start?1:a.start>b.start?-1:0);
    const rate=state.paypalRate||{};
    const tools=tab==='single'?`<button class="btn primary statement-create" id="stmt-generate">按周期自动生成 PayPal 对账单</button>`:`<button class="btn" id="cycle-config">周期配置</button><button class="btn primary statement-create" id="stmt-create">按店铺订单结算周期创建</button>`;
    const rateBar=tab==='single'?`<div class="paypal-rate-bar"><b>PayPal 汇率 ${esc(rate.rate||'—')} ${esc(rate.pair||'')}</b><span>来源：${esc(rate.source||'PayPal 后台自动获取')}</span><span>${rate.fetchedAt?esc(String(rate.fetchedAt).replace('T',' ').slice(0,19))+' UTC':''}</span><button class="btn" id="stmt-rate">重新获取</button></div>`:'';
    document.getElementById('content').innerHTML=`<div class="stmt-tabs" role="tablist"><button class="flow-tab ${tab==='multi'?'active':''}" id="tab-multi">多平台对账</button><button class="flow-tab ${tab==='single'?'active':''}" id="tab-single">单平台对账</button></div>${rateBar}<div class="panel statement-filter legacy-panel"><div class="statement-filter-row"><div><input id="stmt-q" value="${esc(view.stmtQ||'')}" placeholder="输入名称/ID 筛选"></div><div class="legacy-actions"><button class="btn primary" id="stmt-search">查询</button><button class="btn" id="stmt-reset">重置</button></div><div class="statement-tools">${tools}</div></div></div><div class="panel table-panel legacy-panel statement-list"><div class="table-wrap"><table><thead><tr><th>ID</th><th>客户</th><th>账期</th><th>状态</th><th>创建人</th><th>创建时间</th><th>操作</th></tr></thead><tbody>${ps.map((p,i)=>{const draft=p.status==='draft'||p.status==='reviewed',today=localToday(),current=p.start<=today&&today<=p.end;return `<tr class="${current?'is-current':''}"><td>${220+state.periods.indexOf(p)}</td><td>${esc(state.customers.find(c=>c.id===p.customer)?.name||p.customer)}</td><td>${periodRanges(p)}${current?'<span class="tag tag-amber">当前周期</span>':''}<span class="sub">Asia/Shanghai</span></td><td>${badge(p.status==='draft'?'已完成':'已完成')} ${draft?'<span class="tag tag-orange">草稿</span>':'<span class="tag tag-mint">已确认</span>'}</td><td>订单导入自动对账</td><td>2026-10-${String(Math.min(27,Math.max(1,27-i))).padStart(2,'0')} 14:19</td><td class="ops statement-ops"><button class="mini-btn" data-period-edit="${p.id}">调整日期</button>${draft?'<button class="mini-btn" data-fee="'+p.id+'">🛠 编辑费用</button><button class="mini-btn confirm" data-confirm="'+p.id+'">✓ 确认</button>':''}<button class="mini-btn primary" data-export="${p.id}">⇩ 导出</button><button class="mini-btn" data-fee="${p.id}">费用明细</button><button class="mini-btn" data-rerun="${p.id}">⟳ 重跑</button>${draft?'<button class="mini-btn danger" data-delete="'+p.id+'">删除</button>':''}<button class="mini-btn icon-btn" data-refresh="${p.id}" aria-label="刷新对账单">↻</button></td></tr>`;}).join('')||'<tr><td colspan="7" class="empty">暂无对账单</td></tr>'}</tbody></table></div></div>`;
    document.getElementById('stmt-search').onclick=()=>{view.stmtQ=document.getElementById('stmt-q').value.trim();render();};
    document.getElementById('stmt-reset').onclick=()=>{view.stmtQ='';view.period='';render();};
    document.getElementById('tab-multi').onclick=()=>{view.stmtTab='multi';render();};
    document.getElementById('tab-single').onclick=()=>{view.stmtTab='single';render();};
    const createBtn=document.getElementById('stmt-create'); if(createBtn) createBtn.onclick=()=>openPeriod();
    const cycleBtn=document.getElementById('cycle-config'); if(cycleBtn) cycleBtn.onclick=openCycleConfig;
    const genBtn=document.getElementById('stmt-generate'); if(genBtn) genBtn.onclick=()=>{const n=R.generatePaypalStatements(state);toast('已按周期生成 '+n+' 张 PayPal 对账单');render();};
    const rateBtn=document.getElementById('stmt-rate'); if(rateBtn) rateBtn.onclick=()=>{R.fetchPaypalRate(state);toast('已从 PayPal 后台重新获取汇率');render();};
    document.querySelectorAll('[data-period-edit]').forEach(b=>b.onclick=()=>{view.customer=R.period(state,b.dataset.periodEdit).customer;view.currency=R.customer(state,view.customer).currency;openPeriod(b.dataset.periodEdit);});
    document.querySelectorAll('[data-export]').forEach(b=>b.onclick=()=>{const p=R.period(state,b.dataset.export),x=R.calc(state,p.id);const rows=[['匹配金额',x.gross/100],['服务费',x.service/100],['当期保证金',(-x.reserve)/100],['本期结算余额',x.total/100]];if(view.stmtTab==='single'){const rate=state.paypalRate||{};rows.unshift(['PayPal汇率',rate.rate||''],['汇率来源',rate.source||'PayPal 后台自动获取']);}exportRows(rows,['项目','金额']);});
    document.querySelectorAll('[data-fee]').forEach(b=>b.onclick=()=>openStatement(b.dataset.fee));
    document.querySelectorAll('[data-confirm]').forEach(b=>b.onclick=()=>{try{const p=R.period(state,b.dataset.confirm);if(p.status==='draft')R.review(state,p.id);openConfirm(p.id);}catch(e){toast(e.message);}});
    document.querySelectorAll('[data-refresh]').forEach(b=>b.onclick=render);
    document.querySelectorAll('[data-rerun]').forEach(b=>b.onclick=()=>{R.calc(state,b.dataset.rerun);toast(view.stmtTab==='single'?'已重新跑 PayPal 对账任务；已确认周期保持锁定':'已重新计算当前对账单；已确认周期保持锁定');});
    document.querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>toast('演示原型不删除对账单，仅保留操作入口'));
  }
  function renderOrders(){
    const f=view.orderFilters||{};
    const all=state.orders.filter(o=>R.customer(state,o.customer).book!=='excel');
    const rows=all.filter(o=>{
      const c=R.customer(state,o.customer), num=(o.id.match(/\d+$/)||[''])[0], shop=String(o.store||'');
      return (!f.customer||[o.customer,c.name].join(' ').toLowerCase().includes(f.customer.toLowerCase()))
        &&(!f.period||((p)=>{return p&&[p.id,p.start,p.end,`${p.start} ~ ${p.end}`].join(' ').includes(f.period);})(orderPeriod(o)))
        &&(!f.store||shop.toLowerCase().includes(f.store.toLowerCase()))
        &&(!f.shopify||String(o.shopifyId||'').toLowerCase().includes(f.shopify.toLowerCase()))
        &&(!f.ref||o.refs.join(' ').toLowerCase().includes(f.ref.toLowerCase()))
        &&(!f.amount||Number(o.amount/100)===Number(f.amount))
        &&(!f.from||o.date>=f.from)&&(!f.to||o.date<=f.to);
    });
        document.getElementById('content').innerHTML=`<div class="panel legacy-panel orders-filter"><div class="legacy-title"><span class="page-icon">店</span><b>店铺订单明细</b></div><div class="orders-grid"><div><label>客户</label><input id="order-customer" placeholder="输入名称/ID筛选" value="${esc(f.customer||'')}"></div><div><label>结算周期</label><input id="order-period" placeholder="搜索结算周期" value="${esc(f.period||'')}"></div><div><label>店铺名（模糊）</label><input id="order-store" placeholder="输入店铺关键词" value="${esc(f.store||'')}"></div><div><label>Shopify Id（模糊）</label><input id="order-shopify" placeholder="订单 id，支持部分匹配" value="${esc(f.shopify||'')}"></div><div><label>Payment Refs（模糊）</label><input id="order-ref" placeholder="匹配 payment_refs 拼接文本" value="${esc(f.ref||'')}"></div><div><label>金额（精确）</label><input id="order-amount" placeholder="如 999.00" value="${esc(f.amount||'')}"></div><div><label>开始日期</label><input id="order-from" type="date" value="${f.from||'2026-10-01'}"></div><div><label>结束日期</label><input id="order-to" type="date" value="${f.to||'2026-10-31'}"></div><div><label>时区</label><select><option>UTC+8 北京/上海</option><option>UTC</option></select></div></div><div class="legacy-actions"><button class="btn primary" id="order-search">查询</button><button class="btn" id="order-reset">重置</button><button class="btn" id="order-export">导出 Excel</button><button class="btn" id="sync-orders">同步订单明细</button></div><div class="sync-line upload-line">手动上传完成：新增 ${(state.lastUpload||{added:0}).added} 笔，导入失败 <span class="${(state.lastUpload?.failed||0)?'red':''}">${state.lastUpload?.failed||0}</span> 笔</div></div><div class="panel table-panel legacy-panel orders-table"><div class="table-wrap"><table><thead><tr><th>ID</th><th>Shopify Id</th><th>客户</th><th>店铺名</th><th>编号</th><th>支付时间</th><th>币种</th><th>金额</th><th>Payment Refs</th><th>对账周期</th><th>操作</th></tr></thead><tbody>${rows.map((o,i)=>{const c=R.customer(state,o.customer),num=(o.id.match(/\d+$/)||[String(i+1)])[0],shopify=o.shopifyId||String(8565378023762+i*10037),p=orderPeriod(o);return `<tr><td>${85401-i}</td><td class="mono">${shopify}</td><td>${esc(c.name)}</td><td>${esc(o.store)}</td><td>${num}</td><td>${o.date} 02:59</td><td>${o.currency}</td><td class="money">${(o.amount/100).toFixed(2)}</td><td class="mono">${esc(o.refs[0]||'—')}</td><td>${p?`${p.start} ~ ${p.end}`:'—'}${o.override?'<span class="sub">人工改期</span>':''}</td><td class="ops">${(p&&!R.editable(p))?'<button class="link" disabled>已锁定</button>':'<button class="link" data-adjust-order="'+o.id+'">调整周期</button>'}</td></tr>`;}).join('')||'<tr><td colspan="11" class="empty">暂无订单</td></tr>'}</tbody></table></div></div>`;
    document.getElementById('order-search').onclick=()=>{view.orderFilters={customer:document.getElementById('order-customer').value,period:document.getElementById('order-period').value,store:document.getElementById('order-store').value,shopify:document.getElementById('order-shopify').value,ref:document.getElementById('order-ref').value,amount:document.getElementById('order-amount').value,from:document.getElementById('order-from').value,to:document.getElementById('order-to').value};render();};
    document.getElementById('order-reset').onclick=()=>{view.orderFilters={};render();};
    document.getElementById('order-export').onclick=()=>exportTable('.orders-table table');
    document.getElementById('sync-orders').onclick=()=>openSyncOrders();
    document.querySelectorAll('[data-adjust-order]').forEach(b=>b.onclick=()=>openMoveOrder(b.dataset.adjustOrder));
  }
  function renderCustomers(){
    document.getElementById('content').innerHTML=`<div class="panel table-panel legacy-panel customer-panel"><div class="table-head"><b>客户管理</b><button class="btn primary" id="new-customer">+ 新增客户</button></div><div class="table-wrap"><table><thead><tr><th>ID</th><th>客户名称</th><th>服务费率%</th><th>保证金比例%</th><th>业务组</th><th>目标提现币种</th><th>保证金上限</th><th>创建时间</th><th>操作</th></tr></thead><tbody>${state.customers.map((c,i)=>`<tr><td>${i+1}</td><td>${esc(c.name)}</td><td><span class="tag tag-orange">${(c.service/100).toFixed(1)}</span></td><td><span class="tag tag-orange">${(c.reserve/100).toFixed(0)}</span></td><td><span class="tag tag-gray">示例业务组</span></td><td><span class="tag tag-blue">${c.currency}</span></td><td><span class="tag ${i===2?'tag-mint':'tag-none'}">${i===2?'50000':'不限制'}</span></td><td>2026-10-${String(13+i).padStart(2,'0')} 14:${String(34+i).padStart(2,'0')}</td><td class="ops customer-ops"><button class="mini-btn" data-shop="${c.id}">查看店铺</button><button class="mini-btn primary" data-config="${c.id}">编辑</button><button class="mini-btn danger" data-delete="${c.id}">删除</button></td></tr>`).join('')}</tbody></table></div></div>`;
    document.getElementById('new-customer').onclick=openCustomer;
    document.querySelectorAll('[data-shop]').forEach(b=>b.onclick=()=>{view.customer=b.dataset.shop;view.currency=R.customer(state,view.customer).currency;nav('orders');});
    document.querySelectorAll('[data-config]').forEach(b=>b.onclick=()=>{view.customer=b.dataset.config;view.currency=R.customer(state,view.customer).currency;openConfig();});
    document.querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>toast('演示原型不删除客户，仅保留操作入口'));
  }
  function renderFund(){const c=customer(), accts=state.accounts.filter(a=>a.customer===c.id);document.getElementById('content').innerHTML=`<div class="page-head"><div><h1>Fund 联动</h1><p>Fund 是资金账户余额、调拨和手动调整的账本来源；垫资对账系统只接收同步结果并触发客户余额入账请求。</p></div><div class="head-actions"><button class="btn" id="mirror">回传余额快照</button><button class="btn" id="opening">维护期初余额</button><button class="btn primary" id="operation">发起调拨 / 手动调整</button></div></div><div class="panel"><div class="notice">${icon('!')} 只有飞书审批通过并且 Fund 执行成功，才会改变账户余额。失败或待执行记录不计入余额。</div><div class="table-wrap"><table><thead><tr><th>资金账户</th><th>平台</th><th>币种</th><th>期初余额</th><th>Fund 账面余额</th><th>渠道余额</th><th>冻结金额</th><th>最近同步</th><th>操作</th></tr></thead><tbody>${accts.map(a=>`<tr><td><b>${a.id}</b><span class="sub">${c.name}</span></td><td>${a.channel}</td><td>${a.currency}</td><td>${a.opening===null?badge('未设置'):money(a.opening,a.currency)}<span class="sub">${a.openingAt||''}</span></td><td class="money">${a.opening===null?'待设置':money(R.fundBalance(state,a.id),a.currency)}</td><td class="money">${money(a.channelBalance,a.currency)}</td><td class="money">${money(a.frozen,a.currency)}</td><td>${a.channelAt}</td><td><button class="link" data-account="${a.id}">账户流水</button></td></tr>`).join('')}</tbody></table></div></div><div class="panel table-panel"><div class="table-head"><b>审批与执行记录</b><span class="sub">调拨 / 手动调整</span></div><div class="table-wrap"><table><thead><tr><th>申请单号</th><th>类型</th><th>金额</th><th>审批</th><th>执行</th><th>回传</th><th>操作</th></tr></thead><tbody>${state.operations.filter(o=>state.accounts.some(a=>a.id===o.source&&a.customer===c.id)).map(o=>`<tr><td class="mono">${o.id}</td><td>${o.type==='transfer'?'跨账户调拨':'手动调整'}</td><td class="money">${money(o.amount,c.currency)}</td><td>${badge(o.approval)}</td><td>${badge(o.execution)}</td><td>${badge(o.callback)}</td><td class="ops">${o.approval==='审批中'?`<button class="link" data-approve="${o.id}">模拟审批通过</button>`:''}${o.approval==='已通过'&&o.execution!=='执行成功'?`<button class="link" data-execute="${o.id}">模拟 Fund 执行</button>`:''}</td></tr>`).join('')||`<tr><td colspan="7" class="empty">暂无调拨或调额记录</td></tr>`}</tbody></table></div></div>`;document.getElementById('mirror').onclick=()=>{R.mirror(state);toast('余额快照已回传');render();};document.getElementById('opening').onclick=()=>openOpening();document.getElementById('operation').onclick=()=>openOperation();document.querySelectorAll('[data-approve]').forEach(b=>b.onclick=()=>{R.approve(state,b.dataset.approve,true);toast('已模拟飞书审批通过，等待 Fund 执行');render();});document.querySelectorAll('[data-execute]').forEach(b=>b.onclick=()=>{try{toast(R.execute(state,b.dataset.execute));render();}catch(e){toast(e.message);}});document.querySelectorAll('[data-account]').forEach(b=>b.onclick=()=>{view.account=b.dataset.account;view.page='flows';view.q=b.dataset.account;render();});}
  function openPeriod(id){const p=id?R.period(state,id):null;if(p&&!R.editable(p)){openCorrection(id);return;}modal={type:'period',id:id||'',start:p?.start||R.addDays(state.periods.filter(p=>p.customer===view.customer).map(p=>p.end).sort().at(-1),1),end:p?.end||R.addDays(state.periods.filter(p=>p.customer===view.customer).map(p=>p.end).sort().at(-1),customer().days),reason:''};renderModal();}
  function openConfig(){const c=customer();modal={type:'config',days:c.days,service:c.service/100,reserve:c.reserve/100};renderModal();}
  function openCustomer(){showDialog('新增客户','<p class="modal-note">当前原型保留新增客户入口，客户主数据仍由 Fund/客户管理维护。</p>','<button class="btn primary" id="customer-save">保存</button>');document.getElementById('customer-save').onclick=()=>{closeModal();toast('新增客户入口已保留，演示不写入主数据');};}
  function openConfirm(id){modal={type:'confirm',id,reference:''};renderModal();}
  function openMove(id){const f=state.flows.find(x=>x.id===id);modal={type:'move',id,target:f.period,reason:''};renderModal();}
  function openMoveOrder(id){const o=state.orders.find(x=>x.id===id),p=orderPeriod(o);modal={type:'move-order',id,target:p?.id||'',reason:''};renderModal();}
  function localToday(){const d=new Date(),local=new Date(d.getTime()-d.getTimezoneOffset()*60000);return local.toISOString().slice(0,10);}
  function buildCycleRows(customerId){
    const c=R.customer(state,customerId),days=c.days,today=localToday();
    const all=state.periods.filter(p=>p.customer===customerId).sort((a,b)=>a.start<b.start?-1:a.start>b.start?1:0);
    const pack=p=>({id:p.id||'',start:p.start,end:p.end,status:p.status||'draft',manual:false});
    let current=all.find(p=>p.start<=today&&today<=p.end);
    if(!current){const prev=[...all].reverse().find(p=>p.end<today);const start=prev?R.addDays(prev.end,1):today;const end=R.addDays(start,days-1);current=all.find(p=>p.start<=end&&p.end>=start)||{start,end,status:'draft'};}
    const before=all.filter(p=>p!==current&&p.end<current.start).slice(-3);
    while(before.length<3){const next=before[0]||current;const end=R.addDays(next.start,-1);const start=R.addDays(end,-(days-1));const found=all.find(p=>p!==current&&!before.includes(p)&&p.start<=end&&p.end>=start);before.unshift(found||{start,end,status:'draft'});}
    const after=[];
    while(after.length<3){const prev=after.at(-1)||current;const start=R.addDays(prev.end,1);const end=R.addDays(start,days-1);const found=all.find(p=>p!==current&&!after.includes(p)&&p.start<=end&&p.end>=start);after.push(found||{start,end,status:'draft'});}
    return [...before,current,...after].map(pack);
  }
  function refreshCycleEditor(changedIndex){
    const days=Number(document.getElementById('m-days').value);
    const read=(id,fallback)=>{const el=document.getElementById(id);return el?el.value:fallback;};
    modal.rows.forEach((r,i)=>{
      if(!R.editable({status:r.status})) return;
      r.start=read('ps-'+i,r.start); r.end=read('pe-'+i,r.end);
    });
    if(changedIndex!=null) modal.rows[changedIndex].manual=true;
    if(modal.rows.some(r=>r.manual)&&Number.isInteger(days)&&days>=1){
      for(let i=1;i<modal.rows.length;i++){
        const row=modal.rows[i];
        if(row.manual||!R.editable({status:row.status})) continue;
        if(!modal.rows.slice(0,i).some(r=>r.manual)) continue;
        const prev=modal.rows[i-1];
        if(!/^\d{4}-\d{2}-\d{2}$/.test(prev.end)) continue;
        row.start=R.addDays(prev.end,1);row.end=R.addDays(row.start,days-1);
        document.getElementById('ps-'+i).value=row.start;document.getElementById('pe-'+i).value=row.end;
      }
    }
    const hidden=state.periods.filter(p=>p.customer===modal.customer&&!modal.rows.some(r=>r.id&&r.id===p.id));
    const all=[...modal.rows.map((r,i)=>({...r,i})),...hidden.map(p=>({start:p.start,end:p.end,i:-1}))];
    const bad=new Set();let overlap=false,invalid=false;
    modal.rows.forEach(r=>{if(r.start&&r.end&&r.start>r.end) invalid=true;});
    for(let a=0;a<all.length;a++) for(let b=a+1;b<all.length;b++){
      const x=all[a],y=all[b];
      if(!x.start||!x.end||!y.start||!y.end||x.start>x.end||y.start>y.end) continue;
      if(x.start<=y.end&&y.start<=x.end){overlap=true;if(x.i>=0)bad.add(x.i);if(y.i>=0)bad.add(y.i);}
    }
    const today=localToday();
    modal.rows.forEach((r,i)=>{
      const periodBad=bad.has(i)||(!!r.start&&!!r.end&&r.start>r.end);
      ['ps-','pe-'].forEach(prefix=>{const el=document.getElementById(prefix+i);if(el)el.classList.toggle('bad',periodBad);});
      const tr=document.getElementById('cycle-row-'+i);
      const on=!!(r.start&&r.end&&r.start<=r.end&&r.start<=today&&today<=r.end);
      if(tr) tr.classList.toggle('cycle-current', on);
    });
    const err=document.getElementById('cycle-error');
    err.hidden=!(overlap||invalid);
    err.textContent=overlap?'周期起止与其他周期有重合':invalid?'结束日期不能早于开始日期':'';
    const save=document.getElementById('save');
    save.disabled=overlap||invalid||!Number.isInteger(days)||days<1||days>90||modal.rows.some(r=>!r.start||!r.end);
  }
  function openCycleConfig(){const current=state.customers.find(c=>c.id===view.customer&&c.book==='weekly')||state.customers.find(c=>c.book==='weekly');modal={type:'cycle-config',customer:current.id,rows:null};renderModal();}
  function openSyncFlows(){
    const customerId=view.customer||state.customers[0].id;
    const channel=view.channel||'PayPal';
    const periods=state.periods.filter(p=>p.customer===customerId).slice().sort((a,b)=>a.start<b.start?1:a.start>b.start?-1:0);
    const picked=periods.find(p=>R.editable(p))||periods[0];
    modal={type:'sync-flows',customer:customerId,channel,periodId:picked?.id||'',start:picked?.start||'',end:picked?.end||''};
    renderModal();
  }
  function openSyncOrders(){
    const customerId=view.customer||state.customers[0].id;
    const periods=state.periods.filter(p=>p.customer===customerId).slice().sort((a,b)=>a.start<b.start?1:a.start>b.start?-1:0);
    const picked=periods.find(p=>R.editable(p))||periods[0];
    modal={type:'sync-orders',customer:customerId,periodId:picked?.id||'',start:picked?.start||'',end:picked?.end||''};
    renderModal();
  }
  function openFlow(id){const f=state.flows.find(x=>x.id===id);modal={type:'flow',flow:f};renderModal();}
  function openStatement(id){const p=R.period(state,id);modal={type:'statement',id};renderModal();}
  const paypalFeeFields=[['revenue','paypal实收资金',12845000],['hold','准备金冻结',2569000],['fulfill','代发结算金额',4820000],['ad','广告结算金额',1635000],['settled','已结算金额',9108000],['priorRelease','前期已释放保证金',420000],['currentRelease','本期释放保证金',150000]];
  function paypalFeeCents(st,key,fallback,period){
    if(st.feeEdits&&Number.isSafeInteger(st.feeEdits[key])) return st.feeEdits[key];
    if(key==='currentRelease'&&period&&Number.isSafeInteger(period.reserveRelease)) return period.reserveRelease;
    return fallback;
  }
  function singleFeePeriod(st){const periods=state.periods.filter(p=>p.customer===st.customer);return periods.find(p=>p.start<=st.end&&p.end>=st.start)||periods.find(p=>R.editable(p))||periods[0]||null;}
  function openPaypalFee(id){const st=(state.paypalStatements||[]).find(x=>x.id===id);if(!st)return;modal={type:'paypal-fee',id:st.id};renderModal();}
  function openOpening(){const a=state.accounts.find(a=>a.customer===view.customer&&a.opening===null)||state.accounts.find(a=>a.customer===view.customer);modal={type:'opening',account:a?.id||'',amount:'',date:'2026-09-01',reason:''};renderModal();}
  function openOperation(){const accts=state.accounts.filter(a=>a.customer===view.customer);modal={type:'operation',op:'transfer',source:accts[0]?.id||'',target:accts[1]?.id||accts[0]?.id||'',amount:'',reason:''};renderModal();}
  function closeModal(){modal=null;overlay.innerHTML='';}
  function field(id,label,value,type='text',extra=''){return `<label>${label}<input id="${id}" type="${type}" value="${esc(value??'')}" ${extra}></label>`;}
  function renderModal(){if(!modal){overlay.innerHTML='';return;}let body='';
    if(modal.type==='paypal-reconcile'){const options=state.customers.filter(c=>c.book!=='excel').map(c=>`<option value="${c.id}" ${c.id===modal.customer?'selected':''}>${esc(c.name)} · ${c.id}</option>`).join('');body=`<h3>PayPal 对账<button id="x">×</button></h3><div class="modal-body"><label>客户<select id="m-customer">${options}</select></label>${field('m-start','开始日期',modal.start,'date')}${field('m-end','结束日期',modal.end,'date')}<p class="hint">生成后出现在对账管理的单平台对账，创建人是自动创建对账任务。未点确认前，客户余额 USD 不写入余额表。</p></div><div class="modal-foot"><button class="btn" id="cancel">取消</button><button class="btn primary" id="save">生成对账单</button></div>`;}
    else if(modal.type==='period') body=`<h3>${modal.id?'调整对账周期':'新建对账周期'}<button id="x">×</button></h3><div class="modal-body"><div class="modal-note">周期调整会重算受影响余额。已确认周期不能直接覆盖，请在对账管理提交更正申请。</div>${field('m-start','开始日期',modal.start,'date')}${field('m-end','结束日期',modal.end,'date')}${field('m-reason','调整原因',modal.reason)}${modal.id?'':`<p class="hint">默认配置：${customer().days} 天（可在客户管理调整）</p>`}</div><div class="modal-foot"><button class="btn" id="cancel">取消</button><button class="btn primary" id="save">保存</button></div>`;
    if(modal.type==='config') body=`<h3>客户对账参数<button id="x">×</button></h3><div class="modal-body">${field('m-days','默认对账周期（天）',modal.days,'number','min="1" max="90"')}${field('m-service','服务费率（%）',modal.service,'number','step="0.01" min="0" max="100"')}${field('m-reserve','保证金比例（%）',modal.reserve,'number','step="0.01" min="0" max="100"')}<p class="hint">新生成的对账周期按这个天数切分。已生成周期的起止日期在对账管理的「周期配置」里调整，历史费率快照不变。</p></div><div class="modal-foot"><button class="btn" id="cancel">取消</button><button class="btn primary" id="save">保存</button></div>`;
    if(modal.type==='cycle-config'){const c=R.customer(state,modal.customer);if(!modal.rows)modal.rows=buildCycleRows(c.id);const today=localToday();const rowsHtml=modal.rows.map((r,i)=>{const open=R.editable({status:r.status});const now=r.start<=today&&today<=r.end;return `<tr id="cycle-row-${i}" class="${now?'cycle-current':''}"><td><input id="ps-${i}" type="date" value="${r.start}" ${open?'':'disabled'}></td><td><input id="pe-${i}" type="date" value="${r.end}" ${open?'':'disabled'}></td></tr>`;}).join('');body=`<h3>对账周期配置<button id="x">×</button></h3><div class="modal-body"><label>客户<div class="balance-search-box cycle-customer"><input id="m-customer" placeholder="输入客户名称或客户 ID" value="${esc(c.name)}" autocomplete="off"><div id="cycle-suggest" class="balance-suggest" hidden></div></div></label>${field('m-days','默认对账周期（天）',c.days,'number','min="1" max="90"')}<div class="table-wrap cycle-wrap"><table class="cycle-table"><thead><tr><th>周期开始</th><th>周期结束</th></tr></thead><tbody>${rowsHtml}</tbody></table></div><p id="cycle-error" class="cycle-error" hidden></p></div><div class="modal-foot"><button class="btn" id="cancel">取消</button><button class="btn primary" id="save">保存</button></div>`;}
    if(modal.type==='move-order'){const o=state.orders.find(x=>x.id===modal.id),current=orderPeriod(o),options=state.periods.filter(p=>p.customer===o.customer&&p.currency===o.currency&&R.editable(p));body=`<h3>调整订单对账周期<button id="x">×</button></h3><div class="modal-body"><div class="detail"><b>${esc(o.id)}</b><span>${esc(o.store)} · ${money(o.amount,o.currency)} · 当前 ${current?`${current.start} ~ ${current.end}`:'未归属'}</span></div>${options.length?`<label>目标周期<select id="m-target">${options.map(p=>`<option value="${p.id}" ${p.id===modal.target?'selected':''}>${p.start} ~ ${p.end}</option>`).join('')}</select></label>${field('m-reason','调整原因',modal.reason)}`:'<p class="hint">没有可调整的未确认周期。已确认或已入账的周期请走更正。</p>'}</div><div class="modal-foot"><button class="btn" id="cancel">取消</button><button class="btn primary" id="save" ${options.length?'':'disabled'}>保存改期</button></div>`;}
    if(modal.type==='confirm') body=`<h3>登记客户确认<button id="x">×</button></h3><div class="modal-body"><div class="confirm-box">登记确认后，本期结算增量会立即加入 Fund 垫资钱包。金额可正可负。调拨和调额仍在 Fund 里处理。</div>${field('m-ref','客户确认凭据 / 记录编号',modal.reference)}</div><div class="modal-foot"><button class="btn" id="cancel">取消</button><button class="btn primary" id="save">登记确认</button></div>`;
    if(modal.type==='move'){const f=state.flows.find(x=>x.id===modal.id),current=state.periods.find(p=>p.id===f.period),options=state.periods.filter(p=>p.customer===f.customer&&p.currency===f.currency&&R.editable(p));body=`<h3>调整流水对账周期<button id="x">×</button></h3><div class="modal-body"><div class="detail"><b>${esc(f.bill||f.id)}</b><span>${esc(f.channel)} · ${money(f.amount,f.currency)} · 当前 ${current?`${current.start} ~ ${current.end}`:'未归属'}</span></div>${options.length?`<label>目标周期<select id="m-target">${options.map(p=>`<option value="${p.id}" ${p.id===modal.target?'selected':''}>${p.start} ~ ${p.end}</option>`).join('')}</select></label>${field('m-reason','调整原因',modal.reason)}<p class="hint">改期后，这条流水只和同一对账周期里的订单按单号或 reference 匹配。</p>`:'<p class="hint">没有可调整的未确认周期。已确认或已入账的周期请走更正。</p>'}</div><div class="modal-foot"><button class="btn" id="cancel">取消</button><button class="btn primary" id="save" ${options.length?'':'disabled'}>保存改期</button></div>`;}
    if(modal.type==='flow'){const f=modal.flow,p=state.periods.find(p=>p.id===f.period),c=state.customers.find(x=>x.id===f.customer);body=`<h3>渠道流水详情<button id="x">×</button></h3><div class="modal-body"><dl class="detail-grid">${[['客户 ID',f.customer],['客户名称',c?.name||f.customer],['Fund 流水 ID',f.id],['平台',f.channel],['资金账户',f.account],['Event ID',f.eventId],['账单号',f.bill],['类型',f.type],['金额',money(f.amount,f.currency)],['手续费',money(f.fee,f.currency)],['原始周期',f.originalPeriod],['当前周期',p?`${p.start} ~ ${p.end}`:'—'],['来源',f.source],['匹配状态',R.flowStatus(state,f)]].map(([a,b])=>`<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></div><div class="modal-foot"><button class="btn primary" id="cancel">关闭</button></div>`;}
    if(modal.type==='transfer-export') body=`<h3>导出资金调拨明细<button id="x">×</button></h3><div class="modal-body">${field('m-start','开始日期',modal.start,'date')}${field('m-end','结束日期',modal.end,'date')}</div><div class="modal-foot"><button class="btn" id="cancel">取消</button><button class="btn primary" id="save">确认导出</button></div>`;
    if(modal.type==='paypal-fee'){const st=(state.paypalStatements||[]).find(x=>x.id===modal.id);const p=singleFeePeriod(st);const x=p?R.calc(state,p.id):null;const grid=x?[['匹配金额',money(x.gross,p.currency)],['退款',money(x.refund,p.currency)],['拒付 / 追回',money(x.dispute,p.currency)],['渠道手续费',money(x.fee,p.currency)],['服务费',money(x.service,p.currency)],['保证金',money(x.reserve,p.currency)],['人工调整',money(x.manual,p.currency)],['本期结算余额',money(x.total,p.currency)]].map(([a,b])=>`<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join(''):'';const edits=paypalFeeFields.map(([key,label,fallback])=>`<label class="fee-edit-row">${label}<span class="fee-money"><input id="pf-${key}" inputmode="decimal" value="${esc((paypalFeeCents(st,key,fallback,p)/100).toFixed(2))}"><span>USD</span></span></label>`).join('');const extra=p&&R.editable(p)?`<h4>增加额外费用或调整</h4><label>资金账户<select id="m-account">${Object.keys(x.byAccount).map(id=>`<option value="${id}">${id}</option>`).join('')}</select></label>${field('m-amount','金额（可正可负）','')}${field('m-reason','原因','')}`:'';body=`<h3>编辑费用 · ${esc(st.start)} ~ ${esc(st.end)}<button id="x">×</button></h3><div class="modal-body">${grid?`<dl class="detail-grid">${grid}</dl>`:''}<div class="fee-edit-list">${edits}</div>${p?`<div class="modal-note">服务费和保证金按客户配置计算；历史周期使用自身费率快照。</div>`:''}${extra}</div><div class="modal-foot"><button class="btn" id="cancel">取消</button><button class="btn primary" id="save">保存调整</button></div>`;}
    if(modal.type==='statement'){const p=R.period(state,modal.id),x=R.calc(state,p.id);const releaseValue=Number.isSafeInteger(p.reserveRelease)?(p.reserveRelease/100).toFixed(2):'';body=`<h3>费用明细 · ${p.start} ~ ${p.end}<button id="x">×</button></h3><div class="modal-body"><dl class="detail-grid">${[['匹配金额',money(x.gross,p.currency)],['退款',money(x.refund,p.currency)],['拒付 / 追回',money(x.dispute,p.currency)],['渠道手续费',money(x.fee,p.currency)],['服务费',money(x.service,p.currency)],['保证金',money(x.reserve,p.currency)],['人工调整',money(x.manual,p.currency)],['本期结算余额',money(x.total,p.currency)]].map(([a,b])=>`<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}<div class="fee-release"><dt>保证金释放</dt><dd class="fee-money"><input id="m-reserve-release" inputmode="decimal" placeholder="0.00" value="${esc(releaseValue)}"><span>${esc(p.currency)}</span></dd></div></dl><div class="modal-note">服务费和保证金按客户配置计算；历史周期使用自身费率快照。</div><h4>增加额外费用或调整</h4><label>资金账户<select id="m-account">${Object.keys(x.byAccount).map(id=>`<option value="${id}">${id}</option>`).join('')}</select></label>${field('m-amount','金额（可正可负）','')}${field('m-reason','原因','')}<h4>保证金释放</h4><label>方向<select id="m-reserve-dir"><option value="add">增加</option><option value="sub">减少</option></select></label>${field('m-reserve-amount','金额','')}${field('m-reserve-reason','调整原因','')}<p class="hint">保存后只是待确认，不计入保证金余额。多平台和单平台都要在对账管理点确认，这一笔才计入。确认后：本期保证金余额 = 上一期保证金余额 + 当期保证金 ± 保证金释放。</p><ul class="reserve-pending">${(p.reserveAdjustments||[]).map(a=>`<li>${a.posted?'已确认':'待确认'} · ${a.direction==='sub'?'减少':'增加'} ${money(a.amount,p.currency)} · ${esc(a.reason)}</li>`).join('')||'<li>暂无保证金释放</li>'}</ul></div><div class="modal-foot"><button class="btn" id="cancel">关闭</button><button class="btn primary" id="save">保存调整</button></div>`;}
    if(modal.type==='opening'){const accts=state.accounts.filter(a=>a.customer===view.customer);body=`<h3>维护账户期初余额<button id="x">×</button></h3><div class="modal-body"><label>资金账户<select id="m-account">${accts.map(a=>`<option value="${a.id}" ${a.id===modal.account?'selected':''}>${a.id} · ${a.channel} · ${a.currency}</option>`).join('')}</select></label>${field('m-amount','期初余额','')}${field('m-date','期初基准日',modal.date,'date')}${field('m-reason','余额依据',modal.reason)}<p class="hint">已生效期初不能覆盖，后续更正走 Fund 审批调额。</p></div><div class="modal-foot"><button class="btn" id="cancel">取消</button><button class="btn primary" id="save">提交期初</button></div>`;}
    if(modal.type==='operation'){const accts=state.accounts.filter(a=>a.customer===view.customer);body=`<h3>发起 Fund 资金操作<button id="x">×</button></h3><div class="modal-body"><label>操作类型<select id="m-op"><option value="transfer">跨账户资金调拨</option><option value="adjust">单账户手动调整</option></select></label><label>来源账户<select id="m-source">${accts.map(a=>`<option value="${a.id}">${a.id} · ${a.channel}</option>`).join('')}</select></label><label id="target-wrap">目标账户<select id="m-target">${accts.map(a=>`<option value="${a.id}" ${a.id===modal.target?'selected':''}>${a.id} · ${a.channel}</option>`).join('')}</select></label>${field('m-amount','金额','')}${field('m-reason','申请原因',modal.reason)}<p class="hint">提交后进入飞书审批。审批通过不等于资金已入账。执行成功后，Fund 余额和垫资对账余额表一起变动。未执行不计入。</p></div><div class="modal-foot"><button class="btn" id="cancel">取消</button><button class="btn primary" id="save">提交审批</button></div>`;}
    if(modal.type==='sync-flows'){const channels=[['PayPal','PayPal'],['Airwallex','Airwallex'],['Oceanpayment','Oceanpayment'],['ShopifyPayments','ShopifyPayments']];const periods=state.periods.filter(p=>p.customer===modal.customer).slice().sort((a,b)=>a.start<b.start?1:a.start>b.start?-1:0);const slash=d=>String(d||'').replace(/-/g,'/');const options=periods.map(p=>`<option value="${p.id}" ${p.id===modal.periodId?'selected':''}>${slash(p.start)}–${slash(p.end)}${R.editable(p)?'':'（已对账）'}</option>`).join('');body=`<h3>手动同步渠道流水<button id="x">×</button></h3><div class="modal-body"><label>客户<select id="sync-customer">${state.customers.map(c=>`<option value="${c.id}" ${c.id===modal.customer?'selected':''}>${esc(c.name)}</option>`).join('')}</select></label><label>渠道<select id="sync-channel">${channels.map(([v,t])=>`<option value="${v}" ${modal.channel===v?'selected':''}>${t}</option>`).join('')}</select></label>${field('sync-start','流水开始时间',modal.start,'date')}${field('sync-end','流水结束时间',modal.end,'date')}<label>结算周期<select id="sync-period">${options||'<option value="">该客户还没有结算周期</option>'}</select></label><p class="hint">开始同步后，时间范围内的流水记入所选结算周期。已有流水号不会重复写入。</p></div><div class="modal-foot"><button class="btn" id="cancel">取消</button><button class="btn primary" id="save" ${options?'':'disabled'}>开始同步</button></div>`;}
    if(modal.type==='sync-orders'){const periods=state.periods.filter(p=>p.customer===modal.customer).slice().sort((a,b)=>a.start<b.start?1:a.start>b.start?-1:0);const slash=d=>String(d||'').replace(/-/g,'/');const options=periods.map(p=>`<option value="${p.id}" ${p.id===modal.periodId?'selected':''}>${slash(p.start)}–${slash(p.end)}${R.editable(p)?'':'（已对账）'}</option>`).join('');body=`<h3>同步订单明细<button id="x">×</button></h3><div class="modal-body"><label>客户<select id="sync-order-customer">${state.customers.map(c=>`<option value="${c.id}" ${c.id===modal.customer?'selected':''}>${esc(c.name)}</option>`).join('')}</select></label>${field('sync-order-start','订单开始时间',modal.start,'date')}${field('sync-order-end','订单结束时间',modal.end,'date')}<label>结算周期<select id="sync-order-period">${options||'<option value="">该客户还没有结算周期</option>'}</select></label><p class="hint">开始同步后，时间范围内的订单记入所选结算周期。已有订单号不会重复写入。</p></div><div class="modal-foot"><button class="btn" id="cancel">取消</button><button class="btn primary" id="save" ${options?'':'disabled'}>开始同步</button></div>`;}
    overlay.innerHTML=`<div class="modal-mask"><section class="modal${modal.type==='cycle-config'?' cycle-modal':''}" role="dialog" aria-modal="true" aria-label="操作详情">${body}</section></div>`;document.getElementById('x').onclick=closeModal;document.getElementById('cancel').onclick=closeModal;document.getElementById('x').focus();const save=document.getElementById('save');if(save)save.onclick=()=>submitModal();if(modal.type==='statement'&&!R.editable(R.period(state,modal.id))){save.disabled=true;save.textContent='已确认，修改需提交更正申请';}if(modal.type==='period'&&!modal.id){document.getElementById('m-start').onchange=e=>{if(e.target.value)document.getElementById('m-end').value=R.addDays(e.target.value,customer().days-1);};}
    if(modal.type==='cycle-config'){const input=document.getElementById('m-customer'),box=document.getElementById('cycle-suggest');const paint=()=>{const hits=balanceSuggest(input.value).filter(x=>x.book!=='excel'&&x.book!=='single');box.innerHTML=hits.map(x=>`<button type="button" data-cycle-pick="${x.id}">${esc(x.name)}<span>${esc(x.id)}</span></button>`).join('')||'<div class="empty">没有匹配的客户</div>';box.hidden=false;};input.onfocus=paint;input.oninput=paint;box.onclick=e=>{const b=e.target.closest('[data-cycle-pick]');if(!b)return;const picked=R.customer(state,b.dataset.cyclePick);modal.customer=picked.id;view.customer=picked.id;view.currency=picked.currency;modal.rows=null;renderModal();};modal.rows.forEach((r,i)=>{const fire=()=>refreshCycleEditor(i);['ps-','pe-'].forEach(prefix=>{const el=document.getElementById(prefix+i);if(el&&!el.disabled){el.addEventListener('change',fire);el.addEventListener('input',fire);}});});refreshCycleEditor(null);document.getElementById('m-days').addEventListener('input',()=>{if(modal.rows.some(r=>r.manual))refreshCycleEditor(null);});}
    if(modal.type==='operation'){const opSelect=document.getElementById('m-op');opSelect.value=modal.op||'transfer';document.getElementById('target-wrap').style.display=opSelect.value==='transfer'?'block':'none';opSelect.onchange=e=>{modal.op=e.target.value;document.getElementById('target-wrap').style.display=e.target.value==='transfer'?'block':'none';};}
    if(modal.type==='sync-flows'){document.getElementById('sync-customer').onchange=e=>{modal.customer=e.target.value;modal.channel=document.getElementById('sync-channel').value;const periods=state.periods.filter(p=>p.customer===modal.customer).slice().sort((a,b)=>a.start<b.start?1:a.start>b.start?-1:0);const picked=periods.find(p=>R.editable(p))||periods[0];modal.periodId=picked?.id||'';modal.start=picked?.start||'';modal.end=picked?.end||'';renderModal();};}
    if(modal.type==='sync-orders'){document.getElementById('sync-order-customer').onchange=e=>{modal.customer=e.target.value;const periods=state.periods.filter(p=>p.customer===modal.customer).slice().sort((a,b)=>a.start<b.start?1:a.start>b.start?-1:0);const picked=periods.find(p=>R.editable(p))||periods[0];modal.periodId=picked?.id||'';modal.start=picked?.start||'';modal.end=picked?.end||'';renderModal();};}
  }
  function val(id){return document.getElementById(id)?.value?.trim()||'';}
  function submitModal(){try{if(modal.type==='period'){if(modal.id)R.adjustPeriod(state,modal.id,val('m-start'),val('m-end'),val('m-reason'));else R.createPeriod(state,view.customer,val('m-start'),val('m-end'));toast('周期已保存');}
    else if(modal.type==='config'){R.configure(state,view.customer,Number(val('m-days')),Math.round(Number(val('m-service'))*100),Math.round(Number(val('m-reserve'))*100));toast('客户参数已保存');}
    else if(modal.type==='confirm'){R.confirm(state,modal.id,val('m-ref'));toast('已确认，本期结算增量已加入 Fund 垫资钱包');}
    else if(modal.type==='paypal-reconcile'){const st=R.createPaypalStatement(state,val('m-customer'),val('m-start'),val('m-end'));view.stmtTab='single';view.paypalStatementId=st.id;view.page='statements';location.hash='statements';toast('已生成 PayPal 对账单 '+st.id);}
    else if(modal.type==='move'){R.moveFlow(state,modal.id,val('m-target'),val('m-reason'));toast('流水对账周期已调整');}
    else if(modal.type==='move-order'){R.moveOrder(state,modal.id,val('m-target'),val('m-reason'));toast('订单对账周期已调整');}
    else if(modal.type==='cycle-config'){refreshCycleEditor(null);if(document.getElementById('save').disabled)return;R.saveCyclePlan(state,modal.customer,Number(val('m-days')),modal.rows.map(r=>({id:r.id,start:r.start,end:r.end})));toast('对账周期已保存');}
    else if(modal.type==='sync-flows'){const r=R.ingest(state,state.inbox||[],{customer:val('sync-customer'),channel:val('sync-channel'),start:val('sync-start'),end:val('sync-end'),periodId:val('sync-period')});toast(`同步完成：成功 ${r.added}，重复 ${r.duplicates}，失败 ${r.quarantined}`);}
    else if(modal.type==='sync-orders'){const start=val('sync-order-start'),end=val('sync-order-end');const r=R.ingestOrders(state,state.orderInbox||[],{customer:val('sync-order-customer'),start,end,periodId:val('sync-order-period')});view.orderFilters={...(view.orderFilters||{}),from:start,to:end,period:''};toast(`同步完成：成功 ${r.added}，重复 ${r.duplicates}，失败 ${r.quarantined}`);}
    else if(modal.type==='transfer-export'){const start=val('m-start'),end=val('m-end');if(!start||!end)throw new Error('请选择导出时间区间');if(start>end)throw new Error('结束日期不能早于开始日期');exportTransferDetail(modal.customer,start,end);toast('已导出资金调拨明细');}
    else if(modal.type==='paypal-fee'){const st=(state.paypalStatements||[]).find(x=>x.id===modal.id);const edits={};paypalFeeFields.forEach(([key,label])=>{const text=val('pf-'+key);if(!text) throw new Error('请填写'+label);if(key==='currentRelease'&&(/-/.test(text)||Number(text)<0)) throw new Error('本期释放保证金不能为负数');const amount=parseAmount(text);if(key==='currentRelease'&&amount<0) throw new Error('本期释放保证金不能为负数');edits[key]=amount;});st.feeEdits=edits;const feeText=val('m-amount');if(feeText){const p=singleFeePeriod(st);if(p) R.addAdjustment(state,p.id,val('m-account'),parseAmount(feeText),val('m-reason'));}toast('费用已保存');}
    else if(modal.type==='statement'){const feeText=val('m-amount'),reserveText=val('m-reserve-amount'),releaseText=val('m-reserve-release');if(releaseText&&(/-/.test(releaseText)||Number(releaseText)<0)) throw new Error('保证金释放不能为负数');const releaseAmount=releaseText?parseAmount(releaseText):null;if(releaseAmount!=null&&releaseAmount<0) throw new Error('保证金释放不能为负数');if(!feeText&&!reserveText&&releaseAmount==null) throw new Error('请填写费用调整或保证金释放');if(feeText){R.addAdjustment(state,modal.id,val('m-account'),parseAmount(feeText),val('m-reason'));}if(reserveText){R.addReserveAdjustment(state,modal.id,val('m-reserve-dir'),parseAmount(reserveText),val('m-reserve-reason'));}if(releaseAmount!=null) R.period(state,modal.id).reserveRelease=releaseAmount;toast(reserveText?'保证金释放已保存，确认前不计入保证金余额':releaseAmount!=null?'保证金释放已保存':'金额调整已保存');}
    else if(modal.type==='opening'){R.initialise(state,val('m-account'),parseAmount(val('m-amount')),val('m-date'),val('m-reason'));toast('期初余额已生效');}
    else if(modal.type==='operation'){const amt=parseAmount(val('m-amount'));R.requestOperation(state,val('m-op'),val('m-source'),val('m-target'),amt,val('m-reason'));toast('已提交飞书审批');}
    closeModal();render();}catch(e){toast(e.message);}}
  function exportTable(selector){const table=document.querySelector(selector);exportRows([...table.tBodies[0].rows].filter(r=>!r.querySelector('.empty')).map(r=>[...r.cells].map(c=>c.textContent.trim())),[...table.tHead.rows[0].cells].map(c=>c.textContent.trim()));}
  function exportRows(rows,headers){const csv=[headers,...rows].map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(',')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));a.download='垫资对账导出.csv';a.click();URL.revokeObjectURL(a.href);}
  function exportTransferDetail(customerId,start,end){
    const c=R.customer(state,customerId);
    const cur=c.currency;
    const sheet=merchantSheet(c,cur);
    const rows=[];
    sheet.rows.filter(r=>r.p&&r.p.end>=start&&r.p.start<=end).forEach(r=>{
      const sample=periodRechargeSample(r);
      const day=r.p.start<start?start:r.p.start;
      rows.push([day,'垫资钱包','广告',(sample.ad/100).toFixed(2),cur,'广告充值']);
      rows.push([day,'垫资钱包','代发',(sample.fulfill/100).toFixed(2),cur,'履约充值']);
    });
    exportRows(rows,['日期','调出账户','调入账户','金额','币种','类型']);
  }
  function parseAmount(text) {
    if(!/^-?\d+(\.\d{1,2})?$/.test(text)) throw new Error('请输入有效金额，最多两位小数');
    const sign=text[0]==='-'?-1:1, [integer,fraction='']=text.replace('-','').split('.');
    const value=sign*(Number(integer)*100+Number(fraction.padEnd(2,'0')));
    if(!Number.isSafeInteger(value)) throw new Error('金额超出可计算范围');
    return value;
  }
  function showDialog(title,body,footer='') {
    overlay.innerHTML=`<div class="modal-mask"><section class="modal wide" role="dialog" aria-modal="true" aria-label="${esc(title)}"><h3>${esc(title)}<button id="x" aria-label="关闭">×</button></h3><div class="modal-body">${body}</div><div class="modal-foot">${footer}<button class="btn" id="cancel">关闭</button></div></section></div>`;
    document.getElementById('x').onclick=closeModal;document.getElementById('cancel').onclick=closeModal;document.getElementById('x').focus();
  }
  function renderReset(){showDialog('重置演示数据','<p>清除本原型的本地操作，恢复示例客户、周期和 Fund 记录。</p>','<button class="btn primary" id="do-reset">恢复初始演示</button>');document.getElementById('do-reset').onclick=()=>{state=R.seed();view.customer='DEMO-1001';view.currency='EUR';view.period='';view.q='';view.status='';view.channel='';view.page='balances';closeModal();render();toast('已恢复初始演示');};}
  function openCorrection(id){showDialog('已确认周期更正申请',`<p>对账单 ${esc(id)} 已锁定。更正申请会保留历史版本和原入账结果，不直接覆盖余额。</p>${field('cor-reason','更正原因','')}<p class="hint">更正审批与冲正入账规则待确认，本原型仅演示申请记录。</p>`,'<button class="btn primary" id="cor-save">提交更正申请</button>');document.getElementById('cor-save').onclick=()=>{try{R.correction(state,id,val('cor-reason'));closeModal();render();toast('更正申请已记录，原余额保持不变');}catch(e){toast(e.message);}};}
  function auditDialog(object='') {
    const logs=state.audit.filter(l=>!object||l.object===object);
    const tone=type=>/失败|驳回/.test(type)?'bad':/确认|入账|生效|成功/.test(type)?'ok':/周期|改期|配置|复核|更正/.test(type)?'info':/Fund|审批|回传/.test(type)?'warn':'plain';
    const local=iso=>{const d=new Date(iso),p=n=>String(n).padStart(2,'0');if(Number.isNaN(d.getTime()))return {day:'—',clock:'—'};return {day:`${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`,clock:`${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`};};
    const groups=[];
    logs.forEach(l=>{const t=local(l.time);let g=groups.find(x=>x.day===t.day);if(!g){g={day:t.day,items:[]};groups.push(g);}g.items.push(Object.assign({},l,t,{tone:tone(l.type)}));});
    const body=groups.length?`<div class="log-panel"><div class="log-summary"><b>${logs.length}</b> 条，按时间从新到旧</div>${groups.map(g=>`<section class="log-day-group"><div class="log-day">${esc(g.day)}</div>${g.items.map(l=>`<article class="log-item"><span class="log-dot ${l.tone}"></span><div class="log-card"><div class="log-top"><span class="log-tag ${l.tone}">${esc(l.type)}</span><time>${esc(l.clock)}</time></div><div class="log-object">${esc(l.object)}</div><p>${esc(l.detail)}</p><small>${esc(l.operator)}</small></div></article>`).join('')}</section>`).join('')}</div>`:'<p class="empty">暂无日志</p>';
    showDialog('日志',body);
  }
  function balanceHistory(){
    const c=customer(), as=state.accounts.filter(a=>a.customer===c.id), s=R.summary(state,c.id);
    if(s.opening===null)return '<p class="empty">尚未设置完整期初余额，请先到 Fund 联动维护期初。</p>';
    const items=[{time:'2026-10-12 23:59:59',type:'期初余额',id:'OPENING',amount:s.opening,status:'已生效',detail:as.map(a=>a.id).join('、')}];
    state.periods.filter(p=>p.customer===c.id&&!R.editable(p)).forEach(p=>items.push({time:p.end+' 23:59:59',type:'周期结算',id:p.id,amount:R.calc(state,p.id).total,status:p.status==='synced'?'已入账':p.status==='failed'?'同步失败':'待入账',detail:p.start+' ~ '+p.end}));
    state.events.filter(e=>e.customer===c.id&&e.kind!=='settlement').forEach(e=>items.push({time:e.time.slice(0,19).replace('T',' '),type:e.kind==='advance-settlement'?'垫资客户结算':e.kind==='transfer'?'Fund 调拨':'Fund 手调',id:e.reference,amount:e.delta,status:e.kind==='advance-settlement'?'已同步 Fund':(state.operations.find(o=>o.id===e.reference)?.callback||'已回传'),detail:e.account}));
    items.sort((a,b)=>a.time.localeCompare(b.time)||a.id.localeCompare(b.id));let balance=0;
    return `<div class="table-wrap"><table class="history"><thead><tr><th>业务时间 / 归属日</th><th>来源</th><th>单号 / 账户</th><th>变动前余额</th><th>变动金额</th><th>变动后余额</th><th>处理状态</th></tr></thead><tbody>${items.map(i=>{const before=balance;balance+=i.amount;return `<tr><td>${i.time}</td><td>${i.type}</td><td><b>${i.id}</b><span class="sub">${i.detail}</span></td><td class="money">${money(before,c.currency)}</td><td class="money ${i.amount<0?'minus':'plus'}">${money(i.amount,c.currency)}</td><td class="money"><b>${money(balance,c.currency)}</b></td><td>${badge(i.status)}</td></tr>`;}).join('')}</tbody></table></div><p class="small-note">周期按结束日排列，未确认周期不累计；Fund 调拨两条记录分别展示，同客户同币种净额为零。期初不包含此后的结算明细。</p>`;
  }
  function accountLedger(id){const a=R.account(state,id);const kindLabel={'advance-settlement':'垫资客户结算',settlement:'对账单结算',transfer:'调拨',adjust:'手动调额','excel-sync':'日余额同步'};showDialog('交易详情 · '+id,`<p>期初：${a.opening===null?'未设置':money(a.opening,a.currency)}　当前：${a.opening===null?'未设置':money(R.fundBalance(state,id),a.currency)}</p><div class="table-wrap"><table><thead><tr><th>Fund 事件</th><th>类型</th><th>变动金额</th><th>关联单号</th></tr></thead><tbody>${state.events.filter(e=>e.account===id).map(e=>`<tr><td>${e.id}</td><td>${kindLabel[e.kind]||e.kind}</td><td>${money(e.delta,e.currency)}</td><td>${e.reference}</td></tr>`).join('')||'<tr><td colspan="4">暂无期初后变动</td></tr>'}</tbody></table></div><p class="hint">渠道流水用于对账；周期入账事件用于余额池记账，两种来源不重复叠加。未确认的单平台对账单不写入垫资客户结算。</p>`);}
  function matchingDetail(oid){const o=state.orders.find(o=>o.id===oid), fs=state.flows.filter(f=>matchesOrder(o,f));showDialog('订单关联流水 · '+oid,`<p>${esc(o.store)} · 订单金额 ${money(o.amount,o.currency)} · ${esc(o.refs.join('、'))}</p><div class="table-wrap"><table><thead><tr><th>事件 ID</th><th>类型</th><th>金额</th><th>手续费</th><th>周期</th></tr></thead><tbody>${fs.map(f=>`<tr><td>${f.eventId}</td><td>${f.type}</td><td>${money(f.amount,f.currency)}</td><td>${money(f.fee,f.currency)}</td><td>${f.period}</td></tr>`).join('')||'<tr><td colspan="5">未找到对应流水，请核查 Fund 账单号与 Shopify Payment Refs。</td></tr>'}</tbody></table></div><p>渠道准备金和换汇流水保留供账户核对，本原型不把它们再次作为客户保证金扣除。</p>`);}
  function selectedOrders(){return state.orders.filter(o=>o.customer===view.customer&&o.currency===view.currency&&(!view.from||o.date>=view.from)&&(!view.to||o.date<=view.to)&&(!view.period||state.flows.some(f=>f.period===view.period&&matchesOrder(o,f))||(()=>{const p=R.period(state,view.period);return o.date>=p.start&&o.date<=p.end;})()));}
  function enhancePage(){
    document.querySelectorAll('label').forEach(l=>{const next=l.nextElementSibling;if(next?.id&&!l.htmlFor)l.htmlFor=next.id;});
    const content=document.getElementById('content');

    if(view.page!=='flows'&&view.page!=='balances'){const auditButton=document.createElement('button');auditButton.className='btn';auditButton.textContent='日志';auditButton.onclick=()=>auditDialog();(document.querySelector('.head-actions')||document.querySelector('.page-head'))?.append(auditButton);}
    if(view.page==='balances'){ /* 余额表按客户和币种展示钱包可用余额。 */ }
    if(view.page==='flows'){
      const status=document.getElementById('status');
      if(status?.closest('div')) status.closest('div').style.display='none';
      const lastSync=state.lastSync;if(lastSync?.quarantined)document.querySelector('.sync-line').insertAdjacentHTML('beforeend','<span class="red">　锁定周期或映射缺失的流水待人工核查，未自动入账</span>');
    }
    if(view.page==='orders'){ /* 店铺订单明细使用自身筛选，不再套用余额表筛选增强逻辑。 */ }
    if(view.page==='statements'){
      document.querySelectorAll('[data-statement-detail]').forEach(b=>{
        const p=R.period(state,b.dataset.statementDetail), ex=document.createElement('button');ex.className='link';ex.textContent='导出对账单';ex.onclick=()=>{const x=R.calc(state,p.id);exportRows([['收款',x.gross/100],['退款',x.refund/100],['拒付 / 追回',x.dispute/100],['渠道手续费',x.fee/100],['服务费',x.service/100],['保证金',x.reserve/100],['人工调整',x.manual/100],['本期结算余额',x.total/100]],['项目（'+p.start+' ~ '+p.end+'）',p.currency]);};b.after(ex);
      });
      document.querySelectorAll('[data-sync]').forEach(b=>{const fail=document.createElement('button');fail.className='link muted';fail.textContent='演示同步失败';fail.onclick=()=>{toast(R.syncSettlement(state,b.dataset.sync,true));render();};b.after(fail);});
      if(state.corrections.length)content.insertAdjacentHTML('beforeend',`<div class="panel"><b>更正申请</b>${state.corrections.filter(x=>R.period(state,x.period).customer===view.customer).map(x=>`<p>${esc(x.id)} · ${esc(x.period)} · ${esc(x.reason)} · ${esc(x.status)}</p>`).join('')}</div>`);
    }
    if(view.page==='fund'){
      document.querySelector('.page-head').insertAdjacentHTML('afterend',`<div class="fund-select">${customerSelect()}<span>　模拟 Fund 操作，审批人沿用现有流程，不在原型中指定。</span></div>`);document.getElementById('customer').onchange=e=>{view.customer=e.target.value;view.currency=customer().currency;render();};
      document.querySelector('.notice').insertAdjacentHTML('afterend','<p class="small-note">本页 Fund 账面余额指内部垫资结算余额池。渠道余额、冻结金额是独立只读快照；本次记账不会修改渠道 API 实际余额。</p>');
      document.querySelectorAll('[data-account]').forEach(b=>{b.textContent='账本记录';b.onclick=()=>accountLedger(b.dataset.account);});
      document.querySelectorAll('[data-approve]').forEach(b=>{const reject=document.createElement('button');reject.className='link muted';reject.textContent='模拟驳回';reject.onclick=()=>{R.approve(state,b.dataset.approve,false);render();toast('审批驳回，余额未变动');};b.after(reject);});
      document.querySelectorAll('[data-execute]').forEach(b=>{const bad=document.createElement('button');bad.className='link muted';bad.textContent='模拟执行失败';bad.onclick=()=>{toast(R.execute(state,b.dataset.execute,true));render();};b.after(bad);});
      const pending=state.operations.filter(o=>o.execution==='执行成功'&&o.callback==='待回传').length;if(pending)document.querySelector('.notice').insertAdjacentHTML('beforeend',`<b class="amber">　${pending} 笔执行成功，等待回传余额。</b>`);
    }
  }
  function render(){try{localStorage.setItem(storageKey,JSON.stringify(state));}catch(_){} if(view.page==='paypal'){view.page='flows';view.channel='PayPal';} if(view.page==='fund')view.page='balances'; shell();document.getElementById('reset-demo').onclick=()=>{modal={type:'reset'};renderReset();};if(view.page==='balances')renderBalances();else if(view.page==='flows')renderFlows();else if(view.page==='matching')renderMatching();else if(view.page==='statements')renderStatements();else if(view.page==='orders')renderOrders();else if(view.page==='customers')renderCustomers();enhancePage();}
  const pages=['balances','flows','matching','statements','orders','customers'];
  const hash=location.hash.slice(1); if(hash==='paypal'){view.page='flows';view.channel='PayPal';} else if(hash==='fund')view.page='balances'; else if(pages.includes(hash))view.page=hash;
  window.addEventListener('hashchange',()=>{const page=location.hash.slice(1);if(page==='paypal'){view.page='flows';view.channel='PayPal';render();}else if(page==='fund'){view.page='balances';render();}else if(pages.includes(page)){view.page=page;render();}});
  document.addEventListener('click',e=>{if(e.target.closest('.balance-search')||e.target.closest('.cycle-customer'))return;document.querySelectorAll('.balance-suggest').forEach(box=>{box.hidden=true;});});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal();if(e.key==='Tab'&&overlay.firstChild){const nodes=[...overlay.querySelectorAll('button,input,select,textarea,a')].filter(n=>!n.disabled&&n.offsetParent!==null);const first=nodes[0],last=nodes.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}});
  render();
})();
