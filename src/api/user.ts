import type { AccountBindTypeEnum } from '@/constants/common'
import type { NewUserListTableRow } from '@/views/user/list/types'
import type { UserInfo } from '@/store/types'
import { checkResponse } from './utils'
import { http } from '@/utils/http'

export type RefreshTokenResult = {
  success: boolean
  data: {
    /** `token` */
    token: string
    /** 用于调用刷新`accessToken`的接口时所需的`token` */
    refreshToken: string
    /** `accessToken`的过期时间（格式'xxxx/xx/xx xx:xx:xx'） */
    expires: Date
  }
}

type LoginResult = {
  token: string
  expiresIn: number
  userInfo: UserInfo
}

export type LoginParams = {
  username: string
  password: string
  captcha: string
  captchaId: string
}

/** 登录 */
export const postLogin = (data: LoginParams) =>
  http
    .request<BaseResponse<LoginResult>>('post', '/api/auth/login', { data })
    .then(checkResponse)

/** 更新当前用户信息 */
export const getUserInfo = () =>
  http
    .request<BaseResponse<UserInfo>>('get', '/api/auth/user/info')
    .then(checkResponse)

/** 刷新用户信息`token` */
export const refreshTokenApi = (data?: object) =>
  http.request<RefreshTokenResult>('post', '/refresh-token', { data })

export type CaptchaResult = {
  captchaId: string
  captchaImage: string
}

/** 获取验证码 */
export const fetchCaptcha = () =>
  http.request<BaseResponse<CaptchaResult>>('get', '/api/auth/captcha')

/** 更改当前用户密码 */
export const updatePassword = (data: { password: string }) =>
  http.request<BaseResponse<void>>('post', '/api/auth/user/password/reset', {
    data
  })

/** 更新用户手机号绑定 */
export const updateUserPhone = (data: {
  targetIdNum: string
  curIdNum: string
}) =>
  http.request<BaseResponse<void>>(
    'post',
    '/api/auth/kiti-user/bind/updateUserPhone',
    { data }
  )

/** 更新用户第三方账号绑定 */
export const updateUserSingleBindType = (data: {
  type: AccountBindTypeEnum
  targetIdNum: string
  curIdNum: string
}) =>
  http.request<BaseResponse<void>>(
    'post',
    '/api/auth/kiti-user/bind/updateUserSingleBindType',
    { data }
  )

/** 移除用户手机号绑定 */
export const removeUserPhone = (params: { userId: string }) =>
  http.request<BaseResponse<void>>(
    'post',
    '/api/auth/kiti-user/bind/removeUserPhone',
    { params }
  )

/** 移除用户绑定 */
export const removeUserSingleBindType = (data: {
  type: AccountBindTypeEnum
  idNum: string
}) =>
  http.request<BaseResponse<void>>(
    'post',
    '/api/auth/kiti-user/bind/removeUserBindType',
    { data }
  )

/** 获取用户详情 */
export const queryUserByIdNum = (params: { idNum: string }) =>
  http.request<BaseResponse<NewUserListTableRow>>(
    'get',
    '/api/auth/kiti-user/queryByIdNum',
    { params }
  )

export interface UserSingleBindTypeInfoResp {
  curEmail?: string
  curOpenId?: string
  targetEmail?: string
  targetOpenId?: string
}

/** 查询当前/目标用户在指定 openType 下的第三方绑定信息 */
export const getUserSingleBindTypeInfo = (data: {
  type: AccountBindTypeEnum
  targetIdNum: string
  curIdNum: string
}) =>
  http.request<BaseResponse<UserSingleBindTypeInfoResp>>(
    'post',
    '/api/auth/kiti-user/bind/getUserSingleBindTypeInfo',
    { data }
  )

export interface UserPhoneBindInfoResp {
  curMobile?: string
  targetMobile?: string
}

/** 查询当前/目标用户的手机号绑定信息 */
export const getUserPhoneBindInfo = (data: {
  targetIdNum: string
  curIdNum: string
}) =>
  http.request<BaseResponse<UserPhoneBindInfoResp>>(
    'post',
    '/api/auth/kiti-user/bind/getUserPhoneBindInfo',
    { data }
  )
