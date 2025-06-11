import type { CreateImageResult } from '@/types/user'
import { http } from '@/utils/http'

// export type UserResult = {
//   success: boolean
//   data: {
//     /** 头像 */
//     avatar: string
//     /** 用户名 */
//     username: string
//     /** 昵称 */
//     nickname: string
//     /** 当前登录用户的角色 */
//     roles: Array<string>
//     /** 按钮级别权限 */
//     permissions: Array<string>
//     /** `token` */
//     accessToken: string
//     /** 用于调用刷新`accessToken`的接口时所需的`token` */
//     refreshToken: string
//     /** `accessToken`的过期时间（格式'xxxx/xx/xx xx:xx:xx'） */
//     expires: Date
//   }
// }

export type UserResult = {
  success: boolean
  message: string
  code: number
  result: {
    multi_depart: number
    userInfo: {
      id: string
      /** 用户名 */
      username: string
      /** 实名 */
      realname: string
      /** 头像 */
      avatar: string
      /** 组织机构 */
      orgCode: string
      status: number
      delFlag: string
      createBy: string
      /** 创建时间 '2025-04-27T07:54:30.000+00:00' */
      createTime: string
      updateBy: string
      updateTime: string
      activitiSync: string
      areaCode: string
    }
    departs: []
    token: string
  }
  timestamp: number
}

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

/** 登录 */
export const getLogin = (data?: object) =>
  // http.request<UserResult>('post', '/login', { data })
  http.request<UserResult>('post', '/zhongben-admin/sys/login', {
    data
  })

/** 刷新`token` */
export const refreshTokenApi = (data?: object) =>
  http.request<RefreshTokenResult>('post', '/refresh-token', { data })

/** 创建验证码图片 */
export const createImage = () =>
  http.request<ApiBaseResponse<CreateImageResult>>(
    'get',
    '/zhongben-admin/sys/createImage'
  )

export const verifyImage = ({ code, width }) =>
  http.request<ApiBaseResponse>('post', '/zhongben-admin/sys/verifyImage', {
    params: {
      code,
      width
    }
  })
