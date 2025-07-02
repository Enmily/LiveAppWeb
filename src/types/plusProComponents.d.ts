// src/types/plus-pro-components.d.ts
import type { PlusColumn } from 'plus-pro-components'

// 声明全局可用的类型
declare global {
  // 单个列定义类型
  type PlusColumnType = PlusColumn

  // 列数组类型
  type PlusColumnsType = PlusColumn[]

  // 搜索选项类型
  type PlusSearchOptions = Parameters<typeof PlusSearch>[0]['options']
}
