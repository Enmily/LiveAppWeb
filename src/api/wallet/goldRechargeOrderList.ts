import type {
  AdminRechargePayload,
  GoldRechargeOrderFilter
} from '@/views/wallet/rechargeAndCoin/goldRechargeOrderList/types'
import { downloadBlob } from '@kiti/utils'
import { http } from '@/utils/http'

export const queryGoldRechargeOrder = (data: GoldRechargeOrderFilter) =>
  http.request<ApiBaseResponse<BaseListResponse>>(
    'get',
    'zhongben-admin/goldRechargeOrder/goldRechargeOrder/list',
    {
      params: data
    }
  )

export const downloadFile = (data: GoldRechargeOrderFilter) =>
  http
    .request<Blob>(
      'get',
      'zhongben-admin/goldRechargeOrder/goldRechargeOrder/exportXls',
      {
        params: data,
        responseType: 'blob'
      }
    )
    .then(res => {
      downloadBlob(res, '用户充值记录.xls')
    })

export const adminRecharge = (data: AdminRechargePayload) =>
  http.request<BaseResponse<boolean>>(
    'post',
    'kiti-wallet/api/admin/operation/gold/admin-recharge',
    { data }
  )
