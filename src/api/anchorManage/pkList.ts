import type { PkListFilter } from '@/views/anchorManage/pkList/types'
import { downloadBlob } from '@/utils/common'
import { http } from '@/utils/http'

export const queryPkList = (data: PkListFilter) =>
  http.request<ApiBaseResponse<BaseListResponse>>('post', 'zhongben-admin/pk', {
    data
  })

export const downloadPkListFile = (data: PkListFilter) =>
  http
    .request<Blob>('post', 'zhongben-admin/pk/export', {
      data,
      responseType: 'blob'
    })
    .then(res => {
      downloadBlob(res, 'PK记录.xls')
    })
