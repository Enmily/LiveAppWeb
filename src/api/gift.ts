import type { FilterParams } from '@/types/gift'
import { http } from '@/utils/http'

interface GiftListParams extends FilterParams {
  pageNo: number
  pageSize: number
}

interface GiftListResult {
  records: Array<unknown>
  total: number
  size: number
  current: number
  pages: number
  orders: Array<unknown>
  searchCount: boolean
}

interface AddOrEditResult {
  code: number
  msg: string
}

export const getList = (data: GiftListParams) =>
  http.request<ApiBaseResponse<GiftListResult>>(
    'post',
    '/zhongben-admin/gift/gift/listByPage',
    {
      data
    }
  )

export const add = (data: object) =>
  http.request<AddOrEditResult>('post', '/zhongben-admin/gift/gift/add', {
    data
  })

export const edit = (data: object) =>
  http.request<AddOrEditResult>('put', '/zhongben-admin/gift/gift/edit', {
    data
  })
