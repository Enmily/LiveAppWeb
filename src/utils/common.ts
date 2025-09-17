/**
 * 将 [{ label1: 'xxx', value1: 'xxx' }, ...] 格式的数组
 * 转换为 { value1: label1, value2: label2 } 的对象
 * @param arr 源数组
 * @param valueKey value 字段名，默认 'value'
 * @param labelKey label 字段名，默认 'label'
 */
const optionArrayToMap = <T extends Record<string, any>>(
  arr: T[],
  valueKey: string = 'value',
  labelKey: string = 'label'
): Record<string, string> => {
  const map: Record<string, string> = {}

  return arr.reduce((acc, item) => {
    if (item[valueKey] !== undefined && item[labelKey] !== undefined) {
      acc[item[valueKey]] = item[labelKey]
    }
    return acc
  }, map)
}

/**
 * downloadBlob
 * 下载二进制文件
 * @param blob 二进制文件
 * @param filename 文件名
 */
const downloadBlob = (blob: Blob, filename: string) => {
  try {
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.setAttribute('download', filename)
    link.style.display = 'none'

    document.body.appendChild(link)
    link.click()

    // 清理
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
  } catch (error) {
    console.error('文件下载失败:', error)
    throw new Error('文件下载失败')
  }
}

/**
 * 格式化数字，每 x 位数字用符号隔开
 * @param number 要格式化的数字
 * @param decimal 分组的数字位数，默认 3
 * @param symbol 用于分隔的符号，默认 ','
 * @returns 格式化后的数字字符串
 */
const formatNumberWithCommas = (
  number: number | string,
  decimal: number = 3,
  symbol: string = ','
) => {
  const value = number + ''
  const reg = new RegExp(`\\B(?=(\\d{${decimal}})+(?!\\d))`, 'g')

  return value.replace(reg, symbol)
}

/**
 * 从 cookie 中获取所有 cookie 键值对
 * @returns cookie 键值对对象
 */
const getCookies = (): Record<string, string> => {
  const cookies: Record<string, string> = {}

  if (typeof document !== 'undefined') {
    document.cookie.split(';').forEach(cookie => {
      const [name, value] = cookie.split('=').map(c => c.trim())

      cookies[name] = decodeURIComponent(value)
    })
  }
  return cookies
}

/**
 * 从 cookie 中获取 token
 * @returns token 字符串，如果不存在则返回空字符串
 */
const getTokenFromCookies = (): string => {
  try {
    const authToken = getCookies()['authorized-token']

    if (!authToken) {
      return ''
    }
    return JSON.parse(authToken).token || ''
  } catch (e) {
    console.error('解析 token 失败:', e)
    return ''
  }
}

/**
 * @name filterEmptyParams
 * @description 返回一个新对象接收过滤对象中的合法的属性值，在有效值列表中的属性也会保留
 * @param params 需要处理的参数对象
 * @param validValues 有效值数组，默认为 [0]，这些值即使不合法也会保留在新对象中
 * @returns 过滤后的新参数对象
 * @example
 * ```typescript
 * const params = { a: 1, b: 0, c: null, d: undefined, e: '' }
 * const validValues = [0]
 * const result = filterEmptyParams(params)
 * // 结果: { a: 1, b: 0 } (c d e 被移除)
 * ```
 */
const filterEmptyParams = (
  params: Record<string, any>,
  validValues: Array<any> = [0]
) => {
  const newParams: Record<string, any> = {}

  for (const [key, value] of Object.entries(params)) {
    if (value || validValues.includes(value)) {
      newParams[key] = value
    }
  }
  return newParams
}

/**
 * @name pick
 * @description 从对象中提取指定的属性，返回一个新对象
 * @param obj 源对象
 * @param keys 要提取的属性名数组
 * @returns 包含指定属性的新对象
 * @example
 * ```typescript
 * const obj = { a: 1, b: 2, c: 3, d: 4 }
 * const result = pick(obj, 'a', 'c')
 * // 结果: { a: 1, c: 3 }
 *
 * // 在表单初始化时使用
 * const formData = pick(record, 'nickname', 'idNum', 'unionName', 'videoUrl')
 * ```
 */
const pick = (
  obj: Record<string, unknown>,
  ...keys: string[]
): Record<string, unknown> => {
  const result: Record<string, unknown> = {}

  keys.forEach(key => {
    if (obj.hasOwnProperty(key)) {
      result[key] = obj[key]
    }
  })
  return result
}

export {
  optionArrayToMap,
  downloadBlob,
  formatNumberWithCommas,
  filterEmptyParams,
  pick,
  getCookies,
  getTokenFromCookies
}
