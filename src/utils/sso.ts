import { type DataInfo, getToken, removeToken, setToken } from './auth'
import { getQueryMap } from '@pureadmin/utils'
import { postSsoLogout } from '@/api/sso'
// import { http } from '@/utils/http'

import { getSSOConfig as getConfig } from '@/config/sso'

import { useUserStoreHook } from '@/store/modules/user'

/**
 * SSO参数接口
 */
export interface SSOParams {
  /** 用户token */
  token: string
  /** 用户信息 */
  userInfo: any
  /** 角色信息 */
  roles?: string[]
  /** 权限信息 */
  permissions?: string[]
  /** 过期时间 */
  expires?: number
}

/**
 * 获取SSO配置（异步，支持从后端获取）
 */
export async function getSSOConfig() {
  return await getConfig()
}

/**
 * 获取SSO配置（同步，用于需要立即获取的场景）
 */
export async function isSSOEnabled(): Promise<boolean> {
  const cfg = await getConfig()

  return cfg.enabled
}

/**
 * 检查是否已登录
 * 只需要检查 token 是否存在，userInfo 可能暂时为空（SSO 回调时会先设置 token，再获取 userInfo）
 */
export function isLoggedIn(): boolean {
  const token = getToken()

  return !!token?.token
}

/**
 * 统一的SSO重定向处理
 */
function redirectTo(url: string, logMessage: string): void {
  console.warn(logMessage, url)
  window.location.href = url
}

/**
 * 跳转到SSO登录页面
 */
export async function redirectToSSOLogin(): Promise<void> {
  if (!(await isSSOEnabled())) {
    console.warn('SSO is not enabled')
    return
  }
  const config = await getConfig()
  const ssoLoginUrl = `${config.serverUrl}?subsystem=${config.subsystem}&redirect_uri=${encodeURIComponent(config.redirectUri)}`

  redirectTo(ssoLoginUrl, 'Redirecting to SSO login:')
}

/**
 * 处理SSO回调
 * 从URL参数中获取token信息，然后存储到cookie中，用户信息通过接口获取
 */

export async function handleSSOCallback(): Promise<boolean> {
  if (!(await isSSOEnabled())) {
    return false
  }

  // 获取URL参数
  const params = getQueryMap(location.href) as any

  // 检查必要的SSO参数（上游传 sso_token）
  const requiredParams = ['sso_token']
  const hasRequiredParams = requiredParams.every(param => params[param])

  if (!hasRequiredParams) {
    console.warn('No SSO token parameter found in URL')
    return false
  }
  // console.log('params', params)

  try {
    // 清空本地旧信息
    removeToken()

    // 构建token数据（只保存token，用户信息通过接口获取）
    const tokenData: DataInfo<Date> = {
      token: params.sso_token,
      userInfo: null, // 用户信息通过接口获取
      expires: params.expires
        ? new Date(parseInt(params.expires))
        : new Date(Date.now() + 24 * 60 * 60 * 1000),
      refreshToken: params.sso_refresh_token
    }

    // console.log('tokenData', tokenData)

    // 保存到cookie
    setToken(tokenData)

    // 获取用户信息
    await useUserStoreHook().getNewUserInfo()

    // 启动用户信息轮询
    useUserStoreHook().startUserInfoPolling()

    // 清理URL参数（使用 nextTick 确保在路由导航完成后清理）
    // await new Promise(resolve => setTimeout(resolve, 0))
    cleanSSOUrl()

    console.warn('SSO login successful')
    return true
  } catch (error) {
    console.error('SSO callback handling failed:', error)
    return false
  }
}

/**
 * 清理URL中的SSO参数
 */
function cleanSSOUrl(): void {
  const { origin, pathname, hash, search } = window.location

  // SSO参数列表
  const paramsToRemove = [
    'sso_token',
    'sso_refresh_token',
    'sso_user_id',
    'sso_user_name',
    'sso_subsystem',
    'sso_app'
  ]

  // 1) 处理 hash 路由的查询（#/path?query）——仅移除 SSO 相关参数，保留其它业务查询
  if (hash && hash.includes('?')) {
    const [hashPath, hashQuery] = hash.split('?')
    const usp = new URLSearchParams(hashQuery)

    paramsToRemove.forEach(k => usp.delete(k))

    const newQuery = usp.toString()
    const newHash = newQuery ? `${hashPath}?${newQuery}` : hashPath

    // 构建新的完整URL，确保使用正确的格式
    const newUrl = `${origin}${pathname}${search ? search : ''}${newHash}`

    window.location.replace(newUrl)

    console.warn('SSO URL cleaned (hash):', newUrl)
    return
  }

  // 2) 处理非 hash 的 search 查询参数
  if (search) {
    const usp = new URLSearchParams(search)

    paramsToRemove.forEach(param => {
      usp.delete(param)
    })

    const newSearch = usp.toString()
    const newUrl = `${origin}${pathname}${newSearch ? `?${newSearch}` : ''}${hash || ''}`

    window.location.replace(newUrl)

    console.warn('SSO URL cleaned (search):', newUrl)
    return
  }

  // 如果既没有 hash 参数也没有 search 参数，直接返回
  console.warn('No SSO parameters found to clean')
}

/**
 * 登出并跳转到SSO登出页面
 */
export async function logoutFromSSO(): Promise<void> {
  if (!(await isSSOEnabled())) {
    // 如果未启用SSO，执行本地登出
    useUserStoreHook().logOut()
    return
  }

  const config = await getConfig()
  const ssoLogoutUrl = `${config.serverUrl}?subsystem=${config.subsystem}&redirect_uri=${encodeURIComponent(config.redirectUri)}`

  console.warn('ssoLogoutUrl', ssoLogoutUrl)
  // 调用后端登出接口，再跳转到SSO登出页（忽略接口失败，保证能跳转）
  postSsoLogout()
    .catch(() => undefined)
    .finally(() => {
      redirectTo(ssoLogoutUrl, 'Redirecting to SSO logout:')
    })
  // http
  //   .request('post', '/sso/auth/logout')
  //   .catch(() => undefined)
  //   .finally(() => {
  //     redirectTo(ssoLogoutUrl, 'Redirecting to SSO logout:')
  //   })
}

/**
 * 检查SSO状态
 * 如果未登录且启用了SSO，则跳转到SSO登录页面
 */
export async function checkSSOStatus(): Promise<void> {
  if (!(await isSSOEnabled())) {
    return
  }

  if (!isLoggedIn()) {
    console.warn('User not logged in, redirecting to SSO')
    redirectToSSOLogin()
  }
}

/**
 * 初始化SSO
 * 在应用启动时调用，处理SSO回调和状态检查
 */
export async function initSSO(): Promise<void> {
  if (!(await isSSOEnabled())) {
    console.warn('SSO is disabled')
    return
  }

  // 仅当 URL 上确实带有回调参数时才处理回调
  const href = window.location.href
  const hasSSOParams = href.includes('sso_token=') || href.includes('token=')
  const hasRefreshParam =
    href.includes('sso_refresh_token=') || href.includes('refreshToken=')

  if (hasSSOParams || hasRefreshParam) {
    const handledCallback = await handleSSOCallback()

    if (handledCallback) {
      return
    }
  }

  // 检查 token 是否存在且有效
  const tokenData = getToken()

  if (tokenData?.token) {
    // 检查 token 是否过期
    const now = new Date().getTime()
    const expires = parseInt(tokenData.expires) || 0
    const isExpired = expires > 0 && expires - now <= 0

    if (!isExpired) {
      // token 存在且未过期，认为已登录
      return
    }

    // token 已过期，尝试刷新
    if (tokenData.refreshToken) {
      try {
        console.warn('Token expired, attempting to refresh...')
        await useUserStoreHook().handRefreshToken()
        console.warn('Token refreshed successfully')
        return
      } catch (error) {
        console.error('Token refresh failed:', error)
        // 刷新失败，清除过期 token（由路由守卫/登录页处理跳转）
        removeToken()
        return
      }
    }

    // token 过期但没有 refreshToken，清除（由路由守卫/登录页处理跳转）
    console.warn('Token expired and no refreshToken available')
    removeToken()
    return
  }

  // 没有 token，交由路由守卫/登录页处理跳转
}
