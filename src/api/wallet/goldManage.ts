import type {
  AddGoldManageParams,
  GoldManageFilter
} from '@/views/wallet/rechargeAndCoin/goldManage/types'
import { http } from '@/utils/http'

export const queryGoldManageList = (data: GoldManageFilter) =>
  http.request<ApiBaseResponse<BaseListResponse>>(
    'get',
    'zhongben-admin/goldType/goldType/list',
    {
      params: data
    }
  )

export const addGoldType = (data: AddGoldManageParams) =>
  http.request<ApiBaseResponse>(
    'post',
    'zhongben-admin/goldType/goldType/add',
    {
      data
    }
  )

export const editGoldType = (data: AddGoldManageParams) =>
  http.request<ApiBaseResponse>(
    'put',
    'zhongben-admin/goldType/goldType/edit',
    {
      data
    }
  )
