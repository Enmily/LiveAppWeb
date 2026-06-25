## Why

运营需要在用户列表中识别并筛选 SPARK_AIR 来源账号，并对该来源同步来的账号执行绑定 kiti 账号操作。当前用户列表仅支持 KITI、CAVA、FAB_AIR 来源，SPARK_AIR 同步账号无法进入现有绑定流程。

## What Changes

- 在用户列表 APP 来源枚举中新增 `SPARK_AIR`
- APP 来源筛选下拉支持选择 `SPARK_AIR`
- 用户列表中 `SPARK_AIR` 来源账号与 CAVA、FAB_AIR 一样展示“绑定账号”操作入口
- 绑定 kiti 账号提交时允许 `appId` 使用 `SPARK_AIR`
- 保持 `KITI` 来源账号不可作为外部来源账号发起绑定

## Capabilities

### New Capabilities

- `user-list-app-source-binding`: 用户列表 APP 来源枚举、筛选选项及可绑定来源账号规则

### Modified Capabilities

（无）

## Impact

- `src/views/user/list/types.ts` — `AppSource` 与 `BindableAppSource` 类型范围
- `src/views/user/list/columnsConfig.tsx` — APP 来源筛选选项与可绑定来源判断
- `src/views/user/list/index.vue` — 行内“绑定账号”入口由可绑定来源判断控制
- `src/views/user/list/components/BindAccountModal.vue` — 绑定弹窗与 `wrapperChangeBind` 提交流程复用现有能力
- `src/api/userList.ts` — `IBindAccountReq.appId` 随 `BindableAppSource` 扩展为支持 `SPARK_AIR`
