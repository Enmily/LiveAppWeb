export interface GoldRechargeOrderFilter {
  nickname?: string
  payType?: number
  idNum?: number
  orderStatus?: number
  maxChargeNum?: number
  minChargeNum?: number
  chargeTime?: string[]
  refundTime?: string[]
}

export interface AdminRechargePayload {
  userId: string
  gold: number
  payMoney: number
}
