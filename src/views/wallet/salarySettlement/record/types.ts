export type SalarySettlementBatchStatus =
  | 'INIT'
  | 'CALCULATED'
  | 'ADJUSTING'
  | 'CONFIRMED'
  | 'APPLIED'
  | 'CANCELED'

export interface SalarySettlementBatch {
  batchNo: string
  region: string
  settleStartTime: string
  settleEndTime: string
  currentVersion: number
  status: SalarySettlementBatchStatus
  confirmedBy?: string | null
  confirmedTime?: string | null
  appliedBy?: string | null
  appliedTime?: string | null
}

export interface SalarySettlementBatchQuery {
  region: string
  settleStartTime: string
}

export interface GenerateSalaryPayload {
  region: string
  remark?: string
  operatorName: string
}

export interface SendApplyCodePayload {
  region: string
  settleStartTime: string
  operator: string
}

export interface ConfirmApplyPayload {
  region: string
  settleStartTime: string
  verifyCode: string
  operator: string
}

export interface ConfirmApplyResult {
  batchNo: string
  region: string
  currentVersion: number
  status: SalarySettlementBatchStatus
}

export interface SalarySettlementRecordSearchParams {
  region: string
  settleStartTime: string
  anchorIdNum?: string
  agentIdNum?: string
  status?: string
  onlyAdjusted?: boolean
}

export interface SalarySettlementRecordRow {
  id: number
  batchNo: string
  version: number
  region: string
  anchorIdNum: string
  agentIdNum: string
  anchorLevelOrigin: number
  anchorLevelCurrent: number
  liveTime: number
  productName: string
  anchorHourCommissionOrigin: number
  anchorHourCommissionCurrent: number
  agentHourCommissionOrigin: number
  agentHourCommissionCurrent: number
  anchorReceivedPoints: number
  subsidyPointsOrigin: number
  subsidyPointsCurrent: number
  lastAdjustTime?: string
  lastOperator?: string
  status?: string
}

export interface AdjustLevelPayload {
  resultId: number
  newLevel: number
  newAnchorHourCommission: number
  newAgentHourCommission: number
  newSubsidyPoints: number
  reason: string
  operator: string
}

export interface AdjustHourlyPayload {
  resultId: number
  newAnchorHourCommission?: number
  newAgentHourCommission?: number
  reason: string
  operator: string
}

export interface AdjustSubsidyPayload {
  resultId: number
  newSubsidyPoints: number
  reason: string
  operator: string
}

export type SalarySettlementRecordPageRequest =
  SalarySettlementRecordSearchParams & PageRequestParams
