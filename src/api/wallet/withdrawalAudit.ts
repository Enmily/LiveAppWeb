import type {
  PayTypeChannel,
  UnionOption,
  WithdrawalSearchParams
} from '@/views/wallet/withdrawalAndPoint/withdrawalAudit/types'
import { downloadBlob } from '@kiti/utils'
import { http } from '@/utils/http'

const isTest =
  window.location.host.includes('test') ||
  window.location.host.includes('localhost')

export const queryUnionList = () =>
  http.request<ApiBaseResponse<UnionOption[]>>(
    'get',
    'zhongben-admin/anchor/allList'
  )

export const queryChannelList = () =>
  http.request<ApiBaseResponse<PayTypeChannel[]>>(
    'post',
    isTest
      ? 'zhongben-admin/outer/cashWithdrawalOrder/getChannelList'
      : 'zhongben-admin/cashWithdrawalOrder/getChannelList'
  )

export const getListData = (data: WithdrawalSearchParams) =>
  http.request<ApiBaseResponse<BaseListResponse>>(
    'post',
    isTest
      ? 'zhongben-admin/outer/cashWithdrawalOrder/queryList'
      : 'zhongben-admin/cashWithdrawalOrder/queryList',
    {
      data
    }
  )

export const downloadFile = (data: WithdrawalSearchParams) =>
  http
    .request<Blob>(
      'post',
      isTest
        ? 'zhongben-admin/outer/cashWithdrawalOrder/exportList'
        : 'zhongben-admin/cashWithdrawalOrder/exportList',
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
    isTest
      ? 'zhongben-admin/outer/cashWithdrawalOrder/auditReject'
      : 'zhongben-admin/cashWithdrawalOrder/auditReject',
    {
      data
    }
  )

export const postAuditOK = (data: string[]) =>
  http.request<ApiBaseResponse>(
    'post',
    isTest
      ? 'zhongben-admin/outer/cashWithdrawalOrder/auditOK'
      : 'zhongben-admin/cashWithdrawalOrder/auditOK',
    {
      data
    }
  )
