import type {
  AdjustHourlyPayload,
  AdjustLevelPayload,
  AdjustSubsidyPayload,
  ConfirmApplyPayload,
  ConfirmApplyResult,
  GenerateSalaryPayload,
  SalarySettlementBatch,
  SalarySettlementBatchQuery,
  SalarySettlementRecordPageRequest,
  SalarySettlementRecordRow,
  SendApplyCodePayload
} from '@/views/wallet/salarySettlement/record/types'
import { http } from '@/utils/http'

const BASE = 'kiti-wallet/api/admin/salary-settlement/record'

export const getSalarySettlementBatch = (params: SalarySettlementBatchQuery) =>
  http.request<ApiBaseResponse<SalarySettlementBatch>>('get', `${BASE}/batch`, {
    params
  })

export const getSalarySettlementRecordPage = (
  data: SalarySettlementRecordPageRequest
) =>
  http.request<ApiBaseResponse<BaseListResponse<SalarySettlementRecordRow>>>(
    'post',
    `${BASE}/page`,
    { data }
  )

export const generateSalarySettlement = (data: GenerateSalaryPayload) =>
  http.request<ApiBaseResponse<boolean>>('post', `${BASE}/generate`, { data })

export const sendSalarySettlementApplyCode = (data: SendApplyCodePayload) =>
  http.request<ApiBaseResponse<boolean>>('post', `${BASE}/apply/send-code`, {
    data
  })

export const confirmSalarySettlementApply = (data: ConfirmApplyPayload) =>
  http.request<
    ApiBaseResponse<ConfirmApplyResult> & {
      success?: boolean
      data?: ConfirmApplyResult
    }
  >('post', `${BASE}/apply`, { data })

export const adjustSalarySettlementLevel = (data: AdjustLevelPayload) =>
  http.request<ApiBaseResponse<boolean>>('post', `${BASE}/adjust-level`, {
    data
  })

export const adjustSalarySettlementHourly = (data: AdjustHourlyPayload) =>
  http.request<ApiBaseResponse<boolean>>('post', `${BASE}/adjust-hourly`, {
    data
  })

export const adjustSalarySettlementSubsidy = (data: AdjustSubsidyPayload) =>
  http.request<ApiBaseResponse<boolean>>('post', `${BASE}/adjust-subsidy`, {
    data
  })
