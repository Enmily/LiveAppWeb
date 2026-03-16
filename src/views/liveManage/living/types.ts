/** 直播列表查询参数 */
export interface DirectSeedingListFilter {
  /** 直播名称 */
  name?: string
  /** 身份证号 */
  idNum?: string
  /** 真实姓名 */
  realName?: string
  /** 手机号 */
  mobile?: string
  /** PK 状态 */
  pkStatus?: string | number
  /** 地区代码 */
  regionCode?: string
  /** 直播状态 */
  directStatus?: number
  /** 页码 */
  pageNo?: number
  /** 每页条数 */
  pageSize?: number
}

/** PK 状态枚举 */
export enum PkStatusEnum {
  /** 未开始 */
  NotStart = 0,
  /** 准备中 */
  Preparing = 1,
  /** PK中 */
  InPk = 2,
  /** 成功 */
  Success = 3,
  /** 失败 */
  Fail = 4,
  /** 平局 */
  Draw = 5
}

/** 直播列表项 */
export interface DirectSeedingItem {
  /** 主键ID */
  id: string
  /** 用户ID */
  userId: string
  /** 身份证号 */
  idNum: string
  /** 真实姓名 */
  realName: string
  /** 手机号 */
  mobile: string
  /** 直播名称 */
  name: string
  /** 直播封面 */
  image: string
  /** 录制视频 */
  recordVideo: string
  /** 录制视频封面 */
  recordVideoCover?: string
  /** 录制视频时长 */
  recordVideoTime?: number
  /** 累计人数 */
  totalNumber: number
  /** 直播状态 */
  directStatus: number
  /** PK 状态 */
  pkStatus: number
  /** 关闭时间 */
  closeTime: string
  /** 点赞数 */
  likedNum: number
  /** 礼物数 */
  giftNum: number
  /** 创建时间 */
  createTime: string
  /** 更新时间 */
  updateTime: string
  /** 地区代码 */
  regionCode: string
  /** 是否审核 */
  isAudit?: number
}
