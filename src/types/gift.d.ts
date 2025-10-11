/** 礼物名多语言项 */
interface GiftNameItem {
  language: string
  translation: string
}

/** 礼物过滤参数 */
interface FilterParams {
  id: string
  translation: string
  language: string
  country: string[]
  useFlag: 0 | 1
  comboGift: boolean
  giftType: 0
  giftBusType: 0 | 1 | 4
  openLiveRoomType?: number[]
  pageNo?: number
  pageSize?: number
}

/** 礼物配置表单数据 */
interface GiftConfigData {
  /** 礼物名称 EN */
  giftName: string
  giftPrice: number
  giftScore: number
  giftBusType: 0 | 1 | 4
  /** 礼物专属类型，1:用户荣誉等级 2:SVIP 等级 */
  giftExclusiveType: number
  /** 礼物专属等级，用户荣誉等级:0~120 SVIP 等级:0~5 */
  exclusiveLevel: number
  /** 排序，>=1 数字越小，排序越靠前 */
  sort: number
  /** 是否为可连击的礼物 */
  comboGift: boolean
  /** 国家列表，多选 */
  countries: string[][]
  giftImg: string
  /** 低配动效，支持的格式 jpg jpeg png gif mp4 svga */
  effectsLow: string
  effectsMiddle: string
  effectsHigh: string
  /** 礼物上架状态，0:下架 1:上架 */
  useFlag: 0 | 1 // 0:下架 1:上架
  /** 上线房间类型，0:全部 1:单人直播房 2:多人视频房 3:多人语音房，支持多选但all和其他互斥 */
  openLiveRoomType: number[]
}

/** 自定义语言项 */
interface CustomLangItem {
  name: string
  value: string
}

/** 礼物配置表格项 */
interface GiftConfigRow {
  id: number
  key: string
  giftNameList: GiftNameItem[]
  img: string
  region: string
  price: string
  /** 是否为连击礼物，0:否 1:是 */
  comboGift: 0 | 1
  sort: number
  type: string
  status: string
}

export {
  CustomLangItem,
  FilterParams,
  GiftConfigData,
  GiftNameItem,
  GiftConfigRow
}
