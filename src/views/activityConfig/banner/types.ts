/** 状态枚举 */
export enum StatusEnum {
  /** 禁用 */
  DISABLED = '0',
  /** 启用 */
  ENABLED = '1'
}

/** 跳转类型枚举 */
export enum JumpTypeEnum {
  /** 球星争夺战 */
  STAR_BATTLE = '1',
  /** 违禁名单 */
  BANNED_LIST = '2',
  /** 诈骗提醒 */
  FRAUD_ALERT = '3',
  /** 图文详情 */
  IMAGE_TEXT_DETAIL = '4',
  /** 主播直播间 */
  STREAMER_ROOM = '5',
  /** 直播积分周榜单 */
  LIVE_WEEKLY_POINTS = '6',
  /** 财富榜单 */
  WEALTH_RANKING = '7',
  /** 直播日榜 */
  LIVE_DAILY_RANKING = '8',
  /** SVIP权益页面 */
  SVIP_BENEFITS = '9',
  /** 直播开播公约 */
  LIVE_BROADCAST_AGREEMENT = '10',
  /** 游戏周榜 */
  GAME_WEEKLY_RANKING = '11',
  /** 游戏日榜 */
  GAME_DAILY_RANKING = '12',
  /** 直播间送礼周榜 */
  LIVE_GIFT_WEEKLY = '13',
  /** 直播间送礼日榜 */
  LIVE_GIFT_DAILY = '14',
  /** 斋月礼物积分活动周榜单 */
  RAMADAN_GIFT_WEEKLY = '15',
  /** 充值周榜 */
  RECHARGE_WEEKLY = '16',
  /** action 类 banner */
  ACTION_BANNER = '17',
  /** 个人页 action */
  PERSONAL_ACTION = '18'
}

/** 生效区域枚举 */
export enum EffectiveRegionEnum {
  /** 全部 */
  ALL = 'all',
  /** 中东 */
  AR = 'ar',
  /** 土耳其 */
  TR = 'tr',
  /** 俄语 */
  RU = 'ru',
  /** 其它 */
  OTHER = 'other'
}

/** 不同语言的开屏页图片 */
export type ImageLanguage = 'en' | 'ar' | 'tr' | 'ru'

/** 搜索参数 */
export interface SearchParams {
  /** 标题 */
  title?: string
  /** 生效地区 */
  lang?: EffectiveRegionEnum
  /** 跳转类型 */
  linkType?: JumpTypeEnum
  /** 状态 */
  useFlag?: StatusEnum
}

/** 列表项 */
export interface ListItem {
  /** ID */
  id: string
  /** 标题 */
  title: string
  /** 内容 */
  content: string
  /** 生效区域 */
  lang: EffectiveRegionEnum
  /** 跳转类型 */
  linkType: JumpTypeEnum
  /** 跳转地址 */
  link: string
  /** 图片（默认） */
  imgUrl: string
  /** 各区域图片 */
  imgMap: {
    [key in ImageLanguage]?: string
  }
  /** 富文本内容 */
  description?: string
  /** 是否使用 */
  useFlag: StatusEnum
  /** 是否全屏 */
  isFullScreen: boolean
  /** 是否跳转内部浏览器 */
  isInnerBrowser: boolean
  /** 排序 */
  sort?: number
}

/** 表单数据 */
export interface FormData {
  /** ID */
  id?: string
  /** 标题 */
  title: string
  /** 内容 */
  content: string
  /** 生效区域 */
  lang: EffectiveRegionEnum
  /** 跳转类型 */
  linkType: JumpTypeEnum
  /** 跳转地址 */
  link: string
  /** 图片 */
  imgUrl: string
  /** 各区域图片 */
  imgMap: {
    [key in ImageLanguage]?: string
  }
  /** 富文本内容 */
  description: string
  /** 是否使用 */
  useFlag: StatusEnum
  /** 是否全屏 */
  isFullscreen: boolean
  /** 是否跳转内部浏览器 */
  isInnerBrowser: boolean
  /** 排序 */
  sort?: number
}
