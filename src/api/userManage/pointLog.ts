import type {
  SvipPointLogRecord,
  SvipPointLogSearchParams
} from '@/views/userManage/svipPointLog/types'
import { http } from '@/utils/http'

export const getPointLogList = (data: Partial<SvipPointLogSearchParams>) =>
  http.request<ApiBaseResponse<BaseListResponse<SvipPointLogRecord>>>(
    'post',
    '/api/auth/svip/pointLog/queryPageList',
    { data }
  )

export interface ExchangeOrderActionParams {
  orderNo: string
  operator?: string
  remark?: string
}

// 流水页是「运营工位」：只对人工单可操作。
// - 完成发放（人工单线下交付完后回来 ack）
// - 撤销并退款 / 标记失败并退款（流转到 FAIL 并退还积分）
// 自动单的「重试履约」是「开发兜底」，归在 SVIP 兑换订单管理页，不在这里。

export const completeExchangeOrder = (data: ExchangeOrderActionParams) =>
  http.request<ApiBaseResponse<boolean>>(
    'post',
    '/api/auth/svip/mall/exchangeOrder/complete',
    { data }
  )

export const markExchangeOrderFailedAndRefund = (
  data: ExchangeOrderActionParams
) =>
  http.request<ApiBaseResponse<boolean>>(
    'post',
    '/api/auth/svip/mall/exchangeOrder/markFailedAndRefund',
    { data }
  )
