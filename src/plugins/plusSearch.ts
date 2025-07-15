import type { App } from 'vue'
import { PlusSearch } from 'plus-pro-components'

// 引入plus-pro-components的search组件
export function usePlusProComponents(app: App) {
  app.component('PlusSearch', PlusSearch)
}
