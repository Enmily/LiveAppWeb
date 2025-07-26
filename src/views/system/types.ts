import type { UserInfo } from '@/store/types'

/** 用户列表请求参数 */
interface UserListRequestParams {
  username?: string
  weComUsername?: string
  status?: number
  roles?: string
  // roleIds?: string[]
}

/** 角色列表请求参数 */
interface RoleListRequestParams {
  roleKey?: string
  roleName?: string
  status?: number
}

/** 角色 */
interface RoleItem {
  /** 角色 ID */
  roleId: string
  /** 角色标识 */
  roleKey: string
  /** 角色名称 */
  roleName: string
  /** 角色排序 */
  roleSort: number
  /** 角色权限列表 */
  permissions: string[]
  /** 角色区域列表 */
  regions: string[]
  /** 角色菜单 ID 列表 */
  menuIds: string[]
  /** 角色状态 */
  status: number
}

/** 角色表单 */
interface RoleForm {
  roleKey: string
  roleName: string
  roleSort?: number
  permissions?: string[]
  regions?: string[]
  status: number
}

/** 角色常量对象 */
interface RoleObj {
  roles?: RoleItem[]
  roleOptions?: {
    label: string
    value: string
  }[]
  roleMap?: Record<string, string>
}

/** 授予角色表单 */
interface AssignRoleInfo {
  /** 用户 ID */
  userId: string
  /** 用户名 */
  username: string
  /** 选中的角色 ID 列表 */
  ids: string[]
}

/** 用户表单 */
interface UserForm {
  /** 用户 ID */
  userId?: string
  /** 昵称 */
  nickname: string
  /** 用户名 */
  username: string
  /** 密码 */
  password?: string
  /** 电话 */
  phone?: string
  /** 邮箱 */
  email?: string
  /** 性别 */
  sex?: number
  /** 状态 */
  status?: number
}

/** 菜单 */
interface MenuItem {
  /** 菜单 ID */
  id: string
  /** 父菜单 ID */
  parentId: string
  /** 菜单类型（0 代表菜单、1 代表按钮）*/
  menuType: number
  /** 菜单标题 `menus.home` */
  title: string
  /** 路由名称 `Home` */
  name: string
  /** 路由路径 `/home` */
  path: string
  /** 组件路径 `home/index` */
  component: string
  /** 菜单排序 */
  menuRank: number
  /** 重定向路径 `/home` */
  redirect: string
  /** 菜单图标 `ep:lollipop` */
  icon: string
  /** 页面内权限 `btn:add:page1 | content:read:page2` */
  auths: string
  /** 多语言内容 `purchaseTransfer` */
  i18nModule: string
  /** 菜单是否显示链接 */
  showLink: boolean
  /** 菜单是否显示父级 */
  showParent: boolean
}

/** 菜单树结构 */
interface MenuTreeItem extends MenuItem {
  children?: MenuTreeItem[]
}

/** 菜单表单项 */
interface MenuItemForm extends Omit<MenuTreeItem, 'id'> {
  higherMenuOptions?: MenuTreeItem[]
}

export type {
  UserListRequestParams,
  RoleListRequestParams,
  AssignRoleInfo,
  RoleItem,
  RoleForm,
  RoleObj,
  UserForm,
  UserInfo,
  MenuItemForm,
  MenuItem,
  MenuTreeItem
}
