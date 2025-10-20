import type {
  EditParamsType,
  FilterType
} from '@/views/contentManage/userFeedbackList/types'
import { http } from '@/utils/http'

export const getList = (data: FilterType) =>
  http.request<ApiBaseResponse<BaseListResponse>>(
    'get',
    '/zhongben-admin/userFeedback/userFeedback/list',
    {
      params: data
    }
  )

export const editFeedbackApi = (data: EditParamsType) =>
  http.request<ApiBaseResponse<BaseListResponse>>(
    'put',
    '/zhongben-admin/userFeedback/userFeedback/edit',
    {
      data
    }
  )
