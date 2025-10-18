import type {
  PostPushOperationType,
  PushListFilter
} from '@/views/activityConfig/pushList/types'
import { http } from '@/utils/http'

export const newQueryPushList = (data: PushListFilter) =>
  http.request<ApiBaseResponse<BaseListResponse>>(
    'post',
    '/kiti-im/api/admin/push/operation/list',
    {
      data
    }
  )

export const queryRecordLog = (data: { pushOperationId: string }) =>
  http.request<ApiBaseResponse<BaseListResponse>>(
    'get',
    '/kiti-im/api/admin/push/operation/record/query',
    {
      params: data
    }
  )

export const stopPush = (data: { id: string }) =>
  http.request<ApiBaseResponse<BaseListResponse>>(
    'post',
    '/kiti-im/api/admin/push/operation/stop/task',
    {
      data
    }
  )

export const editPush = (data: PostPushOperationType) =>
  http.request<ApiBaseResponse<BaseListResponse>>(
    'post',
    '/kiti-im/api/admin/push/operation/edit',
    {
      data
    }
  )

export const addPush = (data: PostPushOperationType) =>
  http.request<ApiBaseResponse<BaseListResponse>>(
    'post',
    '/kiti-im/api/admin/push/operation/add',
    {
      data
    }
  )

export const checkLength = (data: {
  text: string
  type: 'title' | 'content'
}) =>
  http.request<ApiBaseResponse<{ currentLength: number; maxLength: number }>>(
    'post',
    '/kiti-im/api/admin/push/operation/check/length',
    {
      data
    }
  )
