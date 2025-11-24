/**
 * SSO配置文件
 * 用于配置单点登录相关参数
 */

import { getSsoLoginMode } from '@/api/sso'
import { storageLocal } from '@pureadmin/utils'

export interface SSOConfig {
  /** 是否启用SSO */
  enabled: boolean
  /** SSO服务器地址 */
  serverUrl: string
  /** 应用ID */
  subsystem: string
  /** 登录页面路径 */
  loginPath: string
  /** 回调地址 */
  redirectUri: string
}

/** 仅会话期内的运行时开关缓存（刷新页面会丢失） */
let RUNTIME_SSO_ENABLED: boolean | null = null

/** SSO开关缓存key */
const SSO_ENABLED_CACHE_KEY = 'sso-enabled-cache'
const SSO_SERVER_URL = 'https://sso-manage.dimivolve.com/sso/auth/wecom/qrcode'

/**
 * 从URL参数获取SSO开关
 * 支持 ?disable_sso=true 临时禁用SSO（用于紧急降级）
 */
function getSSOEnabledFromURL(): boolean | null {
  const urlParams = new URLSearchParams(window.location.search)
  const hashParams = new URLSearchParams(
    window.location.hash.includes('?') ? window.location.hash.split('?')[1] : ''
  )

  // 检查URL参数
  const disableSso =
    urlParams.get('disable_sso') || hashParams.get('disable_sso')

  if (disableSso === 'true') {
    return false
  }

  if (disableSso === 'false') {
    return true
  }

  // 检查enable_sso参数（兼容）
  const enableSso = urlParams.get('enable_sso') || hashParams.get('enable_sso')

  if (enableSso === 'true') {
    return true
  }

  if (enableSso === 'false') {
    return false
  }

  return null
}

/**
 * 从LocalStorage获取SSO开关（用户级别控制）
 */
function getSSOEnabledFromCache(): boolean | null {
  try {
    const cached = storageLocal().getItem<string>(SSO_ENABLED_CACHE_KEY)

    if (cached === 'true') {
      return true
    }

    if (cached === 'false') {
      return false
    }
  } catch (error) {
    console.warn('Failed to get SSO enabled from cache:', error)
  }

  return null
}

/**
 * 设置SSO开关到LocalStorage（用户级别控制）
 */
export function setSSOEnabled(enabled: boolean): void {
  try {
    storageLocal().setItem(SSO_ENABLED_CACHE_KEY, enabled ? 'true' : 'false')
  } catch (error) {
    console.error('Failed to set SSO enabled to cache:', error)
  }
}

/**
 * 清除SSO开关缓存
 */
export function clearSSOEnabledCache(): void {
  try {
    storageLocal().removeItem(SSO_ENABLED_CACHE_KEY)
  } catch (error) {
    console.error('Failed to clear SSO enabled cache:', error)
  }
}

/**
 * 从后端接口获取当前登录模式（wecom/password），只返回是否启用SSO
 * 成功返回 true/false，失败返回 null
 */
async function getSSOEnabledFromBackend(): Promise<boolean | null> {
  try {
    // 从后端接口获取登录模式（wecom/password），仅用于判定是否启用SSO
    const res = await getSsoLoginMode()

    if (res.resultCode === 1) {
      const mode = res?.result?.mode
      const enabled = mode === 'wecom'

      // 写入会话内缓存，后续读取无需再次打接口
      RUNTIME_SSO_ENABLED = enabled

      return enabled
    }
    return null
  } catch (error) {
    console.warn('Failed to get SSO config from backend:', error)
    return null
  }
}

/**
 * 获取SSO配置
 * 优先级：URL参数 > LocalStorage > 后端配置 > .env配置
 */
export async function getSSOConfig(): Promise<SSOConfig> {
  // 基础配置（从.env获取）
  const baseConfig: SSOConfig = {
    enabled: import.meta.env.VITE_SSO_ENABLED === 'true',
    serverUrl: import.meta.env.VITE_SSO_SERVER_URL || SSO_SERVER_URL,
    subsystem: import.meta.env.VITE_SSO_APP_ID || 'new-admin',
    loginPath: '/login',
    redirectUri: `${window.location.href}`
  }

  // 优先级1：后端全局决策（运行时动态配置）
  try {
    // 若本次会话内已有后端判定，直接复用
    const backendEnabled =
      RUNTIME_SSO_ENABLED !== null
        ? RUNTIME_SSO_ENABLED
        : await getSSOEnabledFromBackend()

    if (backendEnabled !== null) {
      const merged = { ...baseConfig, enabled: backendEnabled }

      // 后端如果强制 password（enabled=false），则忽略 URL/Local 覆盖
      if (!merged.enabled) {
        return merged
      }

      // 后端启用 wecom 时，允许 URL/Local 针对个体用户做覆盖
      const urlEnabled = getSSOEnabledFromURL()

      if (urlEnabled !== null) {
        return { ...merged, enabled: urlEnabled }
      }

      const cacheEnabled = getSSOEnabledFromCache()

      if (cacheEnabled !== null) {
        return { ...merged, enabled: cacheEnabled }
      }

      return merged
    }
  } catch (error) {
    console.warn(
      'Failed to get SSO config from backend, using fallback:',
      error
    )
  }

  // 后端不可用：允许 URL/Local 覆盖 .env 的默认
  const urlEnabled = getSSOEnabledFromURL()

  if (urlEnabled !== null) {
    return { ...baseConfig, enabled: urlEnabled }
  }

  const cacheEnabled = getSSOEnabledFromCache()

  if (cacheEnabled !== null) {
    return { ...baseConfig, enabled: cacheEnabled }
  }

  return baseConfig
}

/**
 * 同步获取SSO配置（不等待后端）
 * 用于需要立即获取配置的场景（如路由守卫）
 */
export function getSSOConfigSync(): SSOConfig {
  // 基础配置（从.env获取）
  const baseConfig: SSOConfig = {
    enabled: import.meta.env.VITE_SSO_ENABLED === 'true',
    serverUrl: import.meta.env.VITE_SSO_SERVER_URL || SSO_SERVER_URL,
    subsystem: import.meta.env.VITE_SSO_APP_ID || 'new-admin',
    loginPath: '/login',
    redirectUri: `${window.location.href}`
  }

  // 同步方法不请求后端：允许 URL/Local 覆盖 .env 的默认
  const urlEnabled = getSSOEnabledFromURL()

  if (urlEnabled !== null) {
    return { ...baseConfig, enabled: urlEnabled }
  }

  const cacheEnabled = getSSOEnabledFromCache()

  if (cacheEnabled !== null) {
    return { ...baseConfig, enabled: cacheEnabled }
  }

  return baseConfig
}

/**
 * 环境变量配置说明
 * 
 * 在 .env 文件中添加以下配置：

 * # SSO Configuration
 * VITE_SSO_ENABLED=true                    # 是否启用SSO
 * VITE_SSO_SERVER_URL=https://sso-manage.dimivolve.com/sso/auth/wecom/qrcode  # SSO服务器地址
 * VITE_SSO_APP_ID=new-admin           # 应用ID
 * 
 * 使用示例：
 * 1. 开发环境：VITE_SSO_ENABLED=false（使用本地登录）
 * 2. 生产环境：VITE_SSO_ENABLED=true（使用SSO登录）
 */
