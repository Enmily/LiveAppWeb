import type {
  LogItem,
  MenuItem,
  MenuItemForm,
  RoleForm,
  RoleItem,
  RoleListRequestParams,
  UserInfo,
  UserListRequestParams
} from '@/views/system/types'
import { checkResponse } from './utils'
import { http } from '@/utils/http'

/** 系统管理-用户管理列表 */
export const getUserList = (
  params: UserListRequestParams & PageRequestParams
) =>
  http
    .request<
      BaseResponse<BaseListResult<UserInfo>>
    >('get', '/api/auth/user/list', { params })
    .then(checkResponse)

/** 系统管理-用户管理-注册用户 */
export const registerUser = (data: UserInfo) =>
  http
    .request<BaseResponse<UserInfo>>('post', '/api/auth/register', { data })
    .then(checkResponse)

/** 系统管理-用户管理-更新用户 */
export const updateUser = (data: UserInfo) =>
  http
    .request<BaseResponse<void>>('put', '/api/auth/user/update', { data })
    .then(checkResponse)

/** 系统管理-用户管理-删除用户 */
export const deleteUser = (data: { userIds: string[] }) =>
  http
    .request<BaseResponse<void>>('delete', '/api/auth/user/delete', { data })
    .then(checkResponse)

/** 系统管理-用户管理-分配角色 */
export const assignRoles = (data: { userId: string; roleIds: string[] }) =>
  http
    .request<BaseResponse<void>>('post', '/api/role/associateUserAndRole', {
      data
    })
    .then(checkResponse)

/** 系统管理-角色管理列表 */
export const getRoleList = (
  params: RoleListRequestParams & PageRequestParams
) =>
  http
    .request<
      BaseResponse<BaseListResult<RoleItem>>
    >('get', '/api/role/list', { params })
    .then(checkResponse)

/** 系统管理-角色管理-新增角色 */
export const addRole = (data: RoleForm) =>
  http
    .request<BaseResponse<void>>('post', '/api/role', { data })
    .then(checkResponse)

/** 系统管理-角色管理-更新角色 */
export const updateRole = (data: RoleForm) =>
  http
    .request<BaseResponse<void>>('put', '/api/role', { data })
    .then(checkResponse)

/** 系统管理-角色管理-删除角色 */
export const deleteRole = (data: { roleIds: string[] }) =>
  http
    .request<BaseResponse<void>>('delete', '/api/role', { data })
    .then(checkResponse)

/** 系统管理-角色管理-分配菜单权限 */
export const assignMenus = (data: { roleId: string; menuIds: string[] }) =>
  http
    .request<BaseResponse<void>>('post', '/api/role/associateRoleAndMenu', {
      data
    })
    .then(checkResponse)

/** 系统管理-角色管理-菜单列表 */
export const getAllMenuList = () =>
  http
    .request<BaseResponse<MenuItem[]>>('get', '/api/menu/getAllMenuList')
    .then(checkResponse)

/** 路由列表 */
export const getMenuList = () =>
  http
    .request<BaseResponse<MenuItem[]>>('get', '/api/menu/list')
    .then(checkResponse)

/** 系统管理-角色管理-新增菜单 */
export const addMenu = (data: MenuItemForm) =>
  http
    .request<BaseResponse<any>>('post', '/api/menu', { data })
    .then(checkResponse)

/** 系统管理-角色管理-修改菜单 */
export const updateMenu = (data: MenuItemForm) =>
  http
    .request<BaseResponse<any>>('put', '/api/menu', { data })
    .then(checkResponse)

/** 系统管理-角色管理-删除菜单 */
export const deleteMenu = (data: { menuIds: string[] }) =>
  http
    .request<BaseResponse<void>>('delete', '/api/menu', { data })
    .then(checkResponse)

/** 系统管理-操作日志-列表 */
export const getLogList = (params: any) =>
  http
    .request<
      BaseResponse<BaseListResult<LogItem>>
    >('get', '/api/log/list', { params })
    .then(checkResponse)
