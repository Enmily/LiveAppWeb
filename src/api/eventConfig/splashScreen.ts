import type {
  SplashScreenAddFormData,
  SplashScreenEditFormData,
  SplashScreenListItem,
  SplashScreenListParams
} from '@/views/eventConfig/splashScreen/types'
import { http } from '@/utils/http'

/** 获取启动屏列表 */
export const getSplashScreenList = (params: SplashScreenListParams) =>
  http.request<ApiBaseResponse<BaseListResponse<SplashScreenListItem>>>(
    'get',
    '/zhongben-admin/banner/banner/list',
    {
      // 暂时沿用旧接口，使用 query 参数进行查询
      params: { site: 4, ...params }
    }
  )

/** 新增启动屏 */
export const addSplashScreen = (data: SplashScreenAddFormData) =>
  http.request<ApiBaseResponse<any>>(
    'post',
    '/zhongben-admin/banner/banner/add',
    {
      data: { site: 4, ...data }
    }
  )

/** 编辑启动屏 */
export const editSplashScreen = (data: SplashScreenEditFormData) =>
  http.request<ApiBaseResponse<any>>(
    'put',
    '/zhongben-admin/banner/banner/edit',
    {
      data: { site: 4, ...data }
    }
  )
