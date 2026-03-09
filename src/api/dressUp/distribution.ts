import type {
  BusinessListItem,
  BusinessListUserItem,
  DistributionAddBody,
  DistributionItem,
  DistributionListParams,
  TypeEnum
} from '@/views/dressUp/distribution/types'
import type { AxiosRequestConfig } from 'axios'
import { http } from '@/utils/http'

/** 获取发放列表 */
export const getDistributionList = (data: DistributionListParams<TypeEnum>) =>
  http.request<BaseResponse<BaseListResult<DistributionItem<TypeEnum>>>>(
    'post',
    '/api/itemDistribution/pageList',
    { data }
  )

/** 发放 */
export const addDistribution = (data: DistributionAddBody) =>
  http.request<BaseResponse<DistributionItem<TypeEnum>>>(
    'post',
    '/api/itemDistribution/add',
    { data }
  )

/** 批量发放 */
export const batchAddDistribution = (confing: AxiosRequestConfig) =>
  http.request<BaseResponse<DistributionItem<TypeEnum>>>(
    'post',
    '/api/itemDistribution/importAdd',
    {
      ...confing,
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    }
  )

/** 获取业务名单列表 */
export const getBusinessList = () =>
  http.request<BaseResponse<BusinessListItem[]>>(
    'get',
    '/zhongben-admin/config/whiteBlackList/businessList'
  )

/** 获取业务列表中用户idNum */
export const getBusinessListUserIds = (params: {
  businessName: string
  attributeType: string
  pageNo: number
  pageSize: number
}) =>
  http.request<BaseResponse<BaseListResult<BusinessListUserItem>>>(
    'get',
    '/zhongben-admin/config/whiteBlackList/list',
    { params }
  )

/** 收回已发放装扮 */
export const revoke = (data: string[]) =>
  http.request<BaseResponse>('post', '/api/itemDistribution/revoke', { data })
