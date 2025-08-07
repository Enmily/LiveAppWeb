export enum MerchantTypeEnum {
  FIRST = 1,
  SECOND = 2
}

export enum GoldMerchantStatusEnum {
  ACTIVE = 0,
  FREEZE = 1
}

export interface GoldMerchantSearchParams {
  startTime?: string
  endTime?: string
  idNum?: number
  nickName?: string
  sellingCountryCodes?: string[]
  merchantType?: MerchantTypeEnum
  forTest?: number
}

export interface GoldMerchantListParams extends GoldMerchantSearchParams {
  pageNo: number
  pageSize: number
}

export interface GoldMerchantListItem {
  id: string
  userId: string
  idNum: number
  nickname: string
  sex: '男' | '女' | ''
  whatsapp: string
  avatar: string
  gold: number
  recharge: number
  sell: number
  orderNum: number
  status: number
  createTime: string
  sellingCountryCodes: string[]
  merchantType: number
  forTest: number
  parentId: string
  maxChildNum: number
  allowOrderAllocation: number
  remark?: string
}

export interface GoldMerchantDetail extends GoldMerchantListItem {
  parent?: GoldMerchantListItem
  childs?: GoldMerchantListItem[]
}

export interface GoldMerchantAddFormData {
  userId: string
  merchantType: number
  whatsapp?: string
  orderNum?: number
  parentId?: string
  forTest: number
  sellingCountryCodes?: string[]
  remark?: string
}

export interface GoldMerchantEditFormData {
  id: string
  whatsapp?: string
  maxChildNum?: number
  childIds?: string[]
  orderNum?: number
  forTest: number
  sellingCountryCodes?: string[]
  remark?: string
}
