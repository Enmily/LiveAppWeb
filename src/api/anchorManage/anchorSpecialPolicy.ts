import type {
  EditParamsType,
  ListFilter
} from '@/views/anchorManage/anchorSpecialPolicy/types'
import { downloadBlob } from '@kiti/utils'
import { http } from '@/utils/http'

export const getList = (data: ListFilter) =>
  http.request<BaseResponse<BaseListResult>>(
    'post',
    '/kiti-wallet/api/admin/anchorSpecialPolicy/queryPageList',
    {
      data
    }
  )

export const queryAreaCodeAndProductIdByAnchorId = (params: {
  anchorIdNum: string
}) =>
  http.request<
    BaseResponse<{
      anchorIdNum: number
      areaCode: string
      productId: Array<{
        productId: string
        productName: string
      }>
    }>
  >(
    'get',
    '/kiti-wallet/api/admin/anchorSpecialPolicy/queryAreaCodeAndProductIdByAnchorId',
    {
      params
    }
  )

export const queryAnchorSpecialPolicyByAreaCode = (params: {
  areaCode: string
}) =>
  http.request<BaseResponse>(
    'get',
    '/kiti-wallet/api/admin/anchorSpecialPolicy/queryAnchorSpecialPolicyByAreaCode',
    {
      params
    }
  )

export const cancelAnchorSpecialPolicyApi = (data: object) =>
  http.request<BaseResponse>(
    'post',
    `/kiti-wallet/api/admin/anchorSpecialPolicy/cancelAnchorSpecialPolicy`,
    {
      data
    }
  )

export const addAnchorSpecialPolicyApi = (data: EditParamsType) =>
  http.request<BaseResponse>(
    'post',
    `/kiti-wallet/api/admin/anchorSpecialPolicy/addAnchorSpecialPolicy`,
    {
      data
    }
  )

export const editAnchorSpecialPolicyApi = (data: EditParamsType) =>
  http.request<BaseResponse>(
    'post',
    `/kiti-wallet/api/admin/anchorSpecialPolicy/updateAnchorSpecialPolicy`,
    {
      data
    }
  )

export const batchAddAnchorSpecialPolicyApi = data =>
  http.request<BaseResponse<object>>(
    'post',
    `/kiti-wallet/api/admin/anchorSpecialPolicy/confirmBatchAddSpecialPolicy`,
    {
      data
    }
  )

// 下载模版
export const templateDownloadApi = () =>
  http.request<BaseResponse<string>>(
    'get',
    `/kiti-wallet/api/admin/anchorSpecialPolicy/downloadTemplate`
  )

export const downloadListFile = (data: object) =>
  http
    .request<Blob>(
      'post',
      '/kiti-wallet/api/admin/anchorSpecialPolicy/export',
      {
        data,
        responseType: 'blob'
      }
    )
    .then(res => {
      downloadBlob(res, '特殊政策.xls')
    })
