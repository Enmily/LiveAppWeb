import type { CascaderOption } from 'element-plus'

/** 国家列表（二级）选项类型 */
interface CountryOptionsItem extends CascaderOption {
  label: string
  value: string
  disabled?: boolean
  children?: CountryOptionsItem[]
}

export { CountryOptionsItem }
