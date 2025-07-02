import type { App, Component } from 'vue'
import { PlusSearch } from 'plus-pro-components'

const components = [PlusSearch]

// 引入plus-pro-components的search组件
export function usePlusProComponents(app: App) {
  // 全局注册组件
  components.forEach((component: Component) => {
    app.component(component.name, component)
  })
}
