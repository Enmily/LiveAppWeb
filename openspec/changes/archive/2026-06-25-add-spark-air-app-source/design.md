## Context

用户列表的新接口模型已经通过 `AppSource` 表示账号来源，当前前端支持 `KITI`、`CAVA`、`FAB_AIR`。APP 来源筛选来自 `APP_SOURCE_OPTIONS`，行内“绑定账号”入口与绑定弹窗提交前校验都通过 `isBindableAppSource` 判断，绑定请求最终调用现有 `POST api/auth/kiti-user/wrapperChangeBind`。

SPARK_AIR 是新增同步来源，业务行为与现有 CAVA、FAB_AIR 外部来源一致：可在列表筛选中选择，可作为 wrapper 账号绑定到 kiti 账号；KITI 仍只作为目标账号来源，不作为 wrapper 来源发起绑定。

## Goals / Non-Goals

**Goals:**

- 将 `SPARK_AIR` 纳入用户列表 `AppSource` 类型与搜索参数类型
- 在 APP 来源筛选下拉中展示 `SPARK_AIR`
- 将 `SPARK_AIR` 加入可绑定来源集合，使行内绑定入口、弹窗校验和提交参数类型一致支持该来源
- 复用现有 kiti 账号搜索、确认弹窗、状态校验和绑定提交流程

**Non-Goals:**

- 不新增用户列表或绑定接口
- 不改变 KITI 来源账号不可发起绑定的规则
- 不调整绑定弹窗的交互、文案或字段布局
- 不处理后端同步 SPARK_AIR 数据的链路

## Decisions

- 扩展现有 union type，而不是新增 enum 常量模块。`AppSource` 目前是本页面局部类型，相关选项和类型保护都集中在 `src/views/user/list`，保持局部修改最小。
- 将 `SPARK_AIR` 同时加入 `APP_SOURCE_OPTIONS` 和 `BINDABLE_APP_SOURCE_OPTIONS`。前者保证筛选入参可选择该来源，后者保证绑定入口展示、弹窗防御校验和 `IBindAccountReq.appId` 类型保持同一来源规则。
- 继续使用 `Exclude<AppSource, 'KITI'>` 派生 `BindableAppSource`。这样新增外部来源时，只要业务上可绑定，就能由 `AppSource` 自动进入绑定请求类型；不可绑定来源则需要重新调整类型策略。
- 不新增 i18n key。现有 APP 来源选项直接展示后端枚举值，新增 `SPARK_AIR` 保持一致。

## Risks / Trade-offs

- 后端若尚未接受 `SPARK_AIR` 作为 `req.appSource` 或 `wrapperChangeBind.appId`，前端会展示入口但接口返回失败 → 与后端确认枚举已上线，或在联调阶段用接口错误提示暴露问题。
- `BindableAppSource = Exclude<AppSource, 'KITI'>` 会让未来新增非 KITI 来源默认成为可绑定来源 → 本次实现应同时维护 `BINDABLE_APP_SOURCE_OPTIONS` 作为运行时白名单；未来如出现不可绑定外部来源，再将类型改为显式 union。
- 页面存在 `columnsConfig.jsx` 扩展名导入但实际文件为 `columnsConfig.tsx`，当前构建可解析该路径 → 本次不改动该既有导入形式，避免无关变更。
