/** 新版基础接口响应体 */
declare interface BaseResponse<T = unknown> {
  message: string
  result: T
  resultCode: number
  subCode: number
  time: string
  success?: boolean
  traceId: string
}

/** 新版分页响应体 */
declare interface BaseListResult<T = unknown> {
  /** 当前页数 */
  current: number
  /** 总页数 */
  pages: number
  /** 列表数据 */
  records: T[]
  /** 每页显示条目个数 */
  size: number
  /** 总条目数 */
  total: number
}

/** 分页请求参数 */
declare interface PageRequestParams {
  pageNo: number
  pageSize: number
}

/** 基础接口响应 */
declare interface ApiBaseResponse<T = unknown> {
  success: boolean
  message: string
  code: number
  result?: T
  data?: T
  timestamp: number
}

/** 基础 List 响应体 */
declare interface BaseListResponse<T = unknown, U = T> {
  records: Array<T>
  total: number
  size: number
  current: number
  pages: number
  orders?: Array<U>
  searchCount?: boolean
}

/** 基础增改响应体 */
declare interface BaseAddOrEditResult {
  code: number
  msg: string
}
