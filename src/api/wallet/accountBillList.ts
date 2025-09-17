import type {
  AccountSearchBillFilter,
  AddAccountBillFilter
} from '@/views/wallet/withdrawalAndPoint/accountBillList/types'
import { downloadBlob } from '@kiti/utils'

import { http } from '@/utils/http'

export const queryBillList = (data: AccountSearchBillFilter) =>
  http.request<ApiBaseResponse<BaseListResponse>>(
    'post',
    'zhongben-admin/userAccountBill/userAccountBill/list',
    {
      data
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
      'post',
      'zhongben-admin/userAccountBill/userAccountBill/exportXls',
      {
        data,
        responseType: 'blob'
      }
    )
    .then(res => {
      downloadBlob(res, '积分流水记录.xls')
    })

export const getBillTypeList = () =>
  http.request<
    ApiBaseResponse<
      {
        code: string
        desc: string
      }[]
    >
  >('get', 'zhongben-admin/userAccountBill/userAccountBill/points/typeList')
