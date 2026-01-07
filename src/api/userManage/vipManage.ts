import type {
  LatestSvipUserInfo,
  QueryInterveneVipResponse,
  VipManageSearchParams,
  VipRecord
} from '@/views/userManage/vipManage/types'
import { downloadBlob } from '@kiti/utils'
import { http } from '@/utils/http'

// 获取工会列表
export const getUnionList = () =>
  http.request<ApiBaseResponse<Array<{ id: number; name: string }>>>(
    'get',
    '/zhongben-admin/anchor/allList'
  )

// 获取VIP用户列表 (mock)
// export const getVipUserList = (params: VipManageSearchParams) =>
//   http.request<ApiBaseResponse<BaseListResponse>>(
//     'get',
//     '/zhongben-admin/user/userVipManage/list-vip',
//     {
//       params
//     }
//   )

export const getVipUserList = (data: VipManageSearchParams) =>
  http.request<ApiBaseResponse<BaseListResponse>>(
    'post',
    '/api/auth/svip/selectUserVipList',
    {
      data
    }
  )

// 查询用户VIP干预记录
export const queryInterveneVip = (params: { userId: string | number }) =>
  http.request<ApiBaseResponse<QueryInterveneVipResponse>>(
    'get',
    '/api/auth/svip/queryInterveneVip',
    {
      params
    }
  )

// 新增VIP干预记录
export const addInterveneVip = (data: VipRecord) =>
  http.request<ApiBaseResponse>('post', '/api/auth/svip/addInterveneVip', {
    data
  })

// 编辑VIP干预记录
export const editInterveneVip = (data: VipRecord) =>
  http.request<ApiBaseResponse>('post', '/api/auth/svip/editInterveneVip', {
    data
  })

export const downloadFile = (data: VipManageSearchParams) =>
  http
    .request(
      'get',
      'zhongben-admin/user/userVipManage/exportXls',
      {
        params: data
      },
      { responseType: 'blob' }
    )
    .then(res => {
      // 处理文件下载
      downloadBlob(res as Blob, 'VIP管理列表.xls')
    })

export const getHistoryForm = (params: { userId: string | number }) =>
  http.request<ApiBaseResponse<LatestSvipUserInfo[]>>(
    'get',
    '/api/auth/svip/svipUserInfoList',
    {
      params
    }
  )
