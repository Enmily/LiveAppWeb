---
name: create-global-component
description: Register a reusable Vue 3 component as a global one (available in every template without per-file import), following the project's 4-step routine that matches `CustomButton`: directory layout → withInstall entry → main.ts registration → Volar type declaration. Use when the user asks to "globally register", "make global", "全局注册", or "无需 import 直接用" a component; when extracting a reusable component that 3+ places will consume; when editing `src/main.ts` `// 全局注册` block or `types/global-components.d.ts`; when migrating a component out of `src/components/common/` into a dedicated global-component directory.
---

# Create Global Component

Canonical reference: `src/components/CustomButton/**`.

Use this skill whenever a new reusable component should be callable from any `.vue` template WITHOUT per-file `import`.

## When to apply

Apply this skill when ANY of the following holds:

- User asks to "全局注册 / make global / register globally" a component
- A newly authored component is expected to be used in 3+ places — promoting to global avoids repeated imports
- User edits `src/main.ts` `// 全局注册` block or `types/global-components.d.ts`
- User relocates a component out of `src/components/common/` (per-file import zone) into a dedicated top-level directory

Skip this skill for components that will remain imported per-file (those stay under `src/components/common/`, e.g. `CountryCascader`, `ImageUpload`).

## Workflow

Track progress with this checklist:

```
- [ ] Step 1: Create dir  src/components/<ComponentName>/src/
- [ ] Step 2: Author SFC  src/components/<ComponentName>/src/index.vue
- [ ] Step 3: Author entry src/components/<ComponentName>/index.ts (withInstall)
- [ ] Step 4: Register in  src/main.ts (under `// 全局注册` block)
- [ ] Step 5: Declare in   types/global-components.d.ts (for Volar)
- [ ] Step 6: Verify consumer template works without import
```

## Directory layout

```
src/components/<ComponentName>/
├── index.ts          # withInstall wrapper + default export
└── src/
    └── index.vue     # actual SFC implementation
```

- `<ComponentName>` is **PascalCase** (e.g. `CustomButton`, `NumberInputWithCommas`, `ListModal`)
- SFC filename is always `src/index.vue`. Auxiliary files (presets, sub-components, styles) also live under `src/`
- Do NOT place global components under `src/components/common/` — that directory is reserved for per-file-import components

## Step-by-step templates

### Step 3 — `index.ts`

```ts
import componentImpl from './src/index.vue'
import { withInstall } from '@pureadmin/utils'

export const ComponentName = withInstall(componentImpl)

export default ComponentName
```

Both **named** and **default** exports are required:

- Named export → consumed by `types/global-components.d.ts`
- Default export → consumed by `main.ts`

### Step 4 — `src/main.ts`

Add next to other `// 全局注册` blocks:

```ts
// 全局注册 ComponentName
import ComponentName from '@/components/ComponentName/index'
app.component('ComponentName', ComponentName)
```

### Step 5 — `types/global-components.d.ts`

Add inside the **first** `GlobalComponents` block (next to `CustomButton`):

```ts
declare module 'vue' {
  export interface GlobalComponents {
    ComponentName: (typeof import('../src/components/ComponentName'))['ComponentName']
  }
}
```

Without this line, Volar cannot resolve props / emits / slots when consumers use the tag in templates.

### Step 6 — Consumer usage (no import)

```vue
<template>
  <ComponentName
    v-model="value"
    :prop-a="foo"
  />
</template>
```

## Anti-patterns

```ts
// ❌ Keeping the SFC under src/components/common/ while globally registering it
//    common/* 是按需 import 的目录，不要与全局组件混用

// ❌ Only exporting default (no named export)
export default withInstall(componentImpl)
//    global-components.d.ts 无法通过 ['ComponentName'] 取到类型

// ❌ Registering in main.ts but forgetting global-components.d.ts
//    运行时正常，但 Volar 不提示 props / emits / slots

// ❌ Entry file using kebab-case or a non-index name (src/components/number-input.ts)
//    与 CustomButton / ListModal / PureTableBar 约定不一致
```

## Final checklist

Before finishing, verify:

- [ ] Directory name is PascalCase
- [ ] Both `index.ts` (named + default export) and `src/index.vue` exist
- [ ] `main.ts` contains both the `import` line and the `app.component(...)` call
- [ ] `types/global-components.d.ts` has a matching entry
- [ ] Consumer `.vue` can use the component with NO `import`, and Volar shows props / emits

## Related

- Using existing globals in views: `.cursor/rules/create-views.mdc`
