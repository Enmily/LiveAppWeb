export interface GoldMerchantSuggestedPriceSearchParams {
  gold?: number
  sendGold?: number
}

export interface GoldMerchantSuggestedPriceListParams
  extends GoldMerchantSuggestedPriceSearchParams {
  pageNo: number
  pageSize: number
}

export interface GoldMerchantSuggestedPriceListItem {
  id: string
  gold: number
  sendGold: number
  price: number
  productId: string
  firstFlag: number
  firstPrice: number
  firstSendGold: number
  payType: PayTypeEnum
  sort: number
  createBy: string
  createTime: string
  updateBy: string
  updateTime: string
}

export enum PayTypeEnum {
  GoldMerchant = 99
}

export interface GoldMerchantSuggestedPriceFormData {
  id: string
  gold: number
  price: number
  payType: PayTypeEnum
}
