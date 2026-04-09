import type {
  ReferenceUsdRateVo,
  WithdrawChannelUsdRateItem,
  WithdrawChannelUsdRateSavePayload
} from '@/views/wallet/withdrawalAndPoint/withdrawChannelUsdRate/types'
import { http } from '@/utils/http'

const BASE = ''

/** 列表：不传 payType 时返回全部可配置渠道的汇率 */
export const listWithdrawChannelUsdRates = (params?: { payType?: number }) =>
  http.request<BaseResponse<WithdrawChannelUsdRateItem[]>>('get', `kiti-wallet/api/admin/withdrawalAdmin/withdrawal/usd-rate/list`, {
    params
  })

export const getConfigurablePayTypes = () =>
  http.request<BaseResponse<number[]>>(
    'get',
    `kiti-wallet/api/admin/withdrawalAdmin/withdrawal/usd-rate/configurable-pay-types`
  )

export const saveWithdrawChannelUsdRate = (
  data: WithdrawChannelUsdRateSavePayload
) =>
  http.request<BaseResponse<boolean>>('post', `kiti-wallet/api/admin/withdrawalAdmin/withdrawal/usd-rate/save`, { data })

export const deleteWithdrawChannelUsdRate = (params: {
  payType: number
  targetCurrency: string
}) =>
  http.request<BaseResponse<boolean>>('delete', `kiti-wallet/api/admin/withdrawalAdmin/withdrawal/usd-rate`, { params })

export const clearWithdrawChannelUsdRates = (params: { payType: number }) =>
  http.request<BaseResponse<void>>('delete', `kiti-wallet/api/admin/withdrawalAdmin/withdrawal/usd-rate/clear`, { params })

/** 公开 API 参考汇率（服务端缓存 1 小时） */
export const getReferenceUsdRate = (targetCurrency: string) =>
  http.request<BaseResponse<ReferenceUsdRateVo>>('get', `kiti-wallet/api/admin/withdrawalAdmin/withdrawal/usd-rate/reference`, {
    params: { targetCurrency }
  })
