/** 榜单类型枚举 */
export enum RANK_CATEGORY_ENUM {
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
export enum RANK_CYCLE_TYPE_ENUM {
  /** 周榜 */
  WEEK = 0,
  /** 日榜 */
  DAY = 1
}

/** 地区枚举 */
export enum REGION_ENUM {
  TR = 'TR',
  AR = 'AR',
  CN = 'CN',
  RU = 'RU',
  OTHER = 'OTHER'
}

/** 榜单类型选项 */
export const RANK_CATEGORY_OPTIONS = [
  { label: '直播收礼', value: RANK_CATEGORY_ENUM.LIVE_GIFT },
  { label: '直播送礼', value: RANK_CATEGORY_ENUM.LIVE_GIFT_SENDER },
  { label: '游戏赢家', value: RANK_CATEGORY_ENUM.GAME_WINNER },
  { label: '斋月礼物', value: RANK_CATEGORY_ENUM.RAMADAN_GIFT },
  { label: '斋月礼物送礼', value: RANK_CATEGORY_ENUM.RAMADAN_GIFT_SENDER },
  { label: '充值榜单', value: RANK_CATEGORY_ENUM.RECHARGE_RANK },
  { label: '宰牲节活动收礼', value: RANK_CATEGORY_ENUM.EID_AL_ADHA_GIFT },
  {
    label: '宰牲节活动送礼',
    value: RANK_CATEGORY_ENUM.EID_AL_ADHA_GIFT_SENDER
  },
  {
    label: 'Selected 主播榜单',
    value: RANK_CATEGORY_ENUM.SELECTED_ANCHOR_GIFT_RANK
  },
  {
    label: 'Challenger 主播收礼榜单',
    value: RANK_CATEGORY_ENUM.CHALLENGER_ANCHOR_GIFT_RANK
  }
]

/** 榜单周期类型选项 */
export const RANK_CYCLE_TYPE_OPTIONS = [
  { label: '日榜', value: RANK_CYCLE_TYPE_ENUM.DAY },
  { label: '周榜', value: RANK_CYCLE_TYPE_ENUM.WEEK }
]

/** 地区选项 */
export const REGION_OPTIONS = [
  { label: 'TR', value: REGION_ENUM.TR },
  { label: 'AR', value: REGION_ENUM.AR },
  { label: 'CN', value: REGION_ENUM.CN },
  { label: 'RU', value: REGION_ENUM.RU },
  { label: 'OTHER', value: REGION_ENUM.OTHER }
]

/** 榜单类型映射 */
export const RANK_CATEGORY_MAP = {
  [RANK_CATEGORY_ENUM.LIVE_GIFT]: '直播收礼',
  [RANK_CATEGORY_ENUM.LIVE_GIFT_SENDER]: '直播送礼',
  [RANK_CATEGORY_ENUM.GAME_WINNER]: '游戏赢家',
  [RANK_CATEGORY_ENUM.RAMADAN_GIFT]: '斋月礼物',
  [RANK_CATEGORY_ENUM.RAMADAN_GIFT_SENDER]: '斋月礼物送礼',
  [RANK_CATEGORY_ENUM.RECHARGE_RANK]: '充值榜单',
  [RANK_CATEGORY_ENUM.EID_AL_ADHA_GIFT]: '宰牲节活动收礼',
  [RANK_CATEGORY_ENUM.EID_AL_ADHA_GIFT_SENDER]: '宰牲节活动送礼',
  [RANK_CATEGORY_ENUM.SELECTED_ANCHOR_GIFT_RANK]: 'Selected 主播榜单',
  [RANK_CATEGORY_ENUM.CHALLENGER_ANCHOR_GIFT_RANK]: 'Challenger 主播收礼榜单'
}

/** 榜单周期类型映射 */
export const RANK_CYCLE_TYPE_MAP = {
  [RANK_CYCLE_TYPE_ENUM.DAY]: '日榜',
  [RANK_CYCLE_TYPE_ENUM.WEEK]: '周榜'
}

/** 是否在保护区枚举 */
export enum IS_IN_PROTECT_ENUM {
  /** 否 */
  NO = 0,
  /** 是 */
  YES = 1
}
