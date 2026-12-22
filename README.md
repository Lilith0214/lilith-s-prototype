# lilith-s-prototype

垫资对账 v2 在 `advance-reconciliation-v2/`，页面 `#balances`、`#statements`、`#flows`。原来的 `advance-reconciliation/` 不改。

静态 HTML 原型，用浏览器打开即可，不用安装依赖，也不用构建。

## 垫资期初余额

页面在 `advance-balance/index.html`。左侧可以在 Fund 和垫资对账系统之间切换。

直接打开：

```bash
# macOS
open advance-balance/index.html

# Windows
start advance-balance/index.html
```

也可以把文件拖进浏览器。用本地服务时：

```bash
node server.js
```

浏览器访问 <http://127.0.0.1:43123/advance-balance/> 。

建议按这个顺序点一遍：

1. Fund → 商户管理。子业务里有垫资，广告、履约、拒付还在。筛「垫资」可以只看垫资账户。
2. Fund → 账户调拨列表 → 新增资金调拨。调出选 CUISAMIX 垫资，调入选 CUISAMIX 履约，金额填 200，提交审核。新行状态是「待飞书审批」。这时商户余额、交易详情、余额表都不变。
3. 在该行点「审批通过」。
4. Fund → 交易详情。最上面多一条流水。
5. 对账 → 余额表。CUISAMIX 这一周期的期末和 Fund同步余额改成审批后的垫资余额。

手动调额在账户调拨列表，也是提交后待飞书审批，通过后才改余额并同步期末。保证金释放不在这个弹窗里。

余额表的两行示例来自两份周对账单，扣款项按对账单记为负数：

- CUISAMIX，2026-10-13 至 2026-10-20，paypal。本期结算额 1,431.69 EUR。
- Bellora Beauty Milano，2026-06-24 至 2026-06-30，oceanpayment（对账单里写 OP）。本期结算额 5.55 EUR。

对账单没有期初，原型按 0.00。折算过程写在余额表页面下方。

平台收款明细有 paypal、airwallex、oceanpayment、shopifypayments 四个 Tab，列先用现有 PayPal 列，并注明数据从 Fund 同步，不提供导入 Excel。

## 对账周期和手动同步流水

页面在 `advance-reconciliation/index.html`。

本地：

```bash
node server.js
```

浏览器访问 <http://127.0.0.1:43123/advance-reconciliation/#statements> 。

1. 对账管理点「周期配置」。这里只改客户、默认天数、周期开始和周期结束。
2. 平台收款明细点「手动同步渠道流水」。选择客户、渠道、流水开始时间、流水结束时间，以及这批流水要落入的结算周期。已有流水号不会再次写入。
3. 店铺订单明细点「同步订单明细」。选择客户、订单开始时间、订单结束时间，以及这批订单要落入的结算周期。已有订单号不会再次写入。
4. 若本地还是旧数据，点右上角「恢复示例数据」。

## 仓库里的其他原型

- `index.html`：金额调整
- `approval-center/`：审批中心
- `offline-credit-approval/`：线下账期审批结果
- `feishu-claim/`：飞书认领
- `claim-dialog/`：认领弹窗静态资源

## 收付流水（公司业务 · 资金流）

页面在 `fund-flow/index.html`，还原 Fund 系统【收付流水】列表页现状，列表含导出模板 `channel_flow_vo` 的 24 列全量字段 + 新增【风险状态】列，内置 97 条真实导出样例数据。

线上预览：<https://lilith0214.github.io/lilith-s-prototype/fund-flow/>

- 筛选（按最新截图）：第一行为主体名称 / 账户号 / 平台 / 交易信息 / 是否已生成回单凭证；展开后追加交易时间区间、交易ID、账单号、交易金额（最小/最大）、交易币种、匹配状态、匹配来源、认领业务、飞书审批单号、认领商户ID、认领状态、标记类型、备注、风险状态。
- 风险状态：疑似异常退款的流水展示红色【疑似异常退款】标签，正常留空；演示规则为 Payoneer 收款且来自 REVOLUT/WISE 消费者钱包（共 10 条）。此类流水操作列出现蓝色【取消风险状态】，点击后标签消失、恢复无异常。
- 列表：25 列横向滚动，状态 / 认领 / 匹配 / 风险为彩色标签，付款金额标红；发生日期、金额可点表头排序；操作列固定最右。
- 操作：点行打开右侧「流水详情」抽屉（基础 / 风险与标记 / 账务 / 审批 / 认领与匹配分组）；「标记」弹窗含标记类型 + 说明，可按标记类型筛选；「下载回单」演示提示。
- 「导出数据」：按当前筛选结果导出 CSV（24 原字段 + 风险状态 / 是否已生成回单凭证 / 标记类型 / 标记说明，带 BOM，Excel 可直接打开）。
- 分页：共 97 条、20 条/页，支持 20/50/100 切换；右上角可切深色模式。
- 深链直达：`#expand` 展开筛选、`#drawer` 打开详情、`#mark` 打开标记弹窗、`#risk` 只看疑似异常退款。

## 商户管理金额字段收敛与列配置（V0.6）

页面在 `merchant-columns/index.html`，对应需求《fund 商户管理金额字段收敛与列配置需求 V0.6》。

线上预览：<https://lilith0214.github.io/lilith-s-prototype/merchant-columns/>

- 默认视图：17 个数据列 + 操作列。金额列只保留【账面金额】（新增 = 真实金额 + 预充金额）、【可用金额】（原「可用余额」，仅改名）、【剩余信用额度】（原「剩余额度」，仅改名）。
- 默认隐藏 8 个金额字段：预充总额限制、预充已用额度、当前金额、真实金额、冻结金额、信用额度、已用额度、额度状态。后端字段与接口返回全部保留，可在列配置勾选回来。
- 表头「?」：3 个金额列悬停显示计算口径。点任意行打开「金额口径拆解」弹窗，逐条列出后端字段与三个金额列的算式，可用来核对「账面金额 ≥ 当前金额」。
- 列配置：右上角「列配置」按钮 → 抽屉勾选 25 个字段，带字段名搜索、全选 / 清空、恢复默认；操作列固定展示不出现在可勾选范围；至少保留 1 列，否则「确定」置灰。
- 持久化：按用户保存（原型用 localStorage 模拟后端接口），换浏览器、换电脑一致。表格上方提示条区分「默认视图」与「个人配置已保存」，并提供「清除本地配置，模拟新账号首次进入」。
- 样例数据 14 个账户，覆盖授信未开启（显示 -）、授信超额（剩余信用额度为负标红）、真实金额为负、账户禁用、期初已设置、汇损补足开启、垫资 / 广告 / 拒付子业务。
- 深链直达：`#drawer` 打开列配置抽屉，`#calc` 打开金额口径拆解。
- 筛选区与导出模板保持现状、不随列配置变化，对应需求待确认第 2 条。

## 流水监控日报

页面在 `flow-monitor-daily/index.html`，对应《资金中台 2.28.9 收付款流水监控预警》5.4 节。

线上预览：<https://lilith0214.github.io/lilith-s-prototype/flow-monitor-daily/>

- 每「账户 × 发生日期 × 币种」一行；发生额 = 入款 − 出款（净额），日初 + 发生额 = 系统推算日终。
- 日报为渠道账户维度（账户号 × 发生日期 × 币种），含主体名称（取自收付流水），不含商户与业务线；入款 / 出款分列且出款以负数展示；笔数差额、余额差额 ≠ 0 标红；异常退款条数 >0 红色可点击，页内切换到【异常退款明细】Tab 并带入账户+日期筛选（收付流水页不新增任何字段或标签，财务已确认）；明细 Tab 含交易信息（关键词高亮）、金额、业务线（履约 / 广告 / 垫资 / 拒付）、候选收款流水条数、关联收款流水、商户名称 / 商户ID、复核状态（待复核 → 确认故意退款 / 非故意退款）；收款流水由财务人工匹配：点「匹配收款流水」弹大窗列出候选（同渠道 + 同金额 + 同币种、退款前 2 周内，展示渠道/交易ID/交易时间(UTC+8)/币种/金额/认领类型/认领业务/业务经理/业务员/手续费/付款方名称/付款方账号/认领时间/认领状态/商户ID/商户名称/备注/付款备注 18 字段），单选确认关联，商户信息仅在流水已认领时随认领信息带出；确认关联后行高亮回填并自动进入复核弹窗（顶部显示关联上下文），已关联行操作列变「重新匹配」；客户维度正式记录见 prd 2.29.8；校验结果标签：一致 / 不平 / 无法校验（Slash）。
- 任务状态彩点：成功 / 部分成功 / 失败 / 未执行；当日无流水也生成 0 值行，未执行行金额列显示「—」。
- 日初余额由前一日期终回推时带「推算」标签；备注仅记录定时任务执行结果（系统写入，无人工编辑）。
- 操作列「监控日志详情」打开宽抽屉（双列，含账户 ID 与关联任务执行记录 ID）；抽屉内「跳转收付流水页」带参真实跳转 `fund-flow/`：时间范围 = 该行发生日期（当日），平台 + 账户号限定为该资金账户，fund-flow 自动解析参数并应用筛选（toast 提示）。顶部「收付流水」页签也可切换。
- 筛选、排序（发生日期 / 发生额 / 余额差额）、导出 CSV、深色模式可用。

## 垫资对客客户端原型

页面在 `advance-portal/`，英文对客界面（看板+明细）：Home / Wallets / Shops & Revenue / Statements / Credit & Terms。

线上地址：<https://lilith0214.github.io/lilith-s-prototype/advance-portal/> ，字段清单与页面层级见 `advance-portal/README.md`。

## 垫资对客客户端 · 三页精简版

`advance-lite/`：看板（总余额两层拆解）/ 店铺订单明细（按店铺切换）/ 渠道流水明细（按渠道切换）。

线上地址：<https://lilith0214.github.io/lilith-s-prototype/advance-lite/>

## advance-lite 风格变体（同内容 3 页，仅视觉不同）

- Mono（原版）：<https://lilith0214.github.io/lilith-s-prototype/advance-lite/>
- Noir 深色私行：<https://lilith0214.github.io/lilith-s-prototype/advance-lite-noir/>
- Swiss 瑞士网格：<https://lilith0214.github.io/lilith-s-prototype/advance-lite-swiss/>
- Soft 奶油柔和：<https://lilith0214.github.io/lilith-s-prototype/advance-lite-soft/>

每页左下角 Styles 可互切对比。

Mono 与 Soft 版已加 Statements 页（查看 + 下载 PDF/CSV）。

## advance-lite 风格扩展（同内容 6 页，3 个新皮肤）

- Onyx 暗色精密（Linear/Vercel 系，等宽数字）：<https://lilith0214.github.io/lilith-s-prototype/advance-lite-onyx/>
- Azure 亲和现代（Mercury/Wise 系，青绿大圆角药丸）：<https://lilith0214.github.io/lilith-s-prototype/advance-lite-azure/>
- Slate 务实高密度（Ramp/Stripe 企业向）：<https://lilith0214.github.io/lilith-s-prototype/advance-lite-slate/>

数据/交互与 advance-lite 完全同源（含双演示客户、中英切换、对账单钻取）。

## advance-lite 风格扩展 II（强差异三版）

- Brutal 新粗野·印刷账本（黑框硬阴影+等宽数字）：<https://lilith0214.github.io/lilith-s-prototype/advance-lite-brutal/>
- Aurora 极光玻璃（渐变网格+毛玻璃面板）：<https://lilith0214.github.io/lilith-s-prototype/advance-lite-aurora/>
- Institution 机构藏青+金（衬线标题+正式报表感）：<https://lilith0214.github.io/lilith-s-prototype/advance-lite-institution/>

内容与交互同 advance-lite 基线（双客户/中英/钻取/下载）。

## 线下账期审批结果（资金中台 2.40.3）

页面在 `offline-credit-approval/index.html`，对应需求《资金中台 2.40.3 线下授信申请流程对接fund》。

线上预览：<https://lilith0214.github.io/lilith-s-prototype/offline-credit-approval/>

- 定位：飞书《客户授信账期申请（新）》通过后的承接页。独立于【信用额度】页面——后者是账户维度的当前值快照，这里是单据维度的配置变更记录（一行一张审批单）。
- 列表 18 列 + 固定操作列：飞书审批单号、申请类型、商户ID、商户名称、子业务、币种、核定授信额度、单日 / 单笔额度、结算周期、账期（天）、宽限期（天）、授信有效期、差异、飞书状态、开通状态、申请人 / 申请时间、核定人 / 开通人、操作。
- 页签：全部 / 审批中 / 待开通 / 已开通 / 开通失败 / 已失效，带数量。审批中单据同步自飞书提交时刻，用于看在途与卡点，不再靠群里催。
- 差异标记：核定≠申请（橙）、核定≠fund 现值（红）；开通失败带警示图标，悬停显示原因。
- 详情抽屉：状态卡片 → 三段对照（申请人填写 / 财务核定 / fund 生效值，落库只取核定列）→ 规则预览（蓝绿红周期条，文案同 fund）→ 协议与用章 → 与 fund 线上申请的必填项差异 → 审批流（固定 8 节点）→ 操作记录。
- 取数口径：核定值只认「财务确认账期」节点；「财务建议账期」为初评留档；「财务登记账期」建议改为 fund 开通后自动回写。
- 枚举对齐 fund 线上「发起信用额度调整申请」：结算周期类型为一周 / 两周 / 三周 / 一个月 / 固定天数；账期与宽限期 1 至 365 天，无永久账期。
- 必填项差异表：是否有推荐人、客户网站、客户每月营收、客户每月销售额、客户历史总利润 线下审批单未采集，缺失时「确认开通」置灰并提示补齐。
- 操作：确认开通（弹窗含写入前三项校验）、重试、忽略、立即同步、列配置、导出数据。
- 深链直达：`#open=detail&no=202612182119` 打开指定单详情；`#open=confirm&no=202612120801` 打开确认开通弹窗；`#tab=pending` 只看待开通。
- 样例数据 8 条，沿用真实商户号与审批单号（14374 / 12469 / 16800 / 18002 / 17496 / 21748 / 13587 / 12471），含一张核定≠fund 的差异单与一张审批中在途单。
