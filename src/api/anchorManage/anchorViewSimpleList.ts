import type {
  EditAnchorAuditType,
  filterType
} from '@/views/anchorManage/anchorViewSimpleList/types'
import { http } from '@/utils/http'

export const getList = (data: filterType) =>
  http.request<ApiBaseResponse<BaseListResponse>>(
    'get',
    '/zhongben-admin/anchorQualityReviewAdmin/list',
    {
      params: data
    }
  )

export const checkSimple = (data: EditAnchorAuditType) =>
  http.request<ApiBaseResponse<BaseListResponse>>(
    'post',
    '/zhongben-admin/anchorQualityReviewAdmin/check-simple',
    {
      data
    }
  )

// 获取主播佣金状态列表
export function getCommissionStatusList() {
  return http.request<
    ApiBaseResponse<
      {
        code: string
        status: string
      }[]
    >
  >('post', '/zhongben-admin/anchorQualityReviewAdmin/commission-statuses')
}
