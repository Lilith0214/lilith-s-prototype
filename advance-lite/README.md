# advance-lite · 三页精简版对客原型

按财务反馈收敛范围：只做**看板、店铺订单明细、渠道流水明细**三页，风格延续编辑式极简（hairline、衬线数字、无投影、单色点缀）。

线上：<https://lilith0214.github.io/lilith-s-prototype/advance-lite/>

## 页面

| 页面 | 文件 | 内容 |
| --- | --- | --- |
| Dashboard | `index.html` | 总余额（USD，全部业务线折算）→ **Layer 1** 三条业务线卡（Advance/Ads/Fulfillment）→ **Layer 2** 垫资钱包拆解（USD/EUR/冻结/准备金）＋ 30 天垫资余额迷你趋势 ＋ 最近资金动态 |
| Shop Orders | `orders.html` | 按店铺切换（All + 4 店），摘要带（订单额/单量/客单/退款），订单表（含 Payment Ref、结算周期、状态），搜索/筛选/导出 |
| Channel Transactions | `channels.html` | 按渠道切换（PayPal/Airwallex/OceanPayment/Shopify Payments），摘要带（毛/费/净/笔数），流水表（类型胶囊筛选、搜索、导出） |

## 余额两层口径

- Layer 1 客户总余额 = 垫资（USD+EUR 折算）+ 广告 + 代发 = US$50,379.49
- Layer 2 垫资余额 = USD 钱包 25,431.87 + EUR 钱包 8,120.42（@1.10 ≈ 8,932.46），另列冻结与准备金

## 说明

- 英文界面（客户在欧美）；顶栏眼睛按钮一键隐藏全站金额。
- 数据 mock 于 `assets/data.js`（种子随机，刷新不变）。
- 账期/信用/结算单等模块见完整版 `advance-portal/`。

## Statements（statements.html，后补）

结算单列表（周期/毛/扣减/净额/状态）→ 点开明细视图：分组科目（收入→渠道费→服务费→保证金→业务线抵扣→净额）+ 店铺拆分 + 条款卡。
**Download PDF** 打开打印视图（可另存为 PDF），**Download CSV** 直接下载明细文件，均为真实可用的下载，非 toast 模拟。
