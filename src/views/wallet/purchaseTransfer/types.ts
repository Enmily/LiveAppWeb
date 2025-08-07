export interface FilterParams {
  pageNo?: number
  pageSize?: number
  hostNickname: string
  hostId: string
  merchantNickname: string
  merchantId: string
  transactionStatus: string
  transactionType: string
  transactionTime?: string[]
  startTime?: string
  endTime?: string
}

export interface RecordsRow {
  id: string
  orderId: string
  transactionStatus: number
  merchantId: string
  hostId: number
  hostNickname: string
  merchantNickname: string
  transactionPoints: number
  transactionGold: number
  transactionType: number
  createTime: string
  transactionEndTime: string
  officialWithdrawTime: string
  officialWithdrawOperator: string
}
