import type { UploadUserFile } from 'element-plus'

export interface ListFilter {
  tagName: string
  resourceName: string
  type: string
  useFlag: string
}

export interface TagListFilter {
  tagName: string
  type: string
}

export interface EditTagParamsType {
  tabEn: string
  tabTr: string
  tabAr: string
  tabRu: string
  type: string
  sort: number
  remark: string
  id: string
}

/** 与 kiti-admin / kiti-live BeautyDto 驼峰字段一致 */
export interface EditBeautyParamsType {
  resourceId?: string
  sort?: string | number
  resourceSort?: string | number
  type?: string
  remark?: string
  fileList?: UploadUserFile[]
  useFlag?: boolean
  /** TAG 多语言，对应 tabEn / tabTr / tabAr / tabRu */
  tabEn?: string
  tabTr?: string
  tabAr?: string
  tabRu?: string
  /** 素材多语言，对应 resourceEn / resourceTr / resourceAr / resourceRu */
  resourceEn?: string
  resourceTr?: string
  resourceAr?: string
  resourceRu?: string
  fileIconList?: UploadUserFile[]
  resourceType?: string
  tagId?: string
  tagOptions?: Record<string, unknown>[]
  platform?: string
  keyValue?: string
  path?: string
  rValue?: string
  gValue?: string
  bValue?: string
  intensityType?: string
  defaultValue?: string
  kind?: string
}
