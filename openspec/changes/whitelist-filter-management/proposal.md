## Why

运营需要一套新的白名单中心后台，用于配置用户过滤规则并管理白名单与操作审计。过滤器接口已就绪，需优先落地可用的配置能力；白名单与操作日志页面需先完成 UI 骨架，待后端接口发布后再对接。

## What Changes

- 新增「白名单中心」模块，包含三个子页：过滤器配置、白名单配置、操作日志
- **过滤器配置**：对接 `white-list-center` 已有接口（字典、列表、详情、新建、编辑、启停），含动态条件构建器（字段/操作符/值/时间段）
- **白名单配置**：按设计稿实现搜索区、表格、新增/编辑/批量导入/详情/日历等弹窗 UI，暂不定义业务类型与 API
- **操作日志**：按设计稿实现搜索区与表格 UI，暂不定义业务类型与 API
- 国家选择复用现有 `CountryCascader` 组件
- 新增路由、i18n 文案与 API 模块

## Capabilities

### New Capabilities

- `whitelist-filter`: 过滤器列表、详情、新建/编辑、启停及动态条件配置（对接已有接口）
- `whitelist-config-ui`: 白名单配置页面 UI 骨架（搜索、表格、弹窗布局，无 API）
- `whitelist-operation-log-ui`: 操作日志页面 UI 骨架（搜索、表格布局，无 API）

### Modified Capabilities

（无）

## Impact

- `src/views/platform/whiteListCenter/` — 新页面模块
- `src/api/platform/whiteListCenter/` — 过滤器 API
- `src/router/modules/platform.ts` — 新路由
- `locales/` — 菜单与模块文案
- 依赖现有：`CountryCascader`、`useTable`、`PureTable`、`CustomButton`
