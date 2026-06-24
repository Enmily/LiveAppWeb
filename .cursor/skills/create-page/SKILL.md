---
name: create-page
description: Scaffold a complete page module (route, types, API, pageConfig, edit modal, list component, index page) from a requirement document or code snippet. Use when the user asks to create a new page, view, or module, or provides a feature requirement to implement.
---

# Create Page

Tech stack: Vue 3 + TypeScript + Element Plus + Tailwind CSS.
Coding standards are defined in `.cursor/rules/` — always follow them.

## Phase 1: Extract Requirements

Parse the user's requirement (code or document) into a structured checklist, then **ask for confirmation** before coding.(In chinese)

**If both a design mockup and an API doc exist:** compare form fields, enums, and control types. On any mismatch, stop and ask the user — see `.cursor/rules/design-api-alignment.mdc`. Do not implement extra API-only fields or drop design-only fields without confirmation.

```
- Module name: xxxx (lowerCamelCase)
- Module title: xxxx
- Function name: xxxx (lowerCamelCase)
- Function title: xxxx
- APIs:
    - Get list:
        - url: /xxx/xxx
        - method: GET
    - Add:
        - url: /xxx/xxx
        - method: POST
    - ...
- Tables:
    - Table A:
        - Multi-select: yes/no
        - Show ID: yes/no
        - Fields:
            - field1
            - field2
            - ...
        - Operations:
            - edit
            - delete
            - ...
    - Table B (if any): ...
- Search fields (if any):
    - field1 (type: input/select/date...)
    - field2
    - ...
- Edit modal fields (if any):
    - field1 (type: input/select/date..., required: yes/no)
    - ...
- Other info: ...
```

## Phase 2: Code — File Creation Order

Follow this exact order. Reference files live under `src/views/platform/whiteBlackList/` as canonical examples.

### 1. i18n Translations

Add keys in `locales/en.yaml` and `locales/zh-CN.yaml`. Follow the naming convention in `.cursor/rules/i18n.mdc`.

For page copy, prefer lazy modules: `locales/modules/<i18nModule>/zh-CN.yaml` + `en.yaml`.

Also add menu title in both root files:

```yaml
menus:
  moduleName: 'Module Title'
  functionName: 'Function Title'
```

When using `locales/modules/`, add **both** route `meta.i18nModule` and page fallback in `index.vue` (`loadI18nModule` + `v-if="i18nReady"`) — see `.cursor/rules/i18n.mdc`.

### 2. Route

Find or create `src/router/modules/{moduleName}.ts`:

```ts
import { $t } from '@/plugins/i18n'

export default {
  path: '/{moduleName}',
  name: '{ModuleName}',
  redirect: '/{moduleName}/{functionName}',
  meta: {
    icon: 'ri:{pick-an-icon}', // choose from https://icones.js.org/collection/ri
    title: $t('menus.{moduleName}'),
    rank: 10
  },
  children: [
    {
      path: '/{moduleName}/{functionName}',
      name: '{FunctionName}',
      component: () => import('@/views/{moduleName}/{functionName}/index.vue'),
      meta: {
        title: $t('menus.{functionName}'),
        i18nModule: '{functionName}'
      }
    }
  ]
} satisfies RouteConfigsTable
```

### 3. Types

Create `src/views/{moduleName}/{functionName}/types.ts`:

```ts
export enum XxxxEnum {
  /** Description */
  VALUE = 'VALUE'
}

export interface XxxxSearchParams {
  /** Description */
  field?: string
  pageNo?: number
  pageSize?: number
}

export interface XxxxRecord {
  /** Description */
  id?: string
  field: string
}
```

### 4. API

Find or create `src/api/{moduleName}/{functionName}.ts`:

```ts
import { http } from '@/utils/http'
import type {
  XxxxSearchParams,
  XxxxRecord
} from '@/views/{moduleName}/{functionName}/types'

export const getXxxxList = (params: XxxxSearchParams) =>
  http.request<ApiBaseResponse<BaseListResponse<XxxxRecord>>>(
    'get',
    '/api/path',
    { params }
  )

export const addXxxx = (data: XxxxRecord) =>
  http.request<ApiBaseResponse>('post', '/api/path', { data })

export const updateXxxx = (data: XxxxRecord) =>
  http.request<ApiBaseResponse>('put', '/api/path', { data })

export const deleteXxxx = (params: { id: string }) =>
  http.request<ApiBaseResponse>('delete', '/api/path', { params })
```

Use the method provided in requirements; fall back to RESTful conventions otherwise.

### 5. Page Config

Create `src/views/{moduleName}/{functionName}/pageConfig.ts`:

- `searchColumns: SearchColumns` — see `types/global.d.ts` and `plus-pro-components` PlusColumn type
- `xxxxTableColumns: TableColumnList` — see `@pureadmin/table` TableColumns type

Reference: `src/views/platform/whiteBlackList/pageConfig.ts`

```ts
import { t } from '@/plugins/i18n'

export const getPageConfig = () => {
  const searchColumns: SearchColumns = [
    {
      label: t('{moduleName}.search.field'),
      prop: 'field',
      valueType: 'input',
      fieldProps: {
        placeholder: t('{moduleName}.search.placeholders.field'),
        clearable: true
      }
    }
  ]

  const xxxxTableColumns: TableColumnList = [
    { label: '#', type: 'index', fixed: 'left', width: 100 },
    { label: t('{moduleName}.table.field'), prop: 'field' },
    { label: t('common.operate'), slot: 'operation', fixed: 'right' }
  ]

  return { searchColumns, xxxxTableColumns }
}
```

### 6. Edit Modal Component

Create `src/views/{moduleName}/{functionName}/components/XxxxEditModal.vue`.

Reference: `src/views/platform/whiteBlackList/components/BsnCfgEditModal.vue`

Key patterns:

- `const visible = defineModel<boolean>({ default: false })`
- `const emit = defineEmits<{ ok: [], cancel: [] }>()`
- `defineExpose({ open, close })`
- Use `el-dialog` with `el-form` inside
- Footer: cancel + confirm buttons using `CustomButton`
- On success: `message(t('operation.success'), { type: 'success' })`

### 7. List Component

Create `src/views/{moduleName}/{functionName}/components/XxxxList.vue`.

Reference: `src/views/platform/whiteBlackList/components/SpecificCfgList.vue`

Key patterns:

- Use `useTable` hook from `@/hooks/useTable`
- Use `PlusSearch` for search area (inside first `el-card`)
- Use `PureTableBar` + `PureTable` for table area (inside second `el-card` with `class="mt-2"`)
- Toolbar buttons via `#buttons` slot, using `CustomButton` with `preset`
- Operation column via `#operation` slot
- `defineExpose({ onSearch })`
- Delete: use `ElMessageBox.confirm` before calling API

### 8. Index Page

Create `src/views/{moduleName}/{functionName}/index.vue`.

Reference: `src/views/platform/whiteBlackList/index.vue`

Key patterns:

- `defineOptions({ name: '{FunctionName}' })` — must match route `name` for keep-alive
- Outer wrapper: `<div class="{module-name}-page">`
- If multiple tables: use `el-tabs` with `type="card"` and `lazy` on each `el-tab-pane`
- If single table: embed the list component directly

## Hooks Reference

### `useTable` (`src/hooks/useTable.ts`)

```ts
const {
  tableData,
  loading,
  loadingConfig,
  pagination,
  headerCellStyle,
  onPageCurrentChange,
  onPageSizeChange,
  onSearch,
  refreshKeepPage
} = useTable<SearchParams, Record>({
  searchParams: searchForm,
  fetchApi: getList,
  immediate: true
})
```

Options: `searchParams`, `isPagination`, `paginationConfig`, `loadingConfig`, `headerCellStyle`, `immediate`, `filterValidValues`, `fetchApi`, `fetchNonPaginationApi`, `transformParams`, `onSuccess`, `onError`.

## Globally Available Components

No import needed: Element Plus components, `PureTable`, `PureTableBar`, `CustomButton`, `PlusSearch`.

For `CustomButton` presets see `src/components/CustomButton/src/preset.ts`.
For `PureTableBar` usage see `src/components/RePureTableBar/src/bar.tsx`.
