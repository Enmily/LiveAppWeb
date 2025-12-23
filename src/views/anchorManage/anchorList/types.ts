export interface AnchorListFilter {
  idNum?: number
  nickname?: string
  unionId?: string
  time?: string[]
  shortCountryCodeList?: string[]
}
export interface AnchorInfo {
  id: string
  userId: string
  idNum: number
  name: string
  sex: number
  createTime: string
  createBy: string
  remark: string
  status: number
  nickname: string
  avatar: string
  shortCountryCode: string
}

export interface EditAnchorParamsType {
  unionId?: string
  remark?: string
}
