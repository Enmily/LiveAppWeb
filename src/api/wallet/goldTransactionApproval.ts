import type { GoldRecordFilter } from '@/views/wallet/rechargeAndCoin/goldRecord/types'
import { http } from '@/utils/http'

// 查询列表
export const queryGoldList = (data: GoldRecordFilter) =>
  http.request<BaseResponse<BaseListResponse>>(
    'post',
    '/api/auth/wallet-transaction-tasks/list',
    {
      data
    }
  )

// 取消待执行任务
export const cancelTaskApi = async (data: { taskId: string }) =>
  http.request<BaseResponse<object>>(
    'post',
    `/api/auth/wallet-transaction-tasks/${data.taskId}/cancel-before-execute`
  )

// 重新发放（取消后重启）
export const restartTaskApi = async (data: { taskId: string }) =>
  http.request<BaseResponse<object>>(
    'post',
    `/api/auth/wallet-transaction-tasks/${data.taskId}/reissue`
  )

// 一键取消待执行任务
export const cancelAllTaskApi = async data =>
  http.request<BaseResponse<object>>(
    'post',
    `/api/auth/wallet-transaction-tasks/reject/all-mine`,
    { data }
  )

export const passAllApprovalApi = async data =>
  http.request<BaseResponse<object>>(
    'post',
    '/api/auth/wallet-transaction-tasks/approve/all-mine',
    { data }
  )

// 通过审批
export const passApprovalApi = async (data: { taskId: string }) =>
  http.request<BaseResponse<object>>(
    'post',
    `/api/auth/wallet-transaction-tasks/${data.taskId}/approve`
  )

// 拒绝审批
export const rejectApprovalApi = async (data: { taskId: string }) =>
  http.request<BaseResponse<object>>(
    'post',
    `/api/auth/wallet-transaction-tasks/${data.taskId}/reject`
  )
