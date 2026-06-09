import type { IS_IN_PROTECT_ENUM } from '@/constants/grafana'

/** 榜单查询请求参数 */
export interface GetRankInfoReq {
  /** 主播 ID */
  idNum: string
  /** 榜单类型 */
  rankCategory: string
  /** 榜单开始时间 */
  startDate: string
  /** 榜单周期类型 */
  rankCycleType: number
  /** 工会ID */
  unionId?: string
  /** 地区 */
  region?: string
  /** 页码 */
  pageNo: number
  /** 页大小 */
  pageSize: number
}

/** 榜单数据项 */
export interface RankInfoItem {
  /** 排名 */
  rank: number
  /** 用户 ID */
  userId: string
  /** 昵称 */
  nickname: string
  /** 工会 */
  unionId: string
  /** 公会长昵称 */
  unionOwnerUid: string
  /** 榜单数值 */
  score: number
  /** 榜单开始时间 */
  startTime: string
  /** 榜单类型 */
  rankCategory: string
  /** 榜单周期类型 */
  rankCycleType: number
  /** 地区 */
  region: string
  /** 是否在Prime保护区内 1:是 0:否 */
  isInProtect?: IS_IN_PROTECT_ENUM
  /** 是否在Star保护区内 1:是 0:否 */
  isInStarProtect?: IS_IN_PROTECT_ENUM
}

/** grafana 接口基础响应结构 */
export interface BaseResponse<T> {
  /** 响应码 */
  code: number
  /** 子响应码 */
  subCode: number
  /** 响应消息 */
  msg: string
  /** 时间戳 */
  time: string
  /** 响应数据 */
  data: T
}

/** 榜单查询响应数据 */
export interface GetRankInfoData {
  /** 周榜单列表 */
  weekRankVoList: RankInfoItem[]
  total: number
}

/** 统一错误响应接口 */
export interface ErrorResponse {
  /** 错误发生时间戳 */
  timestamp: string
  /** HTTP状态码 */
  status: number
  /** 错误类型 */
  error: string
  /** 错误消息 */
  message: string
  /** 请求路径 */
  path: string
}
