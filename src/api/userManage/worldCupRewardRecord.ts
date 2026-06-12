import type {
  WorldCupManualRewardActionRequest,
  WorldCupRewardRecord,
  WorldCupRewardRecordQueryParams
} from '@/views/userManage/worldCupRewardRecord/types'
import { http } from '@/utils/http'

export const getWorldCupRewardRecordPage = (
  data: WorldCupRewardRecordQueryParams
) =>
  http.request<BaseResponse<BaseListResponse<WorldCupRewardRecord>>>(
    'post',
    '/api/auth/world-cup/reward-record/page',
    { data }
  )

export const completeWorldCupManualReward = (
  data: WorldCupManualRewardActionRequest
) =>
  http.request<BaseResponse<boolean>>(
    'post',
    '/api/auth/world-cup/reward-record/complete',
    { data }
  )

export const pendingWorldCupManualReward = (
  data: WorldCupManualRewardActionRequest
) =>
  http.request<BaseResponse<boolean>>(
    'post',
    '/api/auth/world-cup/reward-record/pending',
    { data }
  )

export const resetWorldCupAutoReward = (
  data: WorldCupManualRewardActionRequest
) =>
  http.request<BaseResponse<boolean>>(
    'post',
    '/api/auth/world-cup/reward-record/reset-auto',
    { data }
  )

export const completeWorldCupAutoReward = (
  data: WorldCupManualRewardActionRequest
) =>
  http.request<BaseResponse<boolean>>(
    'post',
    '/api/auth/world-cup/reward-record/complete-auto',
    { data }
  )
