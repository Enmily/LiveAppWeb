import type { FilterParams } from '@/types/gift'
import { http } from '@/utils/http'

interface GiftListParams extends FilterParams {
  pageNo: number
  pageSize: number
}

export const getList = (data: GiftListParams) =>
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
