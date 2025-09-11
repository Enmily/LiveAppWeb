export interface VipManageSearchParams {
  idNum?: string
  nickname?: string
  unionId?: number | string
  country?: string[] | string
  vipLevel?: number | string
  promotionType?: number | string
  registerTime?: [string, string]
  status?: number | string
  startRegisterTime?: string
  endRegisterTime?: string
  pageNo?: number
  pageSize?: number
}

// types
export type SubmitPayload = {
  userId: number | string
  userName: string
  vipLevel: number
  remake?: string
  startTime: string
  endTime: string
}

export interface VipRecord {
  userId?: number | string
  idNum?: number | string
  userName?: string
  nickname?: string
  vipLevel?: number
  remake?: string
  interveneStartTime?: string
  interveneEndTime?: string
}

// 查询干预VIP响应类型
export interface QueryInterveneVipResponse {
  userId: string | number
  vipLevel: number
  interveneStartTime: string
  interveneEndTime: string
  status: number
  createTime: string
  updateTime: string
}
export interface VipFormData {
  userId: string | number
  userName: string
  vipLevel: number | undefined
  remake: string
  timeRange: [string, string] | []
}
