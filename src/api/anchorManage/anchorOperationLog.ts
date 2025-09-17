import type {
  AnchorOperationLogFilter,
  AnchorOperationLogInfo
} from '../../views/anchorManage/anchorOperationLog/types'
import { downloadBlob } from '@kiti/utils'
import { http } from '@/utils/http'

export const queryUnionList = (data: AnchorOperationLogFilter) =>
  http.request<ApiBaseResponse<AnchorOperationLogInfo[]>>(
    'get',
    '/zhongben-admin/anchorQualityReviewAdmin/operationRecord',
    {
      params: data
    }
  )

export const getList = (data: AnchorOperationLogFilter) =>
  http.request<ApiBaseResponse<BaseListResponse>>(
    'get',
    '/zhongben-admin/anchorQualityReviewAdmin/operationRecord',
    {
      params: data
    }
  )

export const downloadFile = (data: AnchorOperationLogFilter) =>
  http
    .request<Blob>(
      'get',
      'zhongben-admin/anchorQualityReviewAdmin/exportQueryRecord',
      {
        params: data,
        responseType: 'blob'
      }
    )
    .then(res => {
      // 处理文件下载
      downloadBlob(res, '签约主播定级操作记录.xls')
    })
