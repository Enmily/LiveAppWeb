import type {
  AnchorQualityReviewParams,
  ApproveSuperParams,
  BatchResult
} from '@/types/anchor/ultimateViewList'
import { downloadBlob } from '@kiti/utils'
import { http } from '@/utils/http'

// 新增录用接口参数类型
export interface AddNewHireParams {
  idNums: string
  qualityStatus: string
}

// 获取主播终审列表
export function getAnchorQualityReviewList(params: AnchorQualityReviewParams) {
  return http.request<ApiBaseResponse<BaseListResponse>>(
    'get',
    'zhongben-admin/anchorQualityReviewAdmin/list',
    { params }
  )
}

export const downloadFile = (data: AnchorQualityReviewParams) =>
  http
    .request<Blob>('get', 'zhongben-admin/anchorQualityReviewAdmin/exportXls', {
      params: data,
      responseType: 'blob'
    })
    .then(res => {
      downloadBlob(res, '签约主播定级列表.xls')
    })

// 下载模板
export const downloadTemplate = () =>
  http
    .request<ApiBaseResponse>(
      'get',
      'zhongben-admin/anchorQualityReviewAdmin/downloadTemplateV2'
    )
    .then(res => {
      if (res.success) {
        // 使用fetch获取文件内容
        return fetch(res.message)
          .then(response => response.blob())
          .then(blob => {
            downloadBlob(blob, '主播等级批量修改模板.xlsx')
          })
          .catch(error => {
            throw new Error('下载失败: ' + error.message)
          })
      }
      throw new Error(res.message || '模板下载失败')
    })

// 新增录用接口
export function addNewHire(params: AddNewHireParams) {
  return http.request<ApiBaseResponse>(
    'post',
    'zhongben-admin/anchorQualityReviewAdmin/loadCommissionVerifyByOperator',
    { data: params }
  )
}

// 批量修改接口
export function batchEdit(file: File) {
  const formData = new FormData()

  formData.append('file', file)

  return http.request<ApiBaseResponse<BatchResult>>(
    'post',
    'zhongben-admin/anchorQualityReviewAdmin/importExcel',
    {
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    }
  )
}

export function batchUpload(file: File) {
  const formData = new FormData()

  formData.append('file', file)

  return http.request<BaseResponse<BatchResult>>(
    'post',
    '/anchorQualityReviewAdmin/batchEdit',
    {
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    }
  )
}

// 审核提交接口
export function approveSuper(formData: ApproveSuperParams) {
  return http.request<ApiBaseResponse>(
    'post',
    'zhongben-admin/anchorQualityReviewAdmin/approveSuper-super',
    { data: formData }
  )
}

// 获取主播佣金状态列表
export function getCommissionStatusList() {
  return http.request<
    ApiBaseResponse<
      {
        code: string
        status: string
      }[]
    >
  >('post', '/zhongben-admin/anchorQualityReviewAdmin/commission-statuses')
}
