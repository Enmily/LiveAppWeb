export enum GameCoinTypeEnum {
  /** 官方操作 */
  ADMIN_CHANGE = 18,
  /** 下注 */
  GAME_BET = 19,
  /** 过期 */
  EXPIRE = 20,
  /** 返奖 */
  PAYOUT = 21,
  /** 充值退款 */
  // PAY_REFUND = 22, // 二期功能，暂时注释
  /** 活动 */
  /** 额度解冻 */
  UNFREEZE = 22,
  ACTIVITY = 23
}

export interface GameCoinSearchParams {
  /** 用户短ID */
  userId?: string
  /** 游戏名称 */
  gameName?: string
  /** 轮次ID */
  gameRoundId?: string
  /** 流水类型 后台、返利、游戏 */
  typeList?: GameCoinTypeEnum[]
  /** 收支类型 1-收入 2-支出 */
  sign?: 1 | 2
  /** 开始时间 */
  startTime?: string
  /** 结束时间 */
  endTime?: string
  /** 时间范围 */
  timeRange?: [string, string]
}

export type GameCoinListParams = GameCoinSearchParams & PageRequestParams

export interface GameCoinListItem {
  /** 流水ID */
  id: string
  /** 用户短ID */
  userId: number
  /** 用户昵称 */
  userName: string
  /** 流水标题 */
  title: string
  /** 游戏名称 */
  gameName: string
  /** 轮次ID */
  gameRoundId: string
  /** 流水类型 后台、返利、游戏 */
  type: GameCoinTypeEnum
  /** 流水金额 */
  amount: number
  /** 余额 */
  balance: number
  /** 收支类型 1-收入 2-支出 */
  sign: 1 | 2
  /** 时间 */
  dateTime: string
}

export interface GameCoinAddFormData {
  /** 用户ID */
  userId?: number
  /** 游戏币状态 */
  status?: number
  /** 金额 */
  amount?: number
  /** 操作标题 */
  title?: string
  /** 是否锁定 0-否 1-是 */
  isLock?: 0 | 1
  /** 是否弹窗 */
  isPop?: 0 | 1
  /** 是否定时扣减 0-永久 1-定时 */
  effectiveFlag?: 0 | 1
}
