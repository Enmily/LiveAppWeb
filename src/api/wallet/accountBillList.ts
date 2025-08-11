import type {
  AccountSearchBillFilter,
  AddAccountBillFilter
} from '@/views/wallet/withdrawalAndPoint/accountBillList/types'
import { downloadBlob } from '@/utils/common'

import { http } from '@/utils/http'

export const queryBillList = (data: AccountSearchBillFilter) =>
  http.request<ApiBaseResponse<BaseListResponse>>(
    'get',
    'zhongben-admin/userAccountBill/userAccountBill/list',
    {
      params: data
    }
  )

export const addUserAccount = (data: AddAccountBillFilter) =>
  http.request<ApiBaseResponse>(
    'post',
    'zhongben-admin/userAccountBill/userAccountBill/add',
    {
      data
    }
  )

export const downloadFile = (data: AccountSearchBillFilter) =>
  http
    .request<Blob>(
      'get',
      'zhongben-admin/userAccountBill/userAccountBill/exportXls',
      {
        params: data,
        responseType: 'blob'
      }
    )
    .then(res => {
      downloadBlob(res, '积分流水记录.xls')
    })
