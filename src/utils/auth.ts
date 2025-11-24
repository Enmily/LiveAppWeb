import { isIncludeAllChildren, isString, storageLocal } from '@pureadmin/utils'
import Cookies from 'js-cookie'
import type { UserInfo } from '@/store/types'
import { useUserStoreHook } from '@/store/modules/user'

export interface DataInfo<T> {
  /** token */
  token: string
  /** `token`的过期时间（时间戳） */
  expires?: T
  /** 用于调用刷新accessToken的接口时所需的token */
  refreshToken?: string
  /** 用户数据 */
  userInfo: UserInfo
}

export const userKey = 'kiti-operation-user-info'
export const TokenKey = 'authorized-token'
/**
 * 通过`multiple-tabs`是否在`cookie`中，判断用户是否已经登录系统，
 * 从而支持多标签页打开已经登录的系统后无需再登录。
 * 浏览器完全关闭后`multiple-tabs`将自动从`cookie`中销毁，
 * 再次打开浏览器需要重新登录系统
 * */
export const multipleTabsKey = 'multiple-tabs'

/** 获取`token` */
export function getToken(): DataInfo<number> {
  // 此处与`TokenKey`相同，此写法解决初始化时`Cookies`中不存在`TokenKey`报错
  return Cookies.get(TokenKey)
    ? JSON.parse(Cookies.get(TokenKey))
    : storageLocal().getItem(userKey)
}

export function setUserInfo(
  userInfo: UserInfo,
  _refreshToken?: string,
  _expires?: number
) {
  const oldData: DataInfo<number> = storageLocal().getItem(userKey)
  const refreshToken = _refreshToken ?? oldData?.refreshToken
  const expires = _expires ?? oldData?.expires

  useUserStoreHook().SET_USER(userInfo)
  console.log('setUserInfo', userInfo)
  storageLocal().setItem(userKey, {
    refreshToken,
    expires,
    userInfo
  })
  console.log(
    'storageLocal().getItem(userKey)',
    storageLocal().getItem(userKey)
  )
}

/**
 * @description 设置`token`以及一些必要信息并采用无感刷新`token`方案
 * 无感刷新：后端返回`token`（访问接口使用的`token`）、`refreshToken`（用于调用刷新`token`的接口时所需的`token`，`refreshToken`的过期时间（比如30天）应大于`token`的过期时间（比如2小时））、`expires`（`token`的过期时间）
 * 将`token`、`expires`、`refreshToken`这三条信息放在key值为authorized-token的cookie里（过期自动销毁）
 * 将`avatar`、`username`、`nickname`、`roles`、`permissions`、`refreshToken`、`expires`这七条信息放在key值为`kiti-operation-user-info`的localStorage里（利用`multipleTabsKey`当浏览器完全关闭后自动销毁）
 */
export function setToken(data: DataInfo<Date>) {
  let expires = 0
  const { token, refreshToken, userInfo } = data
  const { isRemembered, loginDay } = useUserStoreHook()

  expires = new Date(data.expires).getTime() // 如果后端直接设置时间戳，将此处代码改为expires = data.expires，然后把上面的DataInfo<Date>改成DataInfo<number>即可
  const cookieString = JSON.stringify({ token, expires, refreshToken })

  console.log('cookieString', cookieString, expires)
  if (expires > 0) {
    // 计算 Cookie 过期时间（天数），添加最小值保护，避免负数或过小的值
    const cookieExpiresDays = Math.max((expires - Date.now()) / 86400000, 0.01)

    Cookies.set(TokenKey, cookieString, {
      expires: cookieExpiresDays
    })
  } else {
    Cookies.set(TokenKey, cookieString, {
      expires: 2
    })
  }
  console.log('Cookies.get(TokenKey)', Cookies.get(TokenKey))

  Cookies.set(
    multipleTabsKey,
    'true',
    isRemembered
      ? {
          expires: loginDay
        }
      : {}
  )

  const info =
    userInfo || storageLocal().getItem<DataInfo<number>>(userKey)?.userInfo

  useUserStoreHook().SET_USER(info)
  setUserInfo(info, refreshToken, expires)
}

/** 删除`token`以及key值为`kiti-operation-user-info`的localStorage信息 */
export function removeToken() {
  Cookies.remove(TokenKey)
  Cookies.remove(multipleTabsKey)
  storageLocal().removeItem(userKey)
}

/** 格式化token（jwt格式） */
export const formatToken = (token: string): string => 'Bearer ' + token

/** 是否有按钮级别的权限（根据登录接口返回的`permissions`字段进行判断）*/
export const hasPerms = (value: string | Array<string>): boolean => {
  if (!value) {
    return false
  }
  const allPerms = '*:*:*'
  const permissions = useUserStoreHook().user?.permissions || []

  if (!permissions) {
    return false
  }
  if (permissions.length === 1 && permissions[0] === allPerms) {
    return true
  }
  const isAuths = isString(value)
    ? permissions.includes(value)
    : isIncludeAllChildren(value, permissions)

  return isAuths ? true : false
}
