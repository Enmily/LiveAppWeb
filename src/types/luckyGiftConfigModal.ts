export interface LuckProbabilityReq {
  winMultiplier: number // 出奖倍数
  winProbability: number // 出奖概率
}

export interface LuckConfig {
  bigLuckMultiplier: number // 大奖倍数
  luckProbabilityReqList: LuckProbabilityReq[] // 出奖倍数概率列表
  sendCount: number // 单次送礼个数
}

export interface LuckGiftConfigVo {
  giftId?: string // 礼物ID
  luckConfigList: LuckConfig[] // 配置列表
}
