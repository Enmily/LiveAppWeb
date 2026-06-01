/** 保护区主播列表查询参数 */
export interface QueryProtectRankListRequest {
  /** 主播 ID */
  anchorIdNum: number
  /** 区域 */
  region: string
  /** 保护生效状态 */
  status: number
  /** 保护区类型 */
  protectType?: string
  pageNo?: number
  pageSize?: number
}

/** 保护区主播列表查询结果 */
export interface ProtectRankRow {
  /** 数据项 ID */
  id: string
  /** 主播 ID */
  anchorIdNum: number
  /** 主播昵称 */
  anchorNickname: string
  /** 区域 */
  region: string
  /** 保护类型 */
  protectType: string
  /** 保护生效状态 */
  status: number // active: number
  /** 保护生效周期 */
  expirationTime: string
  /** 操作时间 */
  operationTime: string
  /** 操作人 */
  createBy: string
}

/** 新增保护区主播 */
export interface AddProtectRankRequest {
  /** 主播 ID */
  anchorIdNum: number
  /** 区域 */
  region?: string
}
