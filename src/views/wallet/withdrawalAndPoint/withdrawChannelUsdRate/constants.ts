/**
 * 与后端 WithdrawChannelUsdRateService 可配置 payType 一致
 */
export const WITHDRAW_CHANNEL_PAY_TYPE_CODES = [6, 8, 9, 11] as const

export type WithdrawChannelPayTypeCode =
  (typeof WITHDRAW_CHANNEL_PAY_TYPE_CODES)[number]

export const WITHDRAW_CHANNEL_PAY_TYPE_LABEL: Record<
  WithdrawChannelPayTypeCode,
  string
> = {
  6: 'HAIPAY',
  8: 'PAYERMAX',
  9: 'AIRWALLEX',
  11: 'DUKPAY'
}

/** 输入汇率与参考汇率相对偏差超过该比例时提示（10%） */
export const USD_RATE_DEVIATION_THRESHOLD = 0.1
