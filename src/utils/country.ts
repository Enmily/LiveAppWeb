import { COUNTRY_OPTIONS, RegionEnum } from '@/constants/common'

/**
 * 根据国家码获取区域码
 * @param countryCode 国家码
 * @returns 区域码
 */
export const getAreaCodeByCountryCode = (countryCode: string): string => {
  // 查找国家码对应的区域码
  for (const area of COUNTRY_OPTIONS) {
    if (area.value === countryCode) {
      // 顶级选项（TR、OTHER、ALL）
      return countryCode
    }
    if (area.children) {
      for (const country of area.children) {
        if (country.value === countryCode) {
          // 子级选项，返回父级区域码
          if (area.value === 'RUS') {
            // 俄罗斯特殊处理，返回 RU 区域码
            return RegionEnum.RU
          }
          return area.value
        }
      }
    }
  }
  return countryCode // 默认返回国家码本身
}

/**
 * 将国家列表转换为级联选择器的路径数组
 * @param countryList 国家列表
 * @returns 级联选择器路径数组
 */
export const buildCountrySelectionPaths = (
  countryList: Array<{ country?: string; area?: string }>
): string[][] =>
  countryList
    .filter(item => item.country)
    .map(item => {
      const countryCode = item.country!
      const areaCode = item.area || getAreaCodeByCountryCode(countryCode)

      // 如果是 ALL，返回 [['ALL']]
      if (countryCode === 'ALL') {
        return ['ALL']
      }

      // 如果是中东国家，返回 [ME, countryCode]
      if (areaCode === 'ME') {
        return [areaCode, countryCode]
      }

      // 如果是俄区，返回 [RU, countryCode]
      if ([RegionEnum.RU, 'RUS'].includes(areaCode)) {
        return ['RUS', countryCode]
      }

      // 土耳其、其他等顶级选项直接返回国家代码
      return [countryCode]
    })

/**
 * 将单个国家码转换为级联选择器路径
 * @param countryCode 国家码
 * @returns 级联选择器路径数组
 */
export const buildSingleCountrySelectionPath = (
  countryCode: string
): string[][] => {
  const areaCode = getAreaCodeByCountryCode(countryCode)

  // 如果是 ALL，返回 [['ALL']]
  if (countryCode === 'ALL') {
    return [['ALL']]
  }
  // 如果是中东国家，返回 [ME, countryCode]
  if (areaCode === 'ME') {
    return [['ME', countryCode]]
  }

  // 如果是俄区，返回 [RU, countryCode]
  if ([RegionEnum.RU, 'RUS'].includes(areaCode)) {
    return [['RUS', countryCode]]
  }

  // 其他顶级选项直接返回国家代码
  return [[countryCode]]
}
