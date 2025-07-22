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
  orders: Array<U>
  searchCount: boolean
}

/** 基础增改响应体 */
declare interface BaseAddOrEditResult {
  code: number
  msg: string
}
