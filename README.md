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
- `feishu-claim/`：飞书认领
- `claim-dialog/`：认领弹窗静态资源

## 收付流水（公司业务 · 资金流）

页面在 `fund-flow/index.html`，还原 Fund 系统【收付流水】列表页现状，字段与导出模板 `channel_flow_vo` 的 24 列完全一致，内置 97 条真实导出样例数据。

线上预览：<https://lilith0214.github.io/lilith-s-prototype/fund-flow/>

- 筛选：主体名称 / 账户号 / 平台 / 交易信息；点「展开」出现日期区间、状态、币种、一级/二级科目、认领状态、认领业务、匹配状态、匹配来源、金额区间等扩展条件，下拉选项由数据自动汇总。
- 列表：24 个全量字段横向滚动，状态 / 认领 / 匹配为彩色标签，付款金额标红；发生日期、金额可点表头排序；操作列固定在最右。
- 操作：点行打开右侧「流水详情」抽屉（基础 / 账务 / 审批 / 认领与匹配分组）；「标记」弹窗；「下载回单」演示提示。
- 「导出数据」：按当前筛选结果导出全量 24 字段 CSV（带 BOM，Excel 可直接打开）。
- 分页：共 97 条、20 条/页，支持 20/50/100 切换；右上角可切深色模式。
- 深链直达：`#expand` 展开筛选、`#drawer` 打开详情、`#mark` 打开标记弹窗。
