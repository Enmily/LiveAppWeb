## 1. Scaffolding

- [x] 1.1 Add `menus.salarySettlement` / `menus.salarySettlementRecord` in root `locales/zh-CN.yaml` and `en.yaml`
- [x] 1.2 Add lazy i18n module `locales/modules/salarySettlementRecord/zh-CN.yaml` and `en.yaml`
- [x] 1.3 Add route group「自动结薪」and `/wallet/salary-settlement/record` in `src/router/modules/wallet.ts`

## 2. Types and API

- [x] 2.1 Add `src/views/wallet/salarySettlement/record/types.ts` (search params, row record, adjust payloads)
- [x] 2.2 Add `src/api/wallet/salarySettlementRecord.ts` (page, adjust-level, adjust-hourly, adjust-subsidy)

## 3. List page

- [x] 3.1 Implement `pageConfig.ts` (search columns, table columns with origin/current slots, status options)
- [x] 3.2 Implement `index.vue` with `PlusSearch`, `CountryCascader` (single region), settle time picker, `useTable` gated by required filters
- [x] 3.3 Add paired-value cell renderers with highlight when origin ≠ current

## 4. Adjust modals

- [x] 4.1 Implement `AdjustLevelModal.vue` (pre-fill from row, submit adjust-level)
- [x] 4.2 Implement `AdjustHourlyModal.vue` (at least one commission required, submit adjust-hourly)
- [x] 4.3 Implement `AdjustSubsidyModal.vue` (submit adjust-subsidy)
- [x] 4.4 Wire row operation buttons; refresh list on success; `confirmLoading` on submit buttons

## 5. Verify

- [x] 5.1 Lint check on new files
- [x] 5.2 Manual smoke: search with region + settle time, open each adjust modal, confirm API payload shape
