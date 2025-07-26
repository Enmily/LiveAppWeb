/**
 * @name optionArrayToMap
 * @description 将 [{ label1: 'xxx', value1: 'xxx' }, ...] 格式的数组
 * 转换为 { value1: label1, value2: label2 } 的 map 对象
 * @param arr 源数组
 * @param valueKey value 字段名，默认 'value'
 * @param labelKey label 字段名，默认 'label'
 * @returns 转换后的 map 对象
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
 * @name downloadBlob
 * @description 下载二进制文件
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
 * @name isObjChange
 * @description 检查两个对象是否有差异
 * @param obj1 源对象
 * @param obj2 目标对象
 * @returns {boolean} 如果两个对象有差异则返回 true，否则返回 false
 */
const isObjChange = (
  obj1: Record<string, any>,
  obj2: Record<string, any>
): boolean => {
  const keys1 = Object.keys(obj1)
  const keys2 = Object.keys(obj2)

  if (keys1.length !== keys2.length) {
    return true
  }

  return JSON.stringify(obj1) !== JSON.stringify(obj2)
}

export {
  optionArrayToMap,
  downloadBlob,
  formatNumberWithCommas,
  filterEmptyParams,
  isObjChange
}
