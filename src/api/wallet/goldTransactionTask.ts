import type { GoldRecordFilter } from '@/views/wallet/rechargeAndCoin/goldRecord/types'
import { http } from '@/utils/http'

// 单笔提交任务
export const postSingleGoldTransactionTask = async (data: object) =>
  http.request<BaseResponse<object>>(
    'post',
    '/api/auth/wallet-transaction-tasks/single',
    { data }
  )

// 批量提交任务
export const postBatchGoldTransactionTask = async (data: object) =>
  http.request<BaseResponse>(
    'post',
    '/api/auth/wallet-transaction-tasks/import',
    { data }
  )

// 批量导入校验
export const validateBatchGoldTransactionTask = async (data: object) =>
  http.request<BaseResponse<object>>(
    'post',
    '/api/auth/wallet-transaction-tasks/import/check',
    { data }
  )

// 查询列表
export const queryGoldList = (data: GoldRecordFilter) =>
  http.request<BaseResponse<BaseListResponse>>(
    'post',
    '/api/auth/wallet-transaction-tasks/list',
    {
      data
    }
  )

// 导出列表
export const downloadFile = (data: GoldRecordFilter) =>
  http.request<BaseResponse<Blob>>(
    'post',
    '/api/auth/wallet-transaction-tasks/export',
    {
      data,
      responseType: 'blob'
    }
  )

// 撤回任务
export const withdrawTaskApi = async (data: { taskId: string }) =>
  http.request<BaseResponse<object>>(
    'post',
    `/api/auth/wallet-transaction-tasks/${data.taskId}/withdraw`
  )

// 一键撤回
export const withdrawAllTaskApi = async data =>
  http.request<BaseResponse<object>>(
    'post',
    `/api/auth/wallet-transaction-tasks/withdraw/all-mine`,
    { data }
  )

// 审批通过
export const approvalTaskApi = async (data: { taskId: string }) =>
  http.request<BaseResponse<object>>(
    'post',
    `/api/auth/wallet-transaction-tasks/${data.taskId}/approval`,
    { data }
  )

// 审批拒绝
export const rejectTaskApi = async (data: { taskId: string }) =>
  http.request<BaseResponse<object>>(
    'post',
    `/api/auth/wallet-transaction-tasks/${data.taskId}/reject`,
    { data }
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
    `/api/auth/wallet-transaction-tasks/actions/cancel-all`,
    { data }
  )

// 获取用户积分余额
export const getUserBalance = (data: { idNum: string }) =>
  http.request<BaseResponse<any>>(
    'get',
    `/api/auth/wallet-transaction-tasks/check-balance`,
    {
      params: data
    }
  )

export const postGoldTransactionTaskWithdraw = async (data: object) =>
  http.request<BaseResponse<object>>(
    'post',
    '/api/auth/wallet-transaction-task/withdraw',
    { data }
  )

// 验证对象ID接口
export const validateTargetUserId = async (data: { idNum: string }) =>
  http.request<BaseResponse<{ currencyTypeOptions: any[] }>>(
    'get',
    '/api/auth/wallet-transaction-tasks/check-currency-type',
    { params: data }
  )

// 下载模版
export const downloadTemplate = async (data: { currencyType: number }) =>
  http.request<BaseResponse>(
    'get',
    '/api/auth/wallet-transaction-tasks/import/template',
    {
      params: data,
      responseType: 'blob'
    }
  )

// 批量导入确认
export const importConfirmApi = async (data: object) =>
  http.request<BaseResponse<object>>(
    'post',
    '/api/auth/wallet-transaction-tasks/import/confirm',
    { data }
  )

// 获取高级角色的用户列表 需要区分线上和线下环境的roles值不一样
export const getApproverOptionsApi = async (data: {
  pageNo: number
  pageSize: number
  roles: string
}) =>
  http.request<BaseResponse<BaseListResponse>>('get', `/api/auth/user/list`, {
    params: data
  })
