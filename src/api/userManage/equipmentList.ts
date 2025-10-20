import type {
  EditUserType,
  EquipmentListFilter
} from '@/views/userManage/equipmentList/types'
import { http } from '@/utils/http'

export const getList = (params: EquipmentListFilter) =>
  http.request<ApiBaseResponse<BaseListResponse>>(
    'get',
    '/zhongben-admin/user/user/equipmentList',
    {
      params
    }
  )

export const referrerEquipmentApi = (params: EditUserType) =>
  http.request<ApiBaseResponse>('get', '/zhongben-admin/user/user/equipment', {
    params
  })
