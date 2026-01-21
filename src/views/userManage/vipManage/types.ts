import type { PromotionType, Sex } from './pageConfig'

export interface VipManageSearchParams {
  idNum?: string
  nickname?: string
  unionId?: number | string
  country?: string[] | string
  vipLevel?: number | string
  promotionType?: number | string
  /** @deprecated */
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
  userId?: string
  idNum?: number
  userName?: string
  nickname?: string
  vipLevel?: number
  remake?: string
  interveneStartTime?: string
  interveneEndTime?: string
  sex?: Sex
  shortCountryCode: string
  unionName?: string
  unionId?: string
  promotionTime?: string
  promotionType?: PromotionType
  updateBy: string
  /** 干预状态 1是 0否 */
  status?: number
  /** svip积分余额 */
  svipPointBalance?: number
  latestSvipUserInfo?: LatestSvipUserInfo
  /** svip生效状态 */
  svipEffectiveStatus?: boolean
  /** svip生效时间 */
  svipStartTime?: string
  /** svip失效时间 */
  svipEndTime?: string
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

export interface LatestSvipUserInfo {
  whatsapp: string
  externalIdentity: Array<{
    /** 平台名称 */
    appName: string
    /** 等级 */
    level: string
    /** 账号ID */
    accountId: string
  }>
  /** 截图 */
  screenshots: string[]
  /** 提交时间 */
  createTime: string
}
