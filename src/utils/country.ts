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

/**
 * 把 CountryCascader 抛出来的「叶子国家码集合」按"父级全选 → 折叠为业务大区码"重整。
 *
 * 仅在调用方明确「后端按业务大区语义筛选」时才用（如 SVIP 商城后台 / SVIP 积分流水），
 * 避免在请求体里塞 24 个中东国家码再让后端升维：折叠后请求体里直接是 `["AR"]`，
 * 运营在网络面板就能立刻看出筛的是哪个大区。
 *
 * 不破坏 CountryCascader 公共组件：本函数仅做「叶子集合 → 折叠集合」的纯函数转换，
 * 其它业务方继续使用默认的叶子语义即可。
 *
 * 折叠规则：
 *  - 当 ME（中东）下所有可选叶子都在 leaves 中 → 把这些叶子剔除并加入 `AR`；
 *  - 当 RUS（俄罗区）下所有可选叶子都在 leaves 中 → 把这些叶子剔除并加入 `RU`；
 *  - 其它顶级（TR、OTHER、CN、ALL）保持原样；
 *  - 未在 ME/RUS 下挂载的国家码（外部传入的自定义 options）也保持原样。
 */
export const collapseLeavesToRegionCodes = (leaves: string[]): string[] => {
  if (!leaves?.length) {
    return []
  }
  const set = new Set(leaves)
  const result = [...leaves]

  const tryCollapseGroup = (parentValue: string, regionCode: string) => {
    const parent = COUNTRY_OPTIONS.find(item => item.value === parentValue)
    const children = parent?.children

    if (!children?.length) {
      return
    }
    const childValues = children.map(c => c.value)

    if (!childValues.every(v => set.has(v))) {
      return
    }
    // 删掉该父级下的所有叶子，再追加大区码；保持 result 里其它 code（如 TR / OTHER）的相对位置
    for (const v of childValues) {
      const idx = result.indexOf(v)

      if (idx >= 0) {
        result.splice(idx, 1)
      }
    }
    result.push(regionCode)
  }

  tryCollapseGroup('ME', 'AR')
  tryCollapseGroup('RUS', RegionEnum.RU)

  return result
}
