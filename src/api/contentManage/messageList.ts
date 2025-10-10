import type { ListFilter } from '@/views/contentManage/messageList/types'
import { http } from '@/utils/http'

export const queryList = (data: ListFilter) =>
  http.request<ApiBaseResponse<BaseListResponse>>(
    'post',
    '/kiti-im/api/admin/system/message/list',
    {
      data
    }
  )

export const editMessage = (data: object) =>
  http.request<ApiBaseResponse<BaseListResponse>>(
    'post',
    '/kiti-im/api/admin/system/message/edit',
    {
      data
    }
  )

export const addMessage = (data: object) =>
  http.request<ApiBaseResponse<BaseListResponse>>(
    'post',
    '/kiti-im/api/admin/system/message/add',
    {
      data
    }
  )

export const deleteMessage = (data: { id: string }) =>
  http.request<ApiBaseResponse>(
    'post',
    '/kiti-im/api/admin/system/message/delete',
    {
      data
    }
  )
