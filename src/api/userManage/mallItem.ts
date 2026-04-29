import type {
  MallItemAddOrUpdateRequest,
  MallItemPageRequest,
  MallItemRecord,
  SvipMallItemParseZipResult
} from '@/views/userManage/svipPointMall/types'
import { http } from '@/utils/http'

export const getMallItemPage = (
  data: MallItemPageRequest & PageRequestParams
) =>
  http.request<ApiBaseResponse<BaseListResponse<MallItemRecord>>>(
    'post',
    '/api/auth/svip/mall-item/page',
    { data }
  )

export const saveMallItem = (data: MallItemAddOrUpdateRequest) =>
  http.request<ApiBaseResponse<number>>(
    'post',
    '/api/auth/svip/mall-item/addOrUpdate',
    { data }
  )

export const uploadMallItemAsset = (data: FormData) =>
  http.request<ApiBaseResponse<SvipMallItemParseZipResult>>(
    'post',
    '/api/auth/svip/mall-item/parseZipResource',
    { data, headers: { 'Content-Type': 'multipart/form-data' } }
  )
