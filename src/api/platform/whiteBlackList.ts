import type {
  BusinessConfigRecord,
  BusinessConfigSearchParams
} from '@/views/platform/whiteBlackList/types'
import { http } from '@/utils/http'

// 获取业务配置列表
export const getBusinessConfigList = (params: BusinessConfigSearchParams) =>
  http.request<ApiBaseResponse<BusinessConfigRecord[]>>(
    'get',
    '/zhongben-admin/config/whiteBlackList/businessList',
    { params }
  )

// 获取业务配置列表
export const getSpecificConfigList = (params: BusinessConfigSearchParams) =>
  http.request<ApiBaseResponse<BaseListResponse<BusinessConfigRecord>>>(
    'get',
    '/zhongben-admin/config/whiteBlackList/list',
    { params }
  )

// 新增业务配置
export const addBusiness = (data: BusinessConfigRecord) =>
  http.request<ApiBaseResponse>(
    'post',
    '/zhongben-admin/config/whiteBlackList/businessAdd',
    {
      data
    }
  )

// 删除白名单/黑名单
export const deleteWhiteBlackList = (params: { id: string }) =>
  http.request<ApiBaseResponse>(
    'delete',
    '/zhongben-admin/config/whiteBlackList/delete',
    {
      params
    }
  )

// 获取白名单/黑名单列表
export const getWhiteBlackList = (params: BusinessConfigSearchParams) =>
  http.request<ApiBaseResponse<BaseListResponse<BusinessConfigRecord>>>(
    'get',
    '/zhongben-admin/config/whiteBlackList/list',
    { params }
  )

// 获取所有实体类型
export const getAllAttributeTypes = () =>
  http.request<ApiBaseResponse<Array<{ name: string; description: string }>>>(
    'get',
    '/zhongben-admin/config/whiteBlackList/getAllAttributeTypes'
  )

// 新增特定配置
export const addSpecificConfig = (data: BusinessConfigRecord) =>
  http.request<ApiBaseResponse>(
    'post',
    '/zhongben-admin/config/whiteBlackList/add',
    {
      data
    }
  )

// 编辑特定配置
export const editSpecificConfig = (data: BusinessConfigRecord) =>
  http.request<ApiBaseResponse>(
    'put',
    '/zhongben-admin/config/whiteBlackList/edit',
    {
      data
    }
  )

// 批量失效白名单/黑名单
export const disabledBatchWhiteBlackList = (data: BusinessConfigRecord) =>
  http.request<ApiBaseResponse>(
    'post',
    '/zhongben-admin/config/whiteBlackList/batchInvalidateWhitelist',
    {
      data
    }
  )
