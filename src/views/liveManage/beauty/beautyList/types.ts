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
  tab_en: string
  tab_tr: string
  tab_ar: string
  tabRu: string
  type: string
  sort: number
  remark: string
  id: string
}

export interface EditBeautyParamsType {
  resourceId?: string
  sort?: string | number
  resourceSort?: string
  resouceSort?: string | number
  type?: string
  remark?: string
  fileList?: UploadUserFile[]
  useFlag?: boolean
  tabNameMap?: Record<string, string>
  resourceNameMap?: Record<string, string>
  tab_en?: string
  tab_tr?: string
  tab_ar?: string
  tabRu?: string
  resource_en?: string
  resource_tr?: string
  resource_ar?: string
  resourceRu?: string
  fileIconList?: UploadUserFile[]
  resourceType?: string
  tagId?: string
  tagOptions?: Record<string, string>[]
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
