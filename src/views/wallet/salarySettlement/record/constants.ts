import type { SalarySettlementBatchStatus } from './types'

export const LOCKED_BATCH_STATUSES: SalarySettlementBatchStatus[] = [
  'CONFIRMED',
  'APPLIED',
  'CANCELED'
]

/** 搜索表单为 YYYY-MM-DD，接口需要 YYYY-MM-DD HH:mm:ss */
export const toSettleStartTimeApi = (value: string) => {
  if (!value) {
    return value
  }
  if (value.includes(' ')) {
    return value
  }
  return `${value} 00:00:00`
}

export const formatSettleDate = (value?: string) => {
  if (!value) {
    return '-'
  }
  return value.slice(0, 10)
}
