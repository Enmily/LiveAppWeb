import type {
  EditLicenseParamsType,
  ListFilter
} from '@/views/liveManage/beauty/beautyLicenseList/types'
import { http } from '@/utils/http'

export const getList = (data: ListFilter) =>
  http.request<ApiBaseResponse<BaseListResponse>>(
    'get',
    '/api/auth/beauty/licence/list',
    {
      params: data
    }
  )

export const addLicenseApi = (data: EditLicenseParamsType) =>
  http.request<ApiBaseResponse>(
    'post',
    `/api/auth/beauty/licence/add`,
    {
      data
    }
  )

export const editLicenseApi = (data: EditLicenseParamsType) =>
  http.request<ApiBaseResponse>(
    'post',
    `/api/auth/beauty/licence/edit`,
    {
      data
    }
  )
