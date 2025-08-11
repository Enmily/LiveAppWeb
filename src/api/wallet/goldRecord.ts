import type { GoldRecordFilter } from '@/views/wallet/rechargeAndCoin/goldRecord/types'
import { http } from '@/utils/http'

export const deletePauseJob = (data: { id: string }) =>
  http.request<ApiBaseResponse>(
    'delete',
    'zhongben-admin/goldBatchRecord/goldBatchRecord/pauseJob',
    {
      params: data
    }
  )

export const queryGoldRecord = (data: GoldRecordFilter) =>
  http.request<ApiBaseResponse<BaseListResponse>>(
    'get',
    'zhongben-admin/goldBatchRecord/goldBatchRecord/list',
    {
      params: data
    }
  )
