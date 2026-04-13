import type { CountryOptionsItem } from '@/types/common'
import { optionArrayToMap } from '@kiti/utils'
import { t } from '@/plugins/i18n'

/** 性别枚举, 0: 女, 1: 男 */
export enum Sex {
  FEMALE = 0,
  MALE = 1
}

/** 账号绑定类型枚举 */
export enum AccountBindTypeEnum {
  PHONE = -1,
  EMAIL = -2,
  APPLE = 4,
  GOOGLE = 5,
  FACEBOOK = 6,
  VK = 12
}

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
    label: '俄罗区 RU',
    value: 'RUS',
    disabled: false,
    children: [
      { label: '亚美尼亚 AM', value: 'AM' },
      { label: '阿塞拜疆 AZ', value: 'AZ' },
      { label: '白俄罗斯 BY', value: 'BY' },
      { label: '车臣 CE', value: 'CE' },
      { label: '格鲁吉亚 GE', value: 'GE' },
      { label: '吉尔吉斯斯坦 KG', value: 'KG' },
      { label: '哈萨克斯坦 KZ', value: 'KZ' },
      { label: '摩尔多瓦 MD', value: 'MD' },
      { label: '俄罗斯 RU', value: 'RU' },
      { label: '塔吉克斯坦 TJ', value: 'TJ' },
      { label: '土库曼斯坦 TM', value: 'TM' },
      { label: '乌克兰 UA', value: 'UA' },
      { label: '乌兹别克斯坦 UZ', value: 'UZ' }
    ]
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

// 国家选项
export const COUNTRY_OPTIONS_WITHOUT_ALL = COUNTRY_OPTIONS.filter(
  option => option.value !== 'ALL'
)

/** 国家完整路径映射 */
const COUNTRY_FULLY_PATH_MAP: {
  [key: string]: string[]
} = {}

const visitCountry = (country: CountryOptionsItem, path: string[]) => {
  if (country.children) {
    country.children.forEach(child => {
      visitCountry(child, [...path, country.value])
    })
  }
  if (!country.disabled) {
    COUNTRY_FULLY_PATH_MAP[country.value] = [...path, country.value]
  }
}

COUNTRY_OPTIONS.forEach(item => {
  visitCountry(item, [])
})

/** 地区枚举（基础：TR/AR/RU；可选：CN/OTHER） */
export enum RegionEnum {
  TR = 'TR',
  AR = 'AR',
  RU = 'RU',
  CN = 'CN',
  EN = 'EN',
  OTHER = 'OTHER'
}

/** 区域选项（基础：TR、AR、RU） */
const REGIONS = [
  {
    label: t('regions.tr'),
    value: RegionEnum.TR
  },
  {
    label: t('regions.ar'),
    value: RegionEnum.AR
  },
  {
    label: t('regions.ru'),
    value: RegionEnum.RU
  }
]

/** 可拆分选项：CN */
const REGION_CN_OPTION = {
  label: 'CN',
  value: RegionEnum.CN
}

/** 可拆分选项：EN */
const REGION_EN_OPTION = {
  label: 'EN',
  value: RegionEnum.EN
}

/** 可拆分选项：OTHER */
const REGION_OTHER_OPTION = {
  label: 'OTHER',
  value: RegionEnum.OTHER
}

/** 可拆分选项：ALL */
const REGION_ALL_OPTION = {
  label: t('common.all'),
  value: ''
}

/** 配置启用状态枚举 */
export enum ConfigStatus {
  /** 启用 */
  ON = '1',
  /** 未启用 */
  OFF = '0'
}

const regionMap = optionArrayToMap(REGIONS)

export {
  COUNTRY_OPTIONS,
  REGIONS,
  REGION_CN_OPTION,
  REGION_EN_OPTION,
  REGION_OTHER_OPTION,
  REGION_ALL_OPTION,
  COUNTRY_FULLY_PATH_MAP,
  regionMap
}
