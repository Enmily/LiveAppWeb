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
