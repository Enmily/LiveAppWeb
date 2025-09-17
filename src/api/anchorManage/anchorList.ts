import type {
  AnchorInfo,
  AnchorListFilter,
  EditAnchorParamsType
} from '@/views/anchorManage/anchorList/types'
import { downloadBlob } from '@kiti/utils'
import { http } from '@/utils/http'

export const getList = (data: AnchorListFilter) =>
  http.request<ApiBaseResponse<BaseListResponse>>(
    'get',
    '/zhongben-admin/userAnchor/list',
    {
      params: data
    }
  )

export const downloadFile = (data: AnchorListFilter) =>
  http
    .request<Blob>('get', 'zhongben-admin/userAnchor/exportXls', {
      params: data,
      responseType: 'blob'
    })
    .then(res => {
      // 处理文件下载
      downloadBlob(res, '主播列表.xls')
    })

export const queryUnionList = () =>
  http.request<ApiBaseResponse<AnchorInfo[]>>(
    'get',
    '/zhongben-admin/anchor/allList'
  )

export const deleteAnchor = (id: number) =>
  http.request<ApiBaseResponse>('delete', `/zhongben-admin/userAnchor/delete`, {
    params: {
      id
    }
  })

export const activateAnchor = (id: number) =>
  http.request<ApiBaseResponse>(
    'delete',
    `/zhongben-admin/userAnchor/activate`,
    {
      params: {
        id
      }
    }
  )

export const postAddAnchor = (data: EditAnchorParamsType) =>
  http.request<ApiBaseResponse>('post', `/zhongben-admin/userAnchor/add`, {
    data
  })

export const putEditAnchor = (data: EditAnchorParamsType) =>
  http.request<ApiBaseResponse>('put', `/zhongben-admin/userAnchor/edit`, {
    data
  })
