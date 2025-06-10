/**
 * 将 [{ label1: 'xxx', value1: 'xxx' }, ...] 格式的数组
 * 转换为 { value1: label1, value2: label2 } 的对象
 * @param arr 源数组
 * @param valueKey value 字段名，默认 'value'
 * @param labelKey label 字段名，默认 'label'
 */
export const optionArrayToMap = <T extends Record<string, any>>(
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
