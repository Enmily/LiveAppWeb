import type {
  SvipPointLogRecord,
  SvipPointLogSearchParams
} from '@/views/userManage/svipPointLog/types'
import { downloadBlob } from '@kiti/utils'
import { http } from '@/utils/http'

export const getPointLogList = (data: Partial<SvipPointLogSearchParams>) =>
  http.request<ApiBaseResponse<BaseListResponse<SvipPointLogRecord>>>(
    'post',
    '/api/auth/svip/pointLog/queryPageList',
    { data }
  )

export const exportPointLog = (data: Partial<SvipPointLogSearchParams>) =>
  http
    .request<Blob>('post', '/api/auth/svip/pointLog/export', {
      data,
      responseType: 'blob'
    })
    .then(res => {
      downloadBlob(res, 'SVIP积分流水.xlsx')
    })

export interface ExchangeOrderActionParams {
  orderNo: string
  operator?: string
  remark?: string
}

// 流水页是「运营工位」，承担两类操作：
// - 待完成（PENDING）人工单：完成发放 / 标记失败并退款（流转到 FAIL）
// - 已完成（COMPLETED）订单（72h 内）：撤回并退款 → 落 REVOKED；UI 显示「已撤回」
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

// 后台「撤回」专用端点：从 SUCCESS 退回到 REVOKED，业务等价于 markFailedAndRefund 走 SUCCESS 分支。
// 装扮已穿戴过期 / 超 72h 等业务错误，后端会用 BaseResponse.message 直接给前端展示文案。
export const revokeExchangeOrder = (data: ExchangeOrderActionParams) =>
  http.request<ApiBaseResponse<boolean>>(
    'post',
    '/api/auth/svip/mall/exchangeOrder/revoke',
    { data }
  )
