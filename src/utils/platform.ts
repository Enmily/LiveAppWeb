/**
 * 平台代码映射
 */
export const PLATFORM_MAP = {
  '1': 'Android',
  '2': 'iOS',
  '3': 'All'
} as const

/**
 * 获取平台显示名称
 * @param platformCode 平台代码
 * @returns 平台显示名称
 */
export const getPlatformName = (platformCode: string | number): string => {
  const code = platformCode.toString()

  return PLATFORM_MAP[code as keyof typeof PLATFORM_MAP] || code
}
