import type { CountryOptionsItem } from '@/types/common'
import { optionArrayToMap } from '@kiti/utils'
import { t } from '@/plugins/i18n'

/** 国家选项，ME、TR、OTHER、ALL */
const COUNTRY_OPTIONS: CountryOptionsItem[] = [
  {
    label: '中东 ME',
    value: 'ME',
    disabled: false,
    children: [
      { label: '沙特 SA', value: 'SA' },
      { label: '阿联酋 AE', value: 'AE' },
      { label: '科威特 KW', value: 'KW' },
      { label: '伊拉克 IQ', value: 'IQ' },
      { label: '卡塔尔 QA', value: 'QA' },
      { label: '埃及 EG', value: 'EG' },
      { label: '巴林 BH', value: 'BH' },
      { label: '也门 YE', value: 'YE' },
      { label: '阿曼 OM', value: 'OM' },
      { label: '约旦 JO', value: 'JO' },
      { label: '叙利亚 SY', value: 'SY' },
      { label: '黎巴嫩 LB', value: 'LB' },
      { label: '利比亚 LY', value: 'LY' },
      { label: '突尼斯 TN', value: 'TN' },
      { label: '阿尔及利亚 DZ', value: 'DZ' },
      { label: '摩洛哥 MA', value: 'MA' },
      { label: '苏丹 SD', value: 'SD' },
      { label: '毛里塔尼亚 MR', value: 'MR' },
      { label: '索马里 SO', value: 'SO' },
      { label: '吉布提 DJ', value: 'DJ' },
      { label: '科摩罗 KM', value: 'KM' },
      { label: '巴勒斯坦 PS', value: 'PS' },
      { label: '伊朗 IR', value: 'IR' },
      { label: '以色列 IL', value: 'IL' }
    ]
  },
  {
    label: '土耳其 TR',
    value: 'TR',
    disabled: false
  },
  {
    label: '其他 OTHER',
    value: 'OTHER',
    disabled: false
  },
  {
    label: 'ALL',
    value: 'ALL'
  }
]

/** 区域选项，仅 AR、TR */
const REGIONS = [
  {
    label: t('regions.ar'),
    value: 'AR'
  },
  {
    label: t('regions.tr'),
    value: 'TR'
  }
]
const regionMap = optionArrayToMap(REGIONS)

export { COUNTRY_OPTIONS, REGIONS, regionMap }
