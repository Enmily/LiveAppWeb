// 幸运礼物出奖记录的Form表单过滤参数
export interface FilterParams {
  giftId: string
  timeRanger: string
  sendCount: number
  winMultiplier: string
  sendUserId: string
  receiveUserId: string
}
export interface GiftRecord {
  id: string
}

export interface GetGiftListParams {
  pageNo: number
  pageSize: number
  giftBusType: number
}

export interface DownloadFileParams {
  pageNo: number
  pageSize: number
  startTimeStr?: string
  endTimeStr?: string
  giftId?: string
  sendCount?: number
  winMultiplier?: number | string
  sendUserId?: string
  receiveUserId?: string
}
