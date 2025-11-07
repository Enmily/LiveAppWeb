import type {
  Dict,
  DictItem,
  DressUpListItem,
  DressUpListParams,
  UploadFormData,
  UploadSuccessResult
} from '@/views/dressUp/list/types'
import type { AxiosRequestConfig } from 'axios'
import { http } from '@/utils/http'

/** 获取装扮列表 */
export const getDressUpList = (params: DressUpListParams) =>
  http.request<BaseResponse<BaseListResult<DressUpListItem>>>(
    'get',
    '/api/dress/list',
    {
      params
    }
  )

/** 新增装扮 */
export const addDressUp = (data: Partial<DressUpListItem>) =>
  http.request<BaseResponse<BaseAddOrEditResult>>('post', '/api/dress/add', {
    data
  })

/** 编辑装扮 */
export const updateDressUp = (data: Partial<DressUpListItem>) =>
  http.request<BaseResponse<BaseAddOrEditResult>>('put', '/api/dress/edit', {
    data
  })

/** 删除装扮 */
export const deleteDressUp = (id: string) =>
  http.request<BaseResponse>('delete', '/api/dress/delete', {
    params: { id }
  })

export const upload = (config: AxiosRequestConfig<UploadFormData>) =>
  http.request<BaseResponse<UploadSuccessResult>>(
    'post',
    '/api/dress/parseZipResource',
    {
      ...config,
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    }
  )

export const getDressUpTagDict = (
  params: PageRequestParams & { dictCode: string }
) =>
  http.request<BaseResponse<BaseListResult<Dict>>>(
    'get',
    '/zhongben-admin/sys/dict/list',
    { params }
  )

export const getDressUpTagDictItem = (
  params: PageRequestParams & { dictId: string }
) =>
  http.request<BaseResponse<BaseListResult<DictItem>>>(
    'get',
    '/zhongben-admin/sys/dictItem/list',
    { params }
  )
