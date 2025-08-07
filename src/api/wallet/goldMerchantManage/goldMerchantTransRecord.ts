import { downloadBlob } from '@/utils/common'
import { http } from '@/utils/http'

export const queryGoldMerchantTransRecordList = (data: object) =>
  http.request<ApiBaseResponse<BaseListResponse>>(
    'get',
    'zhongben-admin/userGoldMerchant/record-list',
    {
      params: data
    }
  )
export const queryGoldMerchantList = (data: object) =>
  http.request<ApiBaseResponse<BaseListResponse>>(
    'get',
    'zhongben-admin/userGoldMerchant/list',
    {
      params: data
    }
  )

export const queryMerchantDetail = (data: object) =>
  http.request<ApiBaseResponse<{ parent: { nickname: string } }>>(
    'get',
    'zhongben-admin/userGoldMerchant/detail',
    {
      params: data
    }
  )

export const queryRecharge = (data: object) =>
  http.request<ApiBaseResponse>(
    'post',
    'zhongben-admin/userGoldMerchant/recharge',
    {
      data
    }
  )

export const queryGoldRechargeOrder = (data: object) =>
  http.request<ApiBaseResponse<BaseListResponse>>(
    'get',
    'zhongben-admin/goldRechargeOrder/goldRechargeOrder/list',
    {
      params: data
    }
  )

export const queryPlatRechargeStat = (data: object) =>
  http.request<ApiBaseResponse<{ payMoney: number }>>(
    'get',
    'zhongben-admin/goldRechargeOrder/goldRechargeOrder/queryPlatRechargeStat',
    {
      params: data
    }
  )

export const downloadFile = (data: object) =>
  http
    .request<Blob>('get', 'zhongben-admin/userGoldMerchant/exportXls', {
      params: data,
      responseType: 'blob'
    })
    .then(res => {
      downloadBlob(res, '币商交易记录表.xls')
    })
