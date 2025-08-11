import type { FilterParams } from '@/views/wallet/goldMerchantManage/purchaseTransfer/types'
import { downloadBlob } from '@/utils/common'
import { http } from '@/utils/http'
import { t } from '@/plugins/i18n'

export const getPurchaseTransferRecords = async (params: FilterParams) =>
  http.request<ApiBaseResponse<BaseListResponse>>(
    'get',
    '/zhongben-admin/market/transaction/list',
    { params }
  )

export const withDrawTransaction = async (data: { orderId: string }) =>
  http.request<ApiBaseResponse<object>>(
    'post',
    '/zhongben-admin/market/transaction/withdraw',
    { data }
  )

export const exportTransactionXls = async (params: FilterParams) =>
  http
    .request<Blob>('get', '/zhongben-admin/market/transaction/exportXls', {
      params,
      responseType: 'blob'
    })
    .then(res => {
      downloadBlob(res, `${t('menus.purchaseTransfer')}.xls`)
    })
