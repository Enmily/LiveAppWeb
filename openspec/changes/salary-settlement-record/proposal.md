## Why

运营需要在自动结薪流程中查看某地区、某结算周期下所有主播的结薪结果，并对等级、时薪、补薪进行人工修正。后端 `kiti-wallet` 结薪 record 接口已就绪，需在前台管理端落地对应页面以支撑日常结薪运营。

## What Changes

- 新增「自动结薪」子模块下的「结薪记录」页面，展示当前批次（由 `region` + `settleStartTime` 定位）下所有主播结薪结果
- 对接列表分页接口 `POST .../salary-settlement/record/page`，支持地区、结算开始时间、主播/代理 ID、状态、仅看已调整等筛选
- 对接三项人工调整接口：重新录入等级、修改时薪、修改补薪
- 表格展示 origin/current 双值字段，当前值与系统值不一致时高亮
- 行内操作：重新录入等级、修改时薪、修改补薪（首版不含「调整记录」弹窗与批次状态禁用规则）
- 新增路由、i18n 文案、API 模块与类型定义

## Capabilities

### New Capabilities

- `salary-settlement-record`: 结薪记录列表查询、筛选分页、origin/current 字段展示与三项人工调整（等级、时薪、补薪）

### Modified Capabilities

（无）

## Impact

- `src/views/wallet/salarySettlement/record/` — 新页面模块（index、pageConfig、types、调整弹窗组件）
- `src/api/wallet/salarySettlementRecord.ts` — 结薪 record API
- `src/router/modules/wallet.ts` — 新增「自动结薪 / 结薪记录」路由
- `locales/` — 菜单与模块文案（`salarySettlementRecord` lazy i18n 模块）
- 依赖现有：`CountryCascader` 或地区选择、`useTable`、`PureTable`、`CustomButton`、`http`（`kiti-wallet` 前缀）
