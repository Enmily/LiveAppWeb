import type {
  ExchangeOrderActionRequest,
  ExchangeOrderQueryParams,
  ExchangeOrderRecord
} from '@/views/userManage/svipExchangeOrder/types'
import { http } from '@/utils/http'

export const getExchangeOrderPage = (
  data: ExchangeOrderQueryParams & PageRequestParams
) =>
  http.request<ApiBaseResponse<BaseListResponse<ExchangeOrderRecord>>>(
    'post',
    '/api/auth/svip/mall/exchangeOrder/page',
    { data }
  )

// 开发兜底接口：仅用于自动单履约结果未知 / 失败后让系统再调一次下游 fulfill。
// 人工单的「完成发放」属于运营操作，挂在 pointLog.ts 的 completeExchangeOrder 上。
export const retryExchangeOrder = (data: ExchangeOrderActionRequest) =>
  http.request<ApiBaseResponse<boolean>>(
    'post',
    '/api/auth/svip/mall/exchangeOrder/retry',
    { data }
  )

export const markExchangeOrderFailed = (data: ExchangeOrderActionRequest) =>
  http.request<ApiBaseResponse<boolean>>(
    'post',
    '/api/auth/svip/mall/exchangeOrder/markFailedAndRefund',
    { data }
  )

// 撤回兑换订单（72h 内可撤）。
// 走专用的 /revoke 端点而不是 /markFailedAndRefund：后端会落 status=REVOKED(4)，
// 失败时会通过 BaseResponse.message 透传 i18n 文案（如装扮已穿戴过期 / 超 72h），
// 调用方必须把 message 原样 toast，不要静默吞错。
export const revokeExchangeOrder = (data: ExchangeOrderActionRequest) =>
  http.request<ApiBaseResponse<boolean>>(
    'post',
    '/api/auth/svip/mall/exchangeOrder/revoke',
    { data }
  )
