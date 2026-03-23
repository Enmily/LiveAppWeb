import type { ConfigStatus } from '@/constants/common'

// 搜索参数类型
export interface DictSearchParams {
  /** 字典名称 */
  dictName?: string
  /** 字典编号 */
  dictCode?: string
  /** 页码 */
  pageNo?: number
  /** 每页数量 */
  pageSize?: number
  /** 字典ID */
  dictId?: string
}

export interface DictItemSearchParams {
  /** 字典ID */
  dictId?: string
  /** 字典项文本 */
  itemText?: string
  /** 字典项英文 */
  itemTextEn?: string
  /** 字典项土耳其语 */
  itemTextTr?: string
  /** 状态 */
  status?: ConfigStatus
}

// 字典项类型
export interface DictRecord {
  /** ID */
  id?: string
  /** 字典名称 */
  dictName: string
  /** 字典编号 */
  dictCode: string
  /** 描述 */
  description?: string
}

/** 字典项类型 */
export interface DictItemRecord {
  /** 字典ID */
  dictId?: string
  /** ID */
  id: string
  /** 字典项文本 */
  itemText: string
  /** 字典项英文 */
  itemTextEn: string
  /** 字典项土耳其语 */
  itemTextTr: string
  /** 字典项值 */
  itemValue: string
  /** 描述 */
  description?: string
  /** 描述（英文） */
  descriptionEn?: string
  /** 描述（土耳其语） */
  descriptionTr?: string
  /** 状态：0-正常，1-停用 */
  status?: ConfigStatus
  /** 排序 */
  sortOrder?: number
}

// 编辑字典参数类型
export interface DictForm {
  /** ID，新增时不需要 */
  id?: string
  /** 字典名称 */
  dictName: string
  /** 字典编号 */
  dictCode: string
  /** 描述 */
  description?: string
}
