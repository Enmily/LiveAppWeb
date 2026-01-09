import { DressTagTypeEnum, type I18nData } from '../types'
import { getDressUpTagDict, getDressUpTagDictItem } from '@/api/dressUp/list'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

const cached = {} as Record<DressTagTypeEnum, I18nData>

export function useTags() {
  // map 装扮标签类型 值为字典编码，配置在旧后台的数据字典中
  const TAG_TYPE_TO_DICT_CODE_MAP = {
    [DressTagTypeEnum.HONOR_LEVEL]: 'dress_up_honor_tag',
    [DressTagTypeEnum.SVIP]: 'dress_up_svip_tag',
    [DressTagTypeEnum.RANK]: 'dress_up_rank_tag',
    [DressTagTypeEnum.FIRST_CHARGE]: 'dress_up_first_charge_tag',
    [DressTagTypeEnum.FAMILY]: 'dress_up_family_tag'
  }

  const getTagDict = async (tagType: DressTagTypeEnum) => {
    try {
      if (cached[tagType]) {
        return cached[tagType]
      }
      const dictCode = TAG_TYPE_TO_DICT_CODE_MAP[tagType]
      const dictIdRes = await getDressUpTagDict({
        pageNo: 1,
        pageSize: 10,
        dictCode
      })
      const dictId = dictIdRes.result?.records?.[0]?.id
      const res = await getDressUpTagDictItem({
        pageNo: 1,
        pageSize: 10,
        dictId
      })

      cached[tagType] = res.result?.records?.reduce((prev, cur) => {
        prev[cur.itemText] = cur.itemValue
        return prev
      }, {} as I18nData)
      return cached[tagType]
    } catch (error) {
      console.error(error)
      message(t('dressUp.list.tips.getTagDictError'), {
        type: 'error'
      })
    }
  }

  return {
    getTagDict
  }
}
