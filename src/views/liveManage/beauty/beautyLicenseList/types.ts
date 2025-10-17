export interface ListFilter {
  name: string
  enabled: string
}

export interface EditLicenseParamsType {
  remark?: string
  name?: string
  platform?: string
  type?: string
  useFlag?: number
  fileUrl?: string
}

export interface formLicenseParamsType {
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
