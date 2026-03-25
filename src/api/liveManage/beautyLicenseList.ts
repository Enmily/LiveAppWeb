import type {
  EditLicenseParamsType,
  ListFilter
} from '@/views/liveManage/beauty/beautyLicenseList/types'
import { http } from '@/utils/http'

export const getList = (data: ListFilter) =>
  http.request<ApiBaseResponse<BaseListResponse>>(
    'get',
    '/zhongben-admin/sys/beauty/licence/list',
    {
      params: data
    }
  )

export const addLicenseApi = (data: EditLicenseParamsType) =>
  http.request<ApiBaseResponse>(
    'post',
    `/zhongben-admin/sys/beauty/licence/add`,
    {
      data
    }
  )

export const editLicenseApi = (data: EditLicenseParamsType) =>
  http.request<ApiBaseResponse>(
    'post',
    `/zhongben-admin/sys/beauty/licence/edit`,
    {
      data
    }
  )
