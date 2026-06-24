import { http } from '@/utils/http'

export enum AutoCompensationStatus {
  INIT = 'INIT',
  CALCULATED = 'CALCULATED',
  SKIPPED = 'SKIPPED',
  GRANTING = 'GRANTING',
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED',
  EXPIRED = 'EXPIRED'
}

export interface AutoCompensationDetailRow {
  id: number | string
  batchNo: string
  businessDate: string
  businessId: string
  regionCode: string
  userId: number | string
  kitiId: number | string
  kitiName?: string | null
  familyLeaderIdNum?: number | string | null
  familyLeaderNickname?: string | null
  digitalDeviceId?: string | null
  betGold: number | string
  rewardGold: number | string
  lossGold: number | string
  rtp: number | string
  tierCode: string
  rewardGameCoin: number | string
  status: AutoCompensationStatus
  skipReason?: string | null
  grantAt: string | null
  createdAt: string
  updatedAt: string
}

export interface AutoCompensationQueryParams {
  businessDateStart?: string
  businessDateEnd?: string
  batchNo?: string
  userId?: number | string
  kitiId?: number | string
  pageNo?: number
  pageSize?: number
}

export interface AutoCompensationGrantResult {
  id: number | string
  businessId: string
  status: AutoCompensationStatus
  reason?: string | null
}

export const queryRuAutoCompensationDetails = (
  data: AutoCompensationQueryParams
) =>
  http.request<BaseResponse<BaseListResponse<AutoCompensationDetailRow>>>(
    'post',
    '/api/auth/auto-compensation/ru/details/page',
    { data }
  )

export const updateRuAutoCompensationAmount = (
  id: number | string,
  rewardGameCoin: number | string
) =>
  http.request<BaseResponse<AutoCompensationDetailRow>>(
    'post',
    `/api/auth/auto-compensation/ru/details/${id}/amount`,
    { data: { rewardGameCoin } }
  )

export const deleteRuAutoCompensationDetail = (id: number | string) =>
  http.request<BaseResponse<AutoCompensationDetailRow>>(
    'post',
    `/api/auth/auto-compensation/ru/details/${id}/delete`
  )

export const grantRuAutoCompensationDetail = (id: number | string) =>
  http.request<BaseResponse<AutoCompensationGrantResult>>(
    'post',
    `/api/auth/auto-compensation/ru/details/${id}/grant`
  )

export const grantRuAutoCompensationBatch = (
  detailIds: Array<number | string>
) =>
  http.request<BaseResponse<AutoCompensationGrantResult[]>>(
    'post',
    '/api/auth/auto-compensation/ru/details/grant-batch',
    { data: { detailIds } }
  )
