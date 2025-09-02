import type {
  GoldMerchantSuggestedPriceFormData,
  GoldMerchantSuggestedPriceListItem,
  GoldMerchantSuggestedPriceSearchParams
} from '@/views/wallet/goldMerchantManage/suggestedPrice/types'
import { http } from '@/utils/http'

type GoldMerchantSuggestedPriceListParams =
  GoldMerchantSuggestedPriceSearchParams & PageRequestParams

export const getGoldMerchantSuggestedSellingPriceList = (
  params: GoldMerchantSuggestedPriceListParams
) =>
  http.request<
    ApiBaseResponse<BaseListResponse<GoldMerchantSuggestedPriceListItem>>
  >('get', 'zhongben-admin/goldType/goldType/gold-merchant-list', {
    params
  })

export const addGoldMerchantSuggestedSellingPrice = (
  data: GoldMerchantSuggestedPriceFormData
) =>
  http.request<ApiBaseResponse<number>>(
    'post',
    'zhongben-admin/goldType/goldType/add',
    {
      data
    }
  )

export const updateGoldMerchantSuggestedSellingPrice = (
  data: GoldMerchantSuggestedPriceFormData
) =>
  http.request<ApiBaseResponse<number>>(
    'put',
    'zhongben-admin/goldType/goldType/edit',
    {
      data
    }
  )

export const deleteGoldMerchantSuggestedSellingPrice = (params: {
  id: string
}) =>
  http.request<ApiBaseResponse<number>>(
    'delete',
    `zhongben-admin/goldType/goldType/delete`,
    {
      params
    }
  )
