import type { RouteRecordName } from 'vue-router'

export type CacheType = {
  mode: string
  name?: RouteRecordName
}

export type PositionType = {
  startIndex?: number
  length?: number
}

export type AppType = {
  sidebar: {
    opened: boolean
    withoutAnimation: boolean
    // 判断是否手动点击Collapse
    isClickCollapse: boolean
  }
  layout: string
  device: string
  viewportSize: { width: number; height: number }
}

export type MultiType = {
  path: string
  name: string
  meta: any
  query?: object
  params?: object
}

export type SetType = {
  title: string
  fixedHeader: boolean
  hiddenSideBar: boolean
}

export type UserInfo = {
  /** 用户id */
  userId: string
  /** 企微用户账号 */
  weComUsername: string
  /** 用户账号 */
  username: string
  /** 昵称 */
  nickname: string
  /** 邮箱 */
  email: string
  /** 手机号 */
  phone: string
  /** 性别 0-女 1-男 */
  sex: number
  /** 头像 */
  avatar: string
  /** 账号状态 0-禁用 1-启用 */
  status: number
  /** 上次登录 IP */
  loginIp: string
  /** 上次登录时间 */
  loginDate: Date
  /** 当前登录用户的角色标识列表 */
  roles: string[]
  /** 区域 */
  regions: string[]
  /** 当前登录用户的按钮级别权限 */
  permissions: string[]
}

export type UserType = {
  user: UserInfo | null
  isRemembered?: boolean
  loginDay?: number
  userInfoPollingTimer?: TimeoutHandle | null
}
