/**
 * Grafana榜单相关类型定义
 */

/** 榜单类型枚举 */
export enum RankCategoryEnum {
  /** 直播收礼 */
  LIVE_GIFT = 'LIVE_GIFT',
  /** 直播送礼 */
  LIVE_GIFT_SENDER = 'LIVE_GIFT_SENDER',
  /** 游戏赢家 */
  GAME_WINNER = 'GAME_WINNER',
  /** 斋月礼物 */
  RAMADAN_GIFT = 'RAMADAN_GIFT',
  /** 斋月礼物送礼 */
  RAMADAN_GIFT_SENDER = 'RAMADAN_GIFT_SENDER',
  /** 充值榜单 */
  RECHARGE_RANK = 'RECHARGE_RANK',
  /** 宰牲节活动收礼 */
  EID_AL_ADHA_GIFT = 'EID_AL_ADHA_GIFT',
  /** 宰牲节活动送礼 */
  EID_AL_ADHA_GIFT_SENDER = 'EID_AL_ADHA_GIFT_SENDER',
  /** selected 主播榜单 */
  SELECTED_ANCHOR_GIFT_RANK = 'SELECTED_ANCHOR_GIFT_RANK',
  /** challenger 主播收礼榜单 */
  CHALLENGER_ANCHOR_GIFT_RANK = 'CHALLENGER_ANCHOR_GIFT_RANK'
}

/** 榜单周期类型 */
export enum RankCycleTypeEnum {
  /** 周榜 */
  WEEK = 0,
  /** 日榜 */
  DAY = 1
}

/** 地区枚举 */
export enum RegionEnum {
  TR = 'TR',
  AR = 'AR',
  OTHER = 'OTHER'
}

/** 榜单类型选项 */
export const RANK_CATEGORY_OPTIONS = [
  { label: '直播收礼', value: RankCategoryEnum.LIVE_GIFT },
  { label: '直播送礼', value: RankCategoryEnum.LIVE_GIFT_SENDER },
  { label: '游戏赢家', value: RankCategoryEnum.GAME_WINNER },
  { label: '斋月礼物', value: RankCategoryEnum.RAMADAN_GIFT },
  { label: '斋月礼物送礼', value: RankCategoryEnum.RAMADAN_GIFT_SENDER },
  { label: '充值榜单', value: RankCategoryEnum.RECHARGE_RANK },
  { label: '宰牲节活动收礼', value: RankCategoryEnum.EID_AL_ADHA_GIFT },
  { label: '宰牲节活动送礼', value: RankCategoryEnum.EID_AL_ADHA_GIFT_SENDER },
  {
    label: 'Selected 主播榜单',
    value: RankCategoryEnum.SELECTED_ANCHOR_GIFT_RANK
  },
  {
    label: 'Challenger 主播收礼榜单',
    value: RankCategoryEnum.CHALLENGER_ANCHOR_GIFT_RANK
  }
]

/** 榜单周期类型选项 */
export const RANK_CYCLE_TYPE_OPTIONS = [
  { label: '日榜', value: RankCycleTypeEnum.DAY },
  { label: '周榜', value: RankCycleTypeEnum.WEEK }
]

/** 地区选项 */
export const REGION_OPTIONS = [
  { label: 'TR', value: RegionEnum.TR },
  { label: 'AR', value: RegionEnum.AR },
  { label: 'OTHER', value: RegionEnum.OTHER }
]

/** 榜单类型映射 */
export const RANK_CATEGORY_MAP = {
  [RankCategoryEnum.LIVE_GIFT]: '直播收礼',
  [RankCategoryEnum.LIVE_GIFT_SENDER]: '直播送礼',
  [RankCategoryEnum.GAME_WINNER]: '游戏赢家',
  [RankCategoryEnum.RAMADAN_GIFT]: '斋月礼物',
  [RankCategoryEnum.RAMADAN_GIFT_SENDER]: '斋月礼物送礼',
  [RankCategoryEnum.RECHARGE_RANK]: '充值榜单',
  [RankCategoryEnum.EID_AL_ADHA_GIFT]: '宰牲节活动收礼',
  [RankCategoryEnum.EID_AL_ADHA_GIFT_SENDER]: '宰牲节活动送礼',
  [RankCategoryEnum.SELECTED_ANCHOR_GIFT_RANK]: 'Selected 主播榜单',
  [RankCategoryEnum.CHALLENGER_ANCHOR_GIFT_RANK]: 'Challenger 主播收礼榜单'
}

/** 榜单周期类型映射 */
export const RANK_CYCLE_TYPE_MAP = {
  [RankCycleTypeEnum.DAY]: '日榜',
  [RankCycleTypeEnum.WEEK]: '周榜'
}
