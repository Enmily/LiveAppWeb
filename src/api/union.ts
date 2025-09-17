import type {
  Union,
  UnionFormData,
  UnionQueryParams
} from '@/views/union/types'
import { downloadBlob } from '@kiti/utils'
import { http } from '@/utils/http'

// 获取工会列表
export const getUnionList = (params: UnionQueryParams) =>
  http.request<ApiBaseResponse<BaseListResponse<Union>>>(
    'get',
    '/zhongben-admin/anchor/list',
    {
      params
    }
  )

// 删除工会
export const deleteUnion = (unionId: string | number) =>
  http.request<ApiBaseResponse>('post', '/zhongben-admin/anchor/delete', {
    data: { unionId }
  })

// 恢复工会
export const activeUnion = (unionId: string | number) =>
  http.request<ApiBaseResponse>('post', '/zhongben-admin/anchor/active', {
    data: { unionId }
  })

// 新增工会
export const addUnion = (data: UnionFormData) =>
  http.request<ApiBaseResponse>('post', '/zhongben-admin/anchor/add', { data })

// 编辑工会
export const updateUnion = (data: UnionFormData) =>
  http.request<ApiBaseResponse>('post', '/zhongben-admin/anchor/update', {
    data
  })

// 导出Excel
export const exportUnionExcel = (
  params: UnionQueryParams = {},
  filename: string = '工会管理.xls'
) =>
  http
    .request<Blob>('get', '/zhongben-admin/anchor/exportExcel', {
      params,
      responseType: 'blob'
    })
    .then(res => {
      // 处理文件下载
      downloadBlob(res, filename)
    })

// 导入Excel
export const importUnionExcel = (file: File) => {
  const formData = new FormData()

  formData.append('file', file)

  return http.request<ApiBaseResponse>(
    'post',
    '/zhongben-admin/anchor/importExcel',
    {
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    }
  )
}
