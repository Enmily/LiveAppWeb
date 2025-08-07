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

export { optionArrayToMap, downloadBlob, formatNumberWithCommas }
