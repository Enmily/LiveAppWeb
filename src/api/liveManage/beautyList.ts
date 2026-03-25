import type {
  EditBeautyParamsType,
  ListFilter,
  TagListFilter
} from '@/views/liveManage/beauty/beautyList/types'
import { http } from '@/utils/http'

export const getList = (data: ListFilter) =>
  http.request<ApiBaseResponse<BaseListResponse>>(
    'get',
    '/zhongben-admin/sys/beauty/list',
    {
      params: data
    }
  )

export const getTagList = (data: TagListFilter) =>
  http.request<ApiBaseResponse<BaseListResponse>>(
    'get',
    '/zhongben-admin/sys/beauty/beautyTag/list',
    {
      params: data
    }
  )

export const ajaxGetDictItems = () =>
  http.request<ApiBaseResponse<BaseListResponse>>(
    'get',
    '/zhongben-admin/sys/dict/getDictItems/lang'
  )

export const getSelectTag = (data: { type: number }) =>
  http.request<ApiBaseResponse<Record<string, string>[]>>(
    'get',
    '/zhongben-admin/sys/beauty/selectTag',
    {
      params: data
    }
  )

export const addBeautyApi = (data: EditBeautyParamsType) =>
  http.request<ApiBaseResponse>('post', `/zhongben-admin/sys/beauty/add`, {
    data
  })

export const editBeautyApi = (data: EditBeautyParamsType) =>
  http.request<ApiBaseResponse>('put', `/zhongben-admin/sys/beauty/edit`, {
    data
  })
