## 1. Scaffolding

- [x] 1.1 Add `menus.whiteListCenter` and lazy i18n modules (`filter`, `whitelistConfig`, `operationLog`)
- [x] 1.2 Add route `/platform/whiteListCenter` with tabbed `index.vue`

## 2. Filter (API)

- [x] 2.1 Add `filter/types.ts` and `src/api/platform/whiteListCenter/filter.ts`
- [x] 2.2 Implement `filter/pageConfig.ts`, `FilterList.vue`, `FilterEditModal.vue` with condition builder
- [x] 2.3 Wire list search, create, update, detail, status toggle

## 3. Whitelist UI shell

- [x] 3.1 Implement `whitelist/pageConfig.ts`, `WhitelistList.vue`, modal components (add/edit, import, detail, calendar)
- [x] 3.2 No API calls; empty table and placeholder handlers

## 4. Operation log UI shell

- [x] 4.1 Implement `operationLog/pageConfig.ts` and `OperationLogList.vue` with empty table

## 5. Verify

- [x] 5.1 Lint check on new files
