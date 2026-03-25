import { defineComponent, h, useAttrs } from 'vue'
import type { App } from 'vue'
import { PlusSearch } from 'plus-pro-components'

const PreventEnterPlusSearch = defineComponent({
  name: 'PlusSearch',
  setup(_, { slots }) {
    const attrs = useAttrs()
    const handleKeydown = (event: KeyboardEvent) => {
      if (event.key === 'Enter') {
        event.preventDefault()
      }
      const origin = attrs.onKeydown

      if (Array.isArray(origin)) {
        origin.forEach(handler => handler?.(event))
        return
      }
      if (typeof origin === 'function') {
        origin(event)
      }
    }

    return () =>
      h(
        PlusSearch as any,
        {
          ...attrs,
          onKeydown: handleKeydown
        },
        slots
      )
  }
})

export function usePlusProComponents(app: App) {
  app.component('PlusSearch', PreventEnterPlusSearch)
}
