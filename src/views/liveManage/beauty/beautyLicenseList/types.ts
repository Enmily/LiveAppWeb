export interface ListFilter {
  name: string
  enabled: string
}

export interface EditLicenseParamsType {
  id?: string
  remark?: string
  name?: string
  platform?: string
  type?: string
  useFlag?: number
  fileUrl?: string
}

export interface formLicenseParamsType {
  id?: string
  remark?: string
  name?: string
  platform?: string
  type?: string
  useFlag?: boolean
  fileUrl?: {
    name: string
    url: string
  }[]
}
