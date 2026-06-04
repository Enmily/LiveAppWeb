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
  /* 记录 ID */
  id: number
  /* 用户 长ID */
  userId: string
  /* 用户 ID */
  idNum: number
  /** 白名单状态 */
  status: BigRWhitelistStatus | string
  /* 来源 */
  source: BigRWhitelistSource | string
  /* 自定义奖励金额 */
  rewardAmount: number | null
  /* 自定义奖励有效天数 */
  rewardExpireDays: number | null
  /* 最近弹窗时间 */
  lastPopupTime: string | null
  /* 权益使用时间 */
  consumedTime: string | null
  /* 消耗权益的币商充值订单号 */
  consumedOrderId: string | null
  /* 备注 */
  remark: string | null
  createUser: string
  createTime: string
  updateUser: string
  updateTime: string
}

export interface BigRWhitelistAddPayload {
  idNum: number
}
