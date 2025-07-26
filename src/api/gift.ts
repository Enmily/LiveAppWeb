import type { FilterParams } from '@/types/gift'
import { http } from '@/utils/http'

export const getList = (data: FilterParams) =>
  http.request<ApiBaseResponse<BaseListResponse>>(
    'post',
    '/zhongben-admin/gift/gift/listByPage',
    {
      data
    }
  )

export const add = (data: object) =>
  http.request<BaseAddOrEditResult>('post', '/zhongben-admin/gift/gift/add', {
    data
  })
export const edit = (data: object) =>
  http.request<BaseAddOrEditResult>('put', '/zhongben-admin/gift/gift/edit', {
    data
  })
