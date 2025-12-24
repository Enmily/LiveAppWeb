import type {
  FilterParams,
  GiftPackageConfig
} from '@/views/gift/packageConfig/type'
import { http } from '@/utils/http'

export const getList = (data: FilterParams) =>
  http.request<BaseResponse<BaseListResponse<GiftPackageConfig>>>(
    'get',
    '/api/package/gift/list',
    {
      params: data
    }
  )

export const addPackageGift = (data: GiftPackageConfig) =>
  http.request<BaseResponse<GiftPackageConfig>>(
    'post',
    '/api/package/gift/add',
    {
      data
    }
  )

export const updatePackageGift = (data: GiftPackageConfig) =>
  http.request<BaseResponse<GiftPackageConfig>>(
    'post',
    '/api/package/gift/update',
    {
      data
    }
  )
