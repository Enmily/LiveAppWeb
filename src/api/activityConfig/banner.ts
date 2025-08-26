import type {
  FormData,
  ListItem,
  SearchParams
} from '@/views/activityConfig/banner/types'
import { http } from '@/utils/http'

/** 获取轮播图列表 */
const getList = <T>(params: any) =>
  http.request<ApiBaseResponse<BaseListResponse<T>>>(
    'get',
    '/zhongben-admin/banner/banner/list',
    { params }
  )

/** 新增轮播图 */
const addFormData = (data: any) =>
  http.request<ApiBaseResponse<void>>(
    'post',
    '/zhongben-admin/banner/banner/add',
    { data }
  )

/** 编辑轮播图 */
const editFormData = (data: any) =>
  http.request<ApiBaseResponse<void>>(
    'put',
    '/zhongben-admin/banner/banner/edit',
    { data }
  )

/** 列表参数 */
type ListParams = SearchParams & PageRequestParams

// 暂时沿用旧接口，LiveBanner 固定 site: 2
export const getLiveBannerList = (params: ListParams) =>
  getList<ListItem>({ site: 2, ...params })

export const addLiveBanner = (data: FormData) =>
  addFormData({ site: 2, ...data })

export const editLiveBanner = (data: FormData) =>
  editFormData({ site: 2, ...data })

// 暂时沿用旧接口，SplashScreenBanner 固定 site: 4
export const getSplashScreenBannerList = (params: ListParams) =>
  getList<ListItem>({ site: 4, ...params })

export const addSplashScreenBanner = (data: FormData) =>
  addFormData({ site: 4, ...data })

export const editSplashScreenBanner = (data: FormData) =>
  editFormData({ site: 4, ...data })
