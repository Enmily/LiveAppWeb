export interface GoldManageFilter {
  gold: number
  sendGold: number
  payType: string
}

export interface GoldManageListRow {
  id: number
  gold: number
  sendGold: number
  price: number
  productId: string
  firstFlag: number
  firstSendGold: number
  payType: number
  sort: number
  createBy: string
  updateBy: string
  updateTime: string
}

export interface AddGoldManageParams {
  gold: number
  sendGold: number
  price: number
  payType: number
  productId: string
  firstFlag: number
  firstSendGold: number
}
