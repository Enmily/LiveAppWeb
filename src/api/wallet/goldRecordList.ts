import type { GoldRecordApiParams } from '@/views/wallet/rechargeAndCoin/goldRecordList/types'
import { downloadBlob } from '@kiti/utils'
import { http } from '@/utils/http'

export const queryGoldRecord = (data: GoldRecordApiParams) =>
  http.request<ApiBaseResponse<BaseListResponse>>(
    'get',
    'zhongben-admin/goldRecord/goldRecord/list',
    {
      params: data
    }
  )

export const downloadFile = (data: GoldRecordApiParams) =>
  http
    .request<Blob>('get', 'zhongben-admin/goldRecord/goldRecord/exportXls', {
      params: data,
      responseType: 'blob'
    })
    .then(res => {
      downloadBlob(res, '金币流水记录.xls')
    })
