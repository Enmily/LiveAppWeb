import type { ListFilter } from '@/views/contentManage/configList/types'
import { http } from '@/utils/http'

export const queryList = (data: ListFilter) =>
  http.request<ApiBaseResponse<BaseListResponse>>(
    'get',
    'zhongben-admin/config/config/list',
    {
      params: data
    }
  )

export const deleteConfig = (data: object) =>
  http.request<ApiBaseResponse<BaseListResponse>>(
    'post',
    'zhongben-admin/config/config/deleteBatch',
    {
      data
    }
  )

export const addConfig = (data: object) =>
  http.request<ApiBaseResponse<BaseListResponse>>(
    'post',
    'zhongben-admin/config/config/add',
    {
      data
    }
  )

export const editConfig = (data: object) =>
  http.request<ApiBaseResponse>('put', 'zhongben-admin/config/config/edit', {
    data
  })
