// 基础响应接口
declare interface ApiBaseResponse<T = unknown> {
  success: boolean
  message: string
  code: number
  result?: T
  timestamp: number
}
