export interface WithdrawalTableRow {
  userId: string
  id: string
  outTradeNo: string
  idNum: number
  userType: string
  payType: number
  nickname: string
  channelType: string
  channelAccount: string
  unionName: string
  unionID: string
  isAnchor: number
  isMerchant: number
  isBoss: number
  fee: number
  feeShow: string
  payMoney: number
  payMoneyShow: string
  requestMoney: number
  withdrawalTime: string
  updateTime: string
  updateTimeShow: string
  createTime: string
  orderStatus: number
  country: string
}

export interface WithdrawalSearchParams {
  idNum?: number
  outTradeNo?: string
  operator?: string
  unionId?: string
  payType?: number
  channelCodes?: string[]
  orderStatus?: number
  applyTime?: string[]
  selections?: string
  pageNo?: number
  pageSize?: number
}

export interface PayTypeChannel {
  payType: number
  payTypeName: string
  channelNames: string[]
}

export interface UnionOption {
  id: string
  userId: string
  idNum: number
  name: string
  sex: number
  createTime: string
  updateTime: string
  createBy: string
  updateBy: string
  remark: string
  status: number
  nickname: string
  avatar: string
  shortCountryCode: string
  label?: string
  value?: number
}
