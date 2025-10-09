import {
  type DataInfo,
  getToken,
  removeToken,
  setToken,
  setUserInfo,
  userKey
} from '@/utils/auth'
import { type LoginParams, getUserInfo, postLogin } from '@/api/user'
import {
  type UserInfo,
  type UserType,
  resetRouter,
  router,
  routerArrays,
  storageLocal,
  store
} from '../utils'
import { defineStore } from 'pinia'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'
import { useMultiTagsStoreHook } from './multiTags'

export const useUserStore = defineStore('pure-user', {
  state: (): UserType => {
    const userInfo: UserInfo =
      storageLocal().getItem<DataInfo<number>>(userKey)?.userInfo

    return {
      // 当前用户信息
      user: userInfo || null,
      // 是否勾选了登录页的免登录
      isRemembered: false,
      // 登录页的免登录存储几天，默认7天
      loginDay: 7,
      // 用户信息轮询定时器
      userInfoPollingTimer: null
    }
  },
  actions: {
    /** 存储用户信息 */
    SET_USER(user: UserInfo) {
      this.user = user
    },
    /** 存储是否勾选了登录页的免登录 */
    SET_IS_REMEMBERED(bool: boolean) {
      this.isRemembered = bool
    },
    /** 设置登录页的免登录存储几天 */
    SET_LOGIN_DAY(value: number) {
      this.loginDay = Number(value)
    },
    /** 登入 */
    async loginByUsername(data: LoginParams) {
      return postLogin(data).then(res => {
        const { token, userInfo } = res.result

        // expiresIn,
        setToken({
          token,
          userInfo
        })

        // 登录成功后启动用户信息轮询
        this.startUserInfoPolling()
      })
    },
    /** 前端登出（不调用接口） */
    logOut() {
      this.user = null
      removeToken()
      // 停止用户信息轮询
      this.stopUserInfoPolling()
      useMultiTagsStoreHook().handleTags('equal', [...routerArrays])
      resetRouter()
      router.push('/login')
    },
    /** （已登录状态）获取最新用户信息 */
    async getNewUserInfo() {
      return getUserInfo()
        .then(res => {
          this.SET_USER(res.result)
          setUserInfo(res.result)
        })
        .catch(() => {
          message(t('tips.loadUserInfoFailed'))
          this.logOut()
          return Promise.reject()
        })
    },
    /** 刷新`token` */
    async handRefreshToken() {
      return Promise.resolve(getToken().token)
    },
    /** 启动用户信息轮询 */
    startUserInfoPolling() {
      // 清除之前的定时器
      this.stopUserInfoPolling()
      // 设置新的定时器，每 3 小时轮询一次
      this.userInfoPollingTimer = setInterval(
        this.getNewUserInfo,
        3 * 60 * 60 * 1000
      )
    },
    /** 停止用户信息轮询 */
    stopUserInfoPolling() {
      if (this.userInfoPollingTimer) {
        clearInterval(this.userInfoPollingTimer)
        this.userInfoPollingTimer = null
      }
    },
    /** 检查登录状态并启动轮询 */
    checkLoginStatusAndStartPolling() {
      const userInfo =
        storageLocal().getItem<DataInfo<number>>(userKey)?.userInfo

      // 如果用户已登录且有有效的token，启动轮询
      if (userInfo && getToken()?.token) {
        this.startUserInfoPolling()
      }
    }
  }
})

export function useUserStoreHook() {
  return useUserStore(store)
}
