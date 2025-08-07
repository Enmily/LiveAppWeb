export interface GoldManageFilter {
  taskId: number
  userId: number
  sign: string
  type: number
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
