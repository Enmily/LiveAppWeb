import type { AxiosRequestConfig, AxiosResponse } from 'axios'
import type { RequestFunctionParams } from '@kiti/yapi-to-typescript'

// 扩展 AxiosRequestConfig 类型，添加回调属性
interface ExtendedAxiosRequestConfig extends AxiosRequestConfig {
  beforeRequestCallback?: (config: AxiosRequestConfig) => void
  beforeResponseCallback?: (response: AxiosResponse) => void
}

type RequestWithRetry = ExtendedAxiosRequestConfig & { _retry?: boolean }

import { formatToken, getToken } from '@/utils/auth'
import { isSSOEnabled } from '@/utils/sso'
import { useUserStoreHook } from '@/store/modules/user'

import NProgress from '../progress'
import axios from 'axios'

// Mock 项目配置 - 开发环境使用
const MOCK_PROJECTS = {
  KITI_WALLET: '52', // kiti-wallet 项目
  KITI_USER: '60', // kiti-user 项目
  KITI_IM: '44', // kiti-im 项目
  KITI_AI: '36', // kiti-ai 项目
  KITI_ADMIN: '76' // kiti-admin 项目
}

// 根据环境动态设置 baseURL
function getBaseURL(): string {
  const env: any = import.meta.env || {}

  const useMockInDev = env?.VITE_USE_MOCK === 'true'

  // 开发环境可通过 VITE_USE_MOCK 切换是否使用 yapi mock
  if (process.env.NODE_ENV === 'development' && useMockInDev) {
    const mockProject = MOCK_PROJECTS.KITI_WALLET // 默认使用 kiti-wallet

    return `https://yapi.test.4dim.ai/mock/${mockProject}`
  }

  // 其余情况走真实服务端地址（可由环境变量覆盖）
  return '/kiti-newadmin'
}

// 创建 axios 实例
const axiosInstance = axios.create({
  baseURL: getBaseURL(),
  timeout: 50000,
  headers: {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest'
  }
})

// 请求队列和刷新状态管理
let requests: Array<(token: string) => void> = []
let isRefreshing = false

// 重连原始请求
function retryOriginalRequest(config: AxiosRequestConfig) {
  return new Promise(resolve => {
    requests.push((token: string) => {
      if (config.headers) {
        config.headers['Authorization'] = formatToken(token)
      }
      resolve(config)
    })
  })
}

// 请求拦截器
axiosInstance.interceptors.request.use(
  async (config: ExtendedAxiosRequestConfig): Promise<any> => {
    // 开启进度条动画
    NProgress.start()

    // 优先判断post/get等方法是否传入回调，否则执行初始化设置等回调
    if (typeof config.beforeRequestCallback === 'function') {
      config.beforeRequestCallback(config)
      return config
    }

    /** 请求白名单，放置一些不需要`token`的接口（通过设置请求白名单，防止`token`过期后再请求造成的死循环问题） */
    const whiteList = [
      '/refresh-token',
      '/login',
      '/api/auth/token/refresh',
      '/api/auth/logout',
      '/api/auth/login-mode'
    ]

    return whiteList.some(url => config.url?.endsWith(url))
      ? config
      : new Promise(resolve => {
          const data = getToken()

          if (data) {
            const now = new Date().getTime()
            const remaining = parseInt(data.expires) - now
            // 提前刷新：剩余时间 < 1 分钟时刷新，避免请求失败
            const shouldRefresh = remaining <= 60 * 1000

            if (shouldRefresh) {
              if (!isRefreshing) {
                isRefreshing = true
                // token过期刷新
                useUserStoreHook()
                  .handRefreshToken()
                  .then(token => {
                    console.warn('token refreshed:', token)
                    if (config.headers) {
                      config.headers['Authorization'] = formatToken(token)
                    }
                    requests.forEach(cb => cb(token))
                    requests = []
                  })
                  .finally(() => {
                    isRefreshing = false
                  })
              }
              resolve(retryOriginalRequest(config))
            } else {
              if (config.headers) {
                config.headers['Authorization'] = formatToken(data.token)
              }
              resolve(config)
            }
          } else {
            resolve(config)
          }
        })
  },
  error => Promise.reject(error)
)

// 响应拦截器
axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => {
    const $config = response.config as ExtendedAxiosRequestConfig

    // 关闭进度条动画
    NProgress.done()

    // 优先判断post/get等方法是否传入回调，否则执行初始化设置等回调
    if (typeof $config.beforeResponseCallback === 'function') {
      $config.beforeResponseCallback(response)
      return response.data
    }
    return response.data
  },
  async error => {
    const $error = error

    $error.isCancelRequest = axios.isCancel($error)
    // 关闭进度条动画
    NProgress.done()

    const originalRequest = ($error.config as RequestWithRetry) ?? undefined

    const ssoEnabled = await isSSOEnabled()

    if (
      ssoEnabled &&
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true

      return useUserStoreHook()
        .handRefreshToken()
        .then(token => {
          if (originalRequest.headers) {
            originalRequest.headers['Authorization'] = formatToken(token)
          }
          return axiosInstance.request(originalRequest)
        })
        .catch(refreshError => {
          console.error('Refresh token failed on 401 response:', refreshError)
          useUserStoreHook().logOut()
          return Promise.reject($error)
        })
    }

    // 处理401未授权错误 - 登录已过期
    if (error.response?.status === 401) {
      useUserStoreHook().logOut()
      return Promise.reject($error)
    }

    return Promise.reject($error)
  }
)

/**
 * 统一请求函数
 * 符合 yapi-to-typescript 规范，复用项目现有的 http 实例
 *
 * @param config 请求配置
 * @returns Promise<T> 返回提取后的数据
 */
export default function request<T>(config: RequestFunctionParams): Promise<T> {
  // 如果 URL 以 /kiti-newadmin 开头，需要去掉，因为 baseURL 已经包含了 /kiti-newadmin
  if (config.url.startsWith('/kiti-newadmin')) {
    config.url = config.url.replace('/kiti-newadmin', '')
  }

  // 非 Mock 环境下，为接口路径添加 prodPrefix 前缀（如果存在且未重复添加）
  const PROD_PREFIX = config.prodPrefix ?? ''

  if (!axiosInstance.defaults.baseURL.includes('//yapi.test.4dim.ai/mock/')) {
    if (
      config.url.startsWith('/') &&
      !config.url.startsWith(`${PROD_PREFIX}/`)
    ) {
      config.url = `${PROD_PREFIX}${config.url}`
    }
  }
  return axiosInstance.request(config)
}

// 同时导出命名导出和 axios 实例，方便其他地方使用
export { request, axiosInstance }
