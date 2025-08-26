import type {
  GoldMerchantAddFormData,
  GoldMerchantDetail,
  GoldMerchantEditFormData,
  GoldMerchantListItem,
  GoldMerchantSearchParams
} from '@/views/wallet/goldMerchantManage/list/types'
import { downloadBlob } from '@kiti/utils'
import { http } from '@/utils/http'
import { t } from '@/plugins/i18n'

type GoldMerchantListParams = GoldMerchantSearchParams & PageRequestParams

export const getGoldMerchantList = (params: GoldMerchantListParams) =>
  http.request<ApiBaseResponse<BaseListResponse<GoldMerchantListItem>>>(
    'get',
    'zhongben-admin/userGoldMerchant/list',
    {
      params
    }
  )

export const addGoldMerchant = (data: GoldMerchantAddFormData) =>
  http.request<ApiBaseResponse>('post', 'zhongben-admin/userGoldMerchant/add', {
    data
  })

export const exportGoldMerchantList = (data: GoldMerchantSearchParams) =>
  http
    .request<Blob>('get', 'zhongben-admin/userGoldMerchant/exportList', {
      params: data,
      responseType: 'blob'
    })
    .then(res => {
      downloadBlob(res, `${t('menus.goldMerchantList')}.xls`)
    })

/**
 * @param data 币商 ID
 */
export const activateGoldMerchant = (data: { id: string }) =>
  http.request<ApiBaseResponse>(
    'delete',
    'zhongben-admin/userGoldMerchant/activate',
    {
      params: data
    }
  )

/**
 * @param data 币商 ID
 */
export const freezeGoldMerchant = (data: { id: string }) =>
  http.request<ApiBaseResponse>(
    'delete',
    'zhongben-admin/userGoldMerchant/delete',
    {
      params: data
    }
  )

/**
 * @param data 币商 ID
 */
export const getGoldMerchantDetail = (data: { merchantId: string }) =>
  http.request<ApiBaseResponse<GoldMerchantDetail>>(
    'get',
    'zhongben-admin/userGoldMerchant/detail',
    {
      params: data
    }
  )

export const updateGoldMerchant = (data: GoldMerchantEditFormData) =>
  http.request<ApiBaseResponse>('put', 'zhongben-admin/userGoldMerchant/edit', {
    data
  })
