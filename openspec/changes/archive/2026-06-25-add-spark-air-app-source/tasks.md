## 1. Source Types

- [x] 1.1 Add `SPARK_AIR` to `AppSource` in `src/views/user/list/types.ts`
- [x] 1.2 Confirm `NewUserListSearchParams.req.appSource` and `IBindAccountReq.appId` type-check with the expanded source union

## 2. User List Options and Binding Eligibility

- [x] 2.1 Add `{ label: 'SPARK_AIR', value: 'SPARK_AIR' }` to `APP_SOURCE_OPTIONS` in `src/views/user/list/columnsConfig.tsx`
- [x] 2.2 Add `SPARK_AIR` to `BINDABLE_APP_SOURCE_OPTIONS` so `isBindableAppSource` returns true for SPARK_AIR rows
- [x] 2.3 Verify KITI remains excluded from `BINDABLE_APP_SOURCE_OPTIONS`

## 3. Verification

- [x] 3.1 Run TypeScript validation for user list changes
- [x] 3.2 Smoke check that the APP source selector includes SPARK_AIR and sends `req.appSource: 'SPARK_AIR'`
- [x] 3.3 Smoke check that a SPARK_AIR row shows the bind action and submits `appId: 'SPARK_AIR'` through the existing bind flow
