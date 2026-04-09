export type Mode = 'add' | 'edit'

export interface WithdrawChannelUsdRateItem {
  payType: number
  targetCurrency: string
  rate: number | string
}

export interface WithdrawChannelUsdRateSearchParams {
  payType?: number | ''
}

export interface WithdrawChannelUsdRateSavePayload {
  payType: number
  targetCurrency: string
  rate: number | string
}

/** 与后端 ReferenceUsdExchangeRateVo 对齐 */
export interface ReferenceUsdRateVo {
  targetCurrency: string
  rate: number | null
  fromCache: boolean
}
