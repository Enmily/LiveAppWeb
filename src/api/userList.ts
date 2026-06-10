import type {
  BindableAppSource,
  IAddDomainToUserParams,
  IDomainCatalog,
  ModesItem,
  NewUserListSearchParams,
  NewUserListTableRow,
  UpdateBasicCountryCodeReq,
  UserLevel,
  UserListSearchParams,
  UserListTableRow,
  VipInfo
} from '@/views/user/list/types'
import { downloadBlob } from '@kiti/utils'
import { http } from '@/utils/http'

/**
 * 获取用户列表
 * @deprecated 改用 fetchUserList
 * */
export const getListData = (data: UserListSearchParams) =>
  http.request<ApiBaseResponse<BaseListResponse<UserListTableRow>>>(
    'get',
    'zhongben-admin/user/user/list',
    {
      params: data
    }
  )

export const fetchUserList = (data: NewUserListSearchParams) =>
  http.request<ApiBaseResponse<BaseListResponse<NewUserListTableRow>>>(
    'post',
    '/api/auth/kiti-user/list',
    {
      data
    }
  )

export const updateBasicCountryCode = (data: UpdateBasicCountryCodeReq) =>
  http.request<ApiBaseResponse>(
    'post',
    '/api/auth/kiti-user/updateBasicCountryCode',
    {
      data
    }
  )

export const addUserContraband = (data: object) =>
  http.request<ApiBaseResponse>(
    'post',
    'zhongben-admin/userContraband/userContraband/add',
    {
      params: data
    }
  )

export const editUserContraband = (data: object) =>
  http.request<ApiBaseResponse>(
    'put',
    'zhongben-admin/userContraband/userContraband/edit',
    {
      data
    }
  )

export const queryLevelConfigList = () =>
  http.request<ApiBaseResponse<UserLevel[]>>(
    'get',
    'zhongben-admin/levelConfig/levelConfig/queryAllLevelConfigList'
  )

export const updateUserLevel = (data: object) =>
  http.request<ApiBaseResponse>(
    'put',
    'zhongben-admin/userLevel/userLevel/updateUserLevel',
    {
      data
    }
  )

export const editSex = (data: object) =>
  http.request<ApiBaseResponse>('put', 'zhongben-admin/user/user/editSex', {
    data
  })

export const updateAi = (data: object) =>
  http.request<ApiBaseResponse>('put', 'zhongben-admin/user/user/updateAi', {
    data
  })

export const queryModes = () =>
  http.request<ApiBaseResponse<ModesItem[]>>(
    'get',
    'zhongben-admin/user/user/getModes'
  )

export const editInviteRecord = (data: object) =>
  http.request<ApiBaseResponse>(
    'put',
    'zhongben-admin/inviteRecord/inviteRecord/editInviteRecord',
    {
      data
    }
  )

export const updateUserVip = (data: object) =>
  http.request<ApiBaseResponse>(
    'post',
    'zhongben-admin/user/user/updateUserVip',
    {
      data
    }
  )

export const queryVipList = () =>
  http.request<ApiBaseResponse<VipInfo[]>>(
    'get',
    'zhongben-admin/room/roomVipSet/selectList'
  )

export const downloadFile = (data: object) =>
  http
    .request<Blob>('get', 'zhongben-admin/user/user/exportXls', {
      params: data,
      responseType: 'blob'
    })
    .then(res => {
      // 处理文件下载
      downloadBlob(res, '用户列表.xls')
    })

export const updateEmail = (data: object) =>
  http.request<ApiBaseResponse>('post', 'zhongben-admin/userEmail/change', {
    data
  })

export const addExemptionTimes = (data: object) =>
  http.request<ApiBaseResponse>(
    'post',
    '/api/auth/verificationCode/addExemptionTimes',
    {
      data
    }
  )

export type { AppSource, BindableAppSource } from '@/views/user/list/types'

export interface IBindAccountReq {
  appId: BindableAppSource
  /** source app idNum */
  wrapperIdNum: number
  /** kiti idNum */
  kitiIdNum: number
}

export const bindKitiAccount = (data: IBindAccountReq) =>
  http.request<BaseResponse>('post', 'api/auth/kiti-user/wrapperChangeBind', {
    data
  })

/**
 * 当前 domain_config 展开的全量域名替换目录（供管理页勾选）
 * @returns 域名配置列表
 */
export const domainCatalogList = () =>
  http.request<ApiBaseResponse<IDomainCatalog[]>>(
    'get',
    '/api/auth/domain/catalog'
  )

/**
 * 指定用户已配置的域名覆盖列表（有序）
 */
export const userEntries = (userId: string) =>
  http.request<ApiBaseResponse<IDomainCatalog[]>>(
    'get',
    '/api/auth/domain/userEntries',
    { params: { userId } }
  )

/**
 * 将勾选项加入该用户列表：新勾选项插到队首；与已有 (initDomain+domain) 冲突则去重
 */
export const addDomainToUser = (data: IAddDomainToUserParams) =>
  http.request<ApiBaseResponse>('post', '/api/auth/domain/addToUser', {
    data
  })

export interface FetchDomainSpeedListBody {
  userId: string
  speedType: SpeedTypeEnumType
  pageNo?: number
  pageSize?: number
}

export const SpeedTypeEnum = {
  CDN: 1,
  GA: 2
} as const

export type SpeedTypeEnumType =
  (typeof SpeedTypeEnum)[keyof typeof SpeedTypeEnum]

export interface SpeedListItem {
  id: number
  /** 批次号 */
  batch: string
  /** 测速类型 CDN/API */
  speedType: SpeedTypeEnumType
  /** 请求耗时（毫秒） */
  costMs: number
  /** 测速的 url */
  testUrl: string
  /** 测速是否成功 */
  success: 0 | 1
  /** 扩展字段 JSON */
  extra: string
  /** 本条数据创建时间 */
  createTime: string
}

export interface ExtraAttrsType {
  /** 资源大小(B) */
  size: number
  /** 测试速度(KB/s) */
  speed: number
  /** 当前测速状态 */
  status: string
  /** 状态码(未知为 0) */
  statusCode: string
  /** 是否启用 VPN */
  vpn: boolean
  /** 是否跨域 */
  corsBlocked: boolean
  /** 主域名 */
  domain: string
}

/** 获取当前用户域名测速列表 */
export const fetchUserDomainSpeedList = (data: FetchDomainSpeedListBody) =>
  http.request<BaseResponse<BaseListResult<SpeedListItem>>>(
    'post',
    '/api/auth/domain/speed/list',
    { data }
  )
