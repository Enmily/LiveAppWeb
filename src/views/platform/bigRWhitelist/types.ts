/** 白名单状态 */
export enum BigRWhitelistStatus {
  ACTIVE = 'ACTIVE',
  CONSUMED = 'CONSUMED',
  REMOVED = 'REMOVED'
}

/** 来源 */
export enum BigRWhitelistSource {
  MANUAL = 'MANUAL'
}

export type BigRWhitelistSearchParams = Record<string, never>

export interface BigRWhitelistRecord {
  id: number
  userId: string
  idNum: number
  status: BigRWhitelistStatus | string
  source: BigRWhitelistSource | string
  rewardAmount: number | null
  rewardExpireDays: number | null
  lastPopupTime: string | null
  consumedTime: string | null
  consumedOrderId: string | null
  remark: string | null
  createUser: string
  createTime: string
  updateUser: string
  updateTime: string
}

export interface BigRWhitelistAddPayload {
  idNum: number
}
