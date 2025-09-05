import type {
  PayTypeChannel,
  UnionOption,
  WithdrawalSearchParams
} from '@/views/wallet/withdrawalAndPoint/withdrawalAudit/types'
import { downloadBlob } from '@kiti/utils'
import { http } from '@/utils/http'

export const queryUnionList = () =>
  http.request<ApiBaseResponse<UnionOption[]>>(
    'get',
    'zhongben-admin/anchor/allList'
  )

export const queryChannelList = () =>
  http.request<ApiBaseResponse<PayTypeChannel[]>>(
    'post',
    'zhongben-admin/outer/cashWithdrawalOrder/getChannelList'
  )

export const getListData = (data: WithdrawalSearchParams) =>
  http.request<ApiBaseResponse<BaseListResponse>>(
    'post',
    'zhongben-admin/outer/cashWithdrawalOrder/queryList',
    {
      data
    }
  )

export const downloadFile = (data: WithdrawalSearchParams) =>
  http
    .request<Blob>(
      'post',
      'zhongben-admin/outer/cashWithdrawalOrder/exportList',
      {
        data,
        responseType: 'blob'
      }
    )
    .then(res => {
      downloadBlob(res, '提现审核列表.xls')
    })

export const postAuditReject = (data: string[]) =>
  http.request<ApiBaseResponse>(
    'post',
    'zhongben-admin/outer/cashWithdrawalOrder/auditReject',
    {
      data
    }
  )

export const postAuditOK = (data: string[]) =>
  http.request<ApiBaseResponse>(
    'post',
    'zhongben-admin/outer/cashWithdrawalOrder/auditOK',
    {
      data
    }
  )
