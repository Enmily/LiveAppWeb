import type { DressTagTypeEnum, I18nData } from '../types'
import { getDressUpTagDict } from '@/api/dressUp/list'

const cached = {} as Record<DressTagTypeEnum, I18nData>

export function useTags() {
  // 装扮标签字典ID 从上到下依次为 荣誉等级标签 SVIP标签 榜单标签 首冲标签
  const TAG_DICT_ARRAY = [
    '1980197364552372225',
    '1980258351468986370',
    '1980533019480326145',
    '1980533705249030146'
  ]

  const getTagDict = async (tagType: DressTagTypeEnum) => {
    if (cached[tagType]) {
      return cached[tagType]
    }
    const dictId = TAG_DICT_ARRAY[tagType - 1]
    const res = await getDressUpTagDict({ pageNo: 1, pageSize: 10, dictId })

    cached[tagType] = res.result?.records?.reduce((prev, cur) => {
      prev[cur.itemText] = cur.itemValue
      return prev
    }, {} as I18nData)
    return cached[tagType]
  }

  return {
    getTagDict
  }
}
