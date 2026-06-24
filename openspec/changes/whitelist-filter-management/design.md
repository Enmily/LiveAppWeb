## Context

`kiti-operation-manage` is a Vue 3 + Element Plus admin app. Existing platform pages (`whiteBlackList`, `bigRWhitelist`) establish patterns: `useTable`, `PlusSearch`, `PureTableBar`, lazy i18n modules, and `kiti-app2/config/*` API paths.

Filter APIs are documented; list/detail response bodies are incomplete in the doc — types will follow request shapes plus conventional list fields (`filterId`, timestamps, operator).

## Goals / Non-Goals

**Goals:**

- Tabbed「白名单中心」under platform with filter (full API), whitelist + log (UI only)
- Dynamic condition builder driven by `/dict/rule-fields`
- Reuse `CountryCascader` for country multi-select; serialize to comma-separated `countryCode`
- Match project page conventions (`create-page` skill, `BsnCfgList` reference)

**Non-Goals:**

- Whitelist / operation log API integration or domain types
- Backend implementation
- Delete filter API (not in doc — only status toggle)

## Decisions

1. **Module path** `src/views/platform/whiteListCenter/` with `index.vue` tabs — keeps related features together like `whiteBlackList`.
2. **Filter types** in `filter/types.ts` only; whitelist/log use inline refs in components, no `types.ts`.
3. **Condition builder** — one card per condition; field select loads dict once on modal open; operator options from selected field; value input type from `valueType`; time range sub-form when `timeRangeRequired`.
4. **Platform** — multi-select enum (ANDROID, IOS, etc.) or text; use checkbox group for common platforms, empty = unlimited per API comment.
5. **List columns** — filterId, filterName, platform, countryCode, conditionRelation, refreshMode, status, operator, createTime, operations (edit, enable/disable).
6. **Operator field** — from `useUserStore().user?.username` like `SpecificCfgEditModal`.

## Risks / Trade-offs

- [List/detail response undocumented] → Use flexible mapping in API layer; adjust when backend spec arrives
- [No delete API] → Only enable/disable in operations; no delete button
- [UI-only pages may drift from final API] → Minimal local state; easy to replace with `useTable` later

## Migration Plan

Frontend-only. Add route to `platform.ts`; backend menu permission may need ops config separately.

## Open Questions

- Exact `filter/page` request body fields and response record shape
- Platform enum values beyond ANDROID
