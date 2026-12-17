# 垫资对客客户端原型（advance-portal）

对客展示端静态原型：英文界面（客户在欧美）、白底 fintech 风格，参考 RISEPAY 截图的看板+明细形态。
纯静态，无构建，浏览器直接打开 `index.html` 即可。

## 页面层级

```
Home（index.html）
├─ KPI：可用余额 / 待确认结算单 / 在途收款 / 可用信用额度
├─ 余额趋势图（7D/30D/90D）
├─ Action Center（待办：确认结算单、调拨审批中、异议处理中、下一结算日）
├─ 业务线钱包卡（Advance×2币种 / Ads / Fulfillment）
├─ Recent transactions · Shop revenue Top · Quick actions
│
Wallets（wallets.html）
├─ Balances     钱包余额表（业务线×币种，实时，来自 fund）
├─ #transactions 账户流水（结算入账/服务费/保证金/调拨/提现）
├─ #transfers    调拨申请（弹窗发起→校验→Pending 入列表，可撤销）
└─ #deposits     保证金链（期初/计提/释放/期末，按结算周期）
│
Shops & Revenue（shops.html）
├─ By shop       店铺维度收入汇总（点击开右侧抽屉：趋势+订单+收款）
├─ #orders       店铺订单明细（含 Payment Ref / 结算周期，无买家PII）
└─ #incoming     平台收款流水（渠道×类型×毛/费/净，含匹配状态）
│
Statements（statements.html）
├─ 结算单列表（周期/毛收入/扣减/净额/状态）
└─ 明细抽屉：分组科目（收入→渠道费→服务费→保证金→业务线抵扣→净额）
   ├─ Confirm（勾选确认→写回后台→Posted）
   ├─ Raise objection（行级异议→In dispute）
   └─ Download PDF
│
Credit & Terms（credit.html）
├─ 额度四卡（总额/已用/可用/T+N）
├─ 额度使用规则时间线 + 本期占用
└─ 信用使用明细（hold/release 流水）
```

## 关键字段与数据来源

| 页面 | 字段 | 来源 |
| --- | --- | --- |
| Wallets | available / frozen / updated（业务线钱包） | fund 实时接口 |
| Deposits | opening / accrued / released / closing | 对账后台 reserve 链 |
| Transactions | type / wallet / ref / amount / status | 后台入账流水（科目对客改名） |
| Transfers | to / amount / ref / status | fund 调拨（申请+审批在 fund） |
| By shop | orders / gross / refunds / fees / net / period | 后台 shop-orders + transactions |
| Orders | order / paid / method / payment_ref / settlement_period | 后台店铺订单（脱敏：无买家姓名/地址/邮箱） |
| Incoming | ref / channel / type / gross / fees / net / statement period / status | 后台收款明细 |
| Statements | gross / deductions / net / breakdown 科目 / status / updated | 后台 reconciliation report |
| Credit | credit_limit / used / available / T+N / hold-release | fund 信用模块接口 |

## 脱敏规则（对客不可见）

买家 PII、商户ID/fund_balance_id、业务组、经办人、内部备注与异常修复操作、汇率与映射配置、其他客户数据。

## 交互要点

- 状态机：结算单 `Draft → Awaiting confirmation → Posted / In dispute`；调拨 `Pending approval → Completed / Rejected`。
- 确认结算单为对客端唯一写回对账后台的动作；调拨/提现写操作直接调 fund。
- 侧栏底部固定「Available Balance」，眼睛图标可一键隐藏全站金额。
- 数据为 mock（assets/data.js），五个页面共享。
