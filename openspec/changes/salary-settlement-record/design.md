## Context

`kiti-operation-manage` is a Vue 3 + Element Plus admin app. Wallet modules under `src/views/wallet/` already call `kiti-wallet/api/admin/*` endpoints (e.g. withdrawal audit, USD rate). The salary settlement record API is documented: list by `region` + `settleStartTime`, row-level adjust by `resultId` only.

API doc suggests path `/kiti-wallet/salary-settlement/record`; this project uses `/wallet/*` route prefix — align with existing wallet routing.

## Goals / Non-Goals

**Goals:**

- Single list page with search (region, settle start time, optional anchor/agent ID, status, onlyAdjusted)
- Paginated table with origin/current paired columns and highlight when values differ
- Three row actions with modals: adjust level, adjust hourly, adjust subsidy
- Full API integration for v1 endpoints (page + 3 adjust POSTs)
- Lazy i18n module `salarySettlementRecord`, route under wallet「自动结薪」

**Non-Goals:**

- `GET .../batch` batch header (strikethrough in API table; section retained for reference only)
- `GET .../{resultId}/operations` adjustment history
- Batch status-based button disable rules (INIT / CONFIRMED / APPLIED / CANCELED)
- Export, batch confirm/apply flows

## Decisions

1. **Module path** `src/views/wallet/salarySettlement/record/` — mirrors wallet domain; API file `src/api/wallet/salarySettlementRecord.ts`.
2. **Route** `/wallet/salary-settlement/record`, name `SalarySettlementRecord`, parent group「自动结薪」in `wallet.ts`. `meta.i18nModule: 'salarySettlementRecord'`.
3. **Region filter** — reuse `CountryCascader` with `maxTags: 1`, map selected code to `region` string (same pattern as `goldTransactionTask`).
4. **Settle start time** — `el-date-picker` `type="datetime"` (or `date` with `00:00:00` suffix on submit); format `YYYY-MM-DD HH:mm:ss` for API.
5. **List hook** — `useTable` with `transformParams` mapping `pageNo` / `pageSize`; gate `fetchApi` until `region` and `settleStartTime` are set (no auto-fetch on mount).
6. **Paired columns** — custom `cellRenderer` or slot: show `origin → current`; apply warning/highlight class when `origin !== current`.
7. **Adjust modals** — three components under `components/`:
   - `AdjustLevelModal.vue` — fields: newLevel, newAnchorHourCommission, newAgentHourCommission, newSubsidyPoints, reason; pre-fill current values from row
   - `AdjustHourlyModal.vue` — newAnchorHourCommission, newAgentHourCommission (at least one required), reason
   - `AdjustSubsidyModal.vue` — newSubsidyPoints, reason
8. **Operator** — `useUserStore().user?.username` injected on submit (not shown in form).
9. **Status column** — render if API returns `status`; doc marks some fields strikethrough but table suggestion still lists status — include column, map enum labels in i18n when values are known (`CALCULATED`, `ADJUSTED`, etc.).
10. **Last adjust column** — show `lastOperator` + `lastAdjustTime`; omit `lastAdjustType` (strikethrough in row example).

## Risks / Trade-offs

- [No batch API in v1] → Operator cannot see `batchNo` / settle end time in page header; acceptable per API doc scope
- [No status gating] → User may attempt adjust on locked batch; rely on backend error message
- [Level adjust may require derived commission/subsidy] → Pre-fill from row `*Current` fields; operator edits as needed
- [Strikethrough vs table columns in API doc] → Follow「首版不做」and active table column list; skip deprecated fields (`anchorUserId`, `productId`, `lastAdjustType` in display)

## Migration Plan

Frontend-only. Add static route in `wallet.ts`; backend menu permission and `i18nModule` need ops config for production navigation.

## Open Questions

- Exact `status` enum values and labels from backend (use doc examples as initial map)
- Whether level adjust should auto-recalculate commission/subsidy or always manual entry (v1: manual with pre-fill from row)
