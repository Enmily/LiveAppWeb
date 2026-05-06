import type {
  MallItemRegionBoard,
  MallItemRegionBoardRequest,
  MallItemRegionLayoutRequest
} from '@/views/userManage/svipPointMall/regionSort.types'
import { http } from '@/utils/http'

export const getMallItemRegionBoard = (data: MallItemRegionBoardRequest) =>
  http.request<ApiBaseResponse<MallItemRegionBoard>>(
    'post',
    '/api/auth/svip/mall-item-region/board',
    { data }
  )

export const saveMallItemRegionLayout = (data: MallItemRegionLayoutRequest) =>
  http.request<ApiBaseResponse<void>>(
    'post',
    '/api/auth/svip/mall-item-region/saveLayout',
    { data }
  )
