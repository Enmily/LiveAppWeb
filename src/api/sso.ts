/* prettier-ignore-start */
/* tslint:disable */
/* eslint-disable */

/* 该文件由 @kiti/yapi-to-typescript 自动生成，请勿直接修改！！！ */

// @ts-ignore
// prettier-ignore
import { Method, RequestBodyType, ResponseBodyType, RequestConfig, RequestFunctionRestArgs, FileData, prepare } from '@kiti/yapi-to-typescript'
// @ts-ignore
import request from '../utils/http/request'

// makeRequest
function makeRequestRequired<
  TReqeustData,
  TResponseData,
  TRequestConfig extends RequestConfig
>(requestConfig: TRequestConfig) {
  const req = function (
    requestData: TReqeustData,
    ...args: RequestFunctionRestArgs<typeof request>
  ) {
    return request<TResponseData>(prepare(requestConfig, requestData), ...args)
  }
  req.requestConfig = requestConfig
  return req
}
function makeRequestOptional<
  TReqeustData,
  TResponseData,
  TRequestConfig extends RequestConfig
>(requestConfig: TRequestConfig) {
  const req = function (
    requestData?: TReqeustData,
    ...args: RequestFunctionRestArgs<typeof request>
  ) {
    return request<TResponseData>(prepare(requestConfig, requestData), ...args)
  }
  req.requestConfig = requestConfig
  return req
}
function makeRequest<
  TReqeustData,
  TResponseData,
  TRequestConfig extends RequestConfig
>(requestConfig: TRequestConfig) {
  const optional = makeRequestOptional<
    TReqeustData,
    TResponseData,
    TRequestConfig
  >(requestConfig)
  const required = makeRequestRequired<
    TReqeustData,
    TResponseData,
    TRequestConfig
  >(requestConfig)
  return (
    requestConfig.requestDataOptional ? optional : required
  ) as TRequestConfig['requestDataOptional'] extends true
    ? typeof optional
    : typeof required
}

// Request
export type Request<
  TReqeustData,
  TRequestConfig extends RequestConfig,
  TRequestResult
> = (TRequestConfig['requestDataOptional'] extends true
  ? (
      requestData?: TReqeustData,
      ...args: RequestFunctionRestArgs<typeof request>
    ) => TRequestResult
  : (
      requestData: TReqeustData,
      ...args: RequestFunctionRestArgs<typeof request>
    ) => TRequestResult) & {
  requestConfig: TRequestConfig
}

const mockUrl_0_3_0_0 = 'https://yapi.test.4dim.ai/mock/76' as any
const devUrl_0_3_0_0 = '' as any
const prodUrl_0_3_0_0 = '' as any
const prodPrefix_0_3_0_0 = undefined as any
const dataKey_0_3_0_0 = undefined as any

/**
 * 接口 [统一登录接口↗](https://yapi.test.4dim.ai/project/76/interface/api/4496) 的 **请求类型**
 *
 * @分类 [认证控制器↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_392)
 * @请求头 `POST /kiti-newadmin/api/auth/login`
 */
export interface PostSsoLoginRequest {
  username?: string
  password?: string
  code?: string
  captcha?: string
  captchaId?: string
}

/**
 * 接口 [统一登录接口↗](https://yapi.test.4dim.ai/project/76/interface/api/4496) 的 **返回类型**
 *
 * @分类 [认证控制器↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_392)
 * @请求头 `POST /kiti-newadmin/api/auth/login`
 */
export interface PostSsoLoginResponse {
  resultCode?: number
  subCode?: number
  message?: string
  time?: string
  traceId?: string
  result?: {
    token?: string
    expiresIn?: number
    loginMode?: string
    userInfo?: {
      userId?: string
      weComUsername?: string
      username?: string
      nickname?: string
      email?: string
      phone?: string
      sex?: number
      avatar?: string
      status?: number
      loginIp?: string
      loginDate?: string
      roles?: string[]
      permissions?: string[]
      regions?: string[]
    }
  }
}

/**
 * 接口 [统一登录接口↗](https://yapi.test.4dim.ai/project/76/interface/api/4496) 的 **请求配置的类型**
 *
 * @分类 [认证控制器↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_392)
 * @请求头 `POST /kiti-newadmin/api/auth/login`
 */
type PostSsoLoginRequestConfig = Readonly<
  RequestConfig<
    'https://yapi.test.4dim.ai/mock/76',
    '',
    '',
    '/kiti-newadmin/api/auth/login',
    undefined,
    string,
    string,
    false
  >
>

/**
 * 接口 [统一登录接口↗](https://yapi.test.4dim.ai/project/76/interface/api/4496) 的 **请求配置**
 *
 * @分类 [认证控制器↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_392)
 * @请求头 `POST /kiti-newadmin/api/auth/login`
 */
const postSsoLoginRequestConfig: PostSsoLoginRequestConfig = {
  mockUrl: mockUrl_0_3_0_0,
  devUrl: devUrl_0_3_0_0,
  prodUrl: prodUrl_0_3_0_0,
  prodPrefix: prodPrefix_0_3_0_0,
  path: '/kiti-newadmin/api/auth/login',
  method: Method.POST,
  requestBodyType: RequestBodyType.json,
  responseBodyType: ResponseBodyType.json,
  dataKey: dataKey_0_3_0_0,
  paramNames: [],
  queryNames: [],
  requestDataOptional: false
}

/**
 * 接口 [统一登录接口↗](https://yapi.test.4dim.ai/project/76/interface/api/4496) 的 **请求函数**
 *
 * @分类 [认证控制器↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_392)
 * @请求头 `POST /kiti-newadmin/api/auth/login`
 */
export const postSsoLogin = makeRequest<
  PostSsoLoginRequest,
  PostSsoLoginResponse,
  PostSsoLoginRequestConfig
>(postSsoLoginRequestConfig)

/**
 * 接口 [用户注册接口↗](https://yapi.test.4dim.ai/project/76/interface/api/4503) 的 **请求类型**
 *
 * @分类 [认证控制器↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_392)
 * @请求头 `POST /kiti-newadmin/api/auth/register`
 */
export interface PostSsoRegisterRequest {
  username?: string
  password?: string
  nickname?: string
  email?: string
}

/**
 * 接口 [用户注册接口↗](https://yapi.test.4dim.ai/project/76/interface/api/4503) 的 **返回类型**
 *
 * @分类 [认证控制器↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_392)
 * @请求头 `POST /kiti-newadmin/api/auth/register`
 */
export interface PostSsoRegisterResponse {
  resultCode?: number
  subCode?: number
  message?: string
  time?: string
  traceId?: string
  result?: string
}

/**
 * 接口 [用户注册接口↗](https://yapi.test.4dim.ai/project/76/interface/api/4503) 的 **请求配置的类型**
 *
 * @分类 [认证控制器↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_392)
 * @请求头 `POST /kiti-newadmin/api/auth/register`
 */
type PostSsoRegisterRequestConfig = Readonly<
  RequestConfig<
    'https://yapi.test.4dim.ai/mock/76',
    '',
    '',
    '/kiti-newadmin/api/auth/register',
    undefined,
    string,
    string,
    false
  >
>

/**
 * 接口 [用户注册接口↗](https://yapi.test.4dim.ai/project/76/interface/api/4503) 的 **请求配置**
 *
 * @分类 [认证控制器↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_392)
 * @请求头 `POST /kiti-newadmin/api/auth/register`
 */
const postSsoRegisterRequestConfig: PostSsoRegisterRequestConfig = {
  mockUrl: mockUrl_0_3_0_0,
  devUrl: devUrl_0_3_0_0,
  prodUrl: prodUrl_0_3_0_0,
  prodPrefix: prodPrefix_0_3_0_0,
  path: '/kiti-newadmin/api/auth/register',
  method: Method.POST,
  requestBodyType: RequestBodyType.json,
  responseBodyType: ResponseBodyType.json,
  dataKey: dataKey_0_3_0_0,
  paramNames: [],
  queryNames: [],
  requestDataOptional: false
}

/**
 * 接口 [用户注册接口↗](https://yapi.test.4dim.ai/project/76/interface/api/4503) 的 **请求函数**
 *
 * @分类 [认证控制器↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_392)
 * @请求头 `POST /kiti-newadmin/api/auth/register`
 */
export const postSsoRegister = makeRequest<
  PostSsoRegisterRequest,
  PostSsoRegisterResponse,
  PostSsoRegisterRequestConfig
>(postSsoRegisterRequestConfig)

/**
 * 接口 [登出接口↗](https://yapi.test.4dim.ai/project/76/interface/api/4510) 的 **请求类型**
 *
 * @分类 [认证控制器↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_392)
 * @请求头 `POST /kiti-newadmin/api/auth/logout`
 */
export interface PostSsoLogoutRequest {}

/**
 * 接口 [登出接口↗](https://yapi.test.4dim.ai/project/76/interface/api/4510) 的 **返回类型**
 *
 * @分类 [认证控制器↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_392)
 * @请求头 `POST /kiti-newadmin/api/auth/logout`
 */
export interface PostSsoLogoutResponse {
  resultCode?: number
  subCode?: number
  message?: string
  time?: string
  traceId?: string
  result?: string
}

/**
 * 接口 [登出接口↗](https://yapi.test.4dim.ai/project/76/interface/api/4510) 的 **请求配置的类型**
 *
 * @分类 [认证控制器↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_392)
 * @请求头 `POST /kiti-newadmin/api/auth/logout`
 */
type PostSsoLogoutRequestConfig = Readonly<
  RequestConfig<
    'https://yapi.test.4dim.ai/mock/76',
    '',
    '',
    '/kiti-newadmin/api/auth/logout',
    undefined,
    string,
    string,
    true
  >
>

/**
 * 接口 [登出接口↗](https://yapi.test.4dim.ai/project/76/interface/api/4510) 的 **请求配置**
 *
 * @分类 [认证控制器↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_392)
 * @请求头 `POST /kiti-newadmin/api/auth/logout`
 */
const postSsoLogoutRequestConfig: PostSsoLogoutRequestConfig = {
  mockUrl: mockUrl_0_3_0_0,
  devUrl: devUrl_0_3_0_0,
  prodUrl: prodUrl_0_3_0_0,
  prodPrefix: prodPrefix_0_3_0_0,
  path: '/kiti-newadmin/api/auth/logout',
  method: Method.POST,
  requestBodyType: RequestBodyType.none,
  responseBodyType: ResponseBodyType.json,
  dataKey: dataKey_0_3_0_0,
  paramNames: [],
  queryNames: [],
  requestDataOptional: true
}

/**
 * 接口 [登出接口↗](https://yapi.test.4dim.ai/project/76/interface/api/4510) 的 **请求函数**
 *
 * @分类 [认证控制器↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_392)
 * @请求头 `POST /kiti-newadmin/api/auth/logout`
 */
export const postSsoLogout = makeRequest<
  PostSsoLogoutRequest,
  PostSsoLogoutResponse,
  PostSsoLogoutRequestConfig
>(postSsoLogoutRequestConfig)

/**
 * 接口 [获取当前登录模式↗](https://yapi.test.4dim.ai/project/76/interface/api/4517) 的 **请求类型**
 *
 * @分类 [认证控制器↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_392)
 * @请求头 `GET /kiti-newadmin/api/auth/login-mode`
 */
export interface GetSsoLoginModeRequest {}

/**
 * 接口 [获取当前登录模式↗](https://yapi.test.4dim.ai/project/76/interface/api/4517) 的 **返回类型**
 *
 * @分类 [认证控制器↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_392)
 * @请求头 `GET /kiti-newadmin/api/auth/login-mode`
 */
export interface GetSsoLoginModeResponse {
  resultCode?: number
  subCode?: number
  message?: string
  time?: string
  traceId?: string
  result?: {
    mode?: string
    description?: string
  }
}

/**
 * 接口 [获取当前登录模式↗](https://yapi.test.4dim.ai/project/76/interface/api/4517) 的 **请求配置的类型**
 *
 * @分类 [认证控制器↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_392)
 * @请求头 `GET /kiti-newadmin/api/auth/login-mode`
 */
type GetSsoLoginModeRequestConfig = Readonly<
  RequestConfig<
    'https://yapi.test.4dim.ai/mock/76',
    '',
    '',
    '/kiti-newadmin/api/auth/login-mode',
    undefined,
    string,
    string,
    true
  >
>

/**
 * 接口 [获取当前登录模式↗](https://yapi.test.4dim.ai/project/76/interface/api/4517) 的 **请求配置**
 *
 * @分类 [认证控制器↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_392)
 * @请求头 `GET /kiti-newadmin/api/auth/login-mode`
 */
const getSsoLoginModeRequestConfig: GetSsoLoginModeRequestConfig = {
  mockUrl: mockUrl_0_3_0_0,
  devUrl: devUrl_0_3_0_0,
  prodUrl: prodUrl_0_3_0_0,
  prodPrefix: prodPrefix_0_3_0_0,
  path: '/kiti-newadmin/api/auth/login-mode',
  method: Method.GET,
  requestBodyType: RequestBodyType.query,
  responseBodyType: ResponseBodyType.json,
  dataKey: dataKey_0_3_0_0,
  paramNames: [],
  queryNames: [],
  requestDataOptional: true
}

/**
 * 接口 [获取当前登录模式↗](https://yapi.test.4dim.ai/project/76/interface/api/4517) 的 **请求函数**
 *
 * @分类 [认证控制器↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_392)
 * @请求头 `GET /kiti-newadmin/api/auth/login-mode`
 */
export const getSsoLoginMode = makeRequest<
  GetSsoLoginModeRequest,
  GetSsoLoginModeResponse,
  GetSsoLoginModeRequestConfig
>(getSsoLoginModeRequestConfig)

/**
 * 接口 [设置登录模式（管理员接口）↗](https://yapi.test.4dim.ai/project/76/interface/api/4524) 的 **请求类型**
 *
 * @分类 [认证控制器↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_392)
 * @请求头 `POST /kiti-newadmin/api/auth/admin/set-login-mode`
 */
export interface PostSsoSetLoginModeRequest {
  mode: string
}

/**
 * 接口 [设置登录模式（管理员接口）↗](https://yapi.test.4dim.ai/project/76/interface/api/4524) 的 **返回类型**
 *
 * @分类 [认证控制器↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_392)
 * @请求头 `POST /kiti-newadmin/api/auth/admin/set-login-mode`
 */
export interface PostSsoSetLoginModeResponse {
  resultCode?: number
  subCode?: number
  message?: string
  time?: string
  traceId?: string
  result?: string
}

/**
 * 接口 [设置登录模式（管理员接口）↗](https://yapi.test.4dim.ai/project/76/interface/api/4524) 的 **请求配置的类型**
 *
 * @分类 [认证控制器↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_392)
 * @请求头 `POST /kiti-newadmin/api/auth/admin/set-login-mode`
 */
type PostSsoSetLoginModeRequestConfig = Readonly<
  RequestConfig<
    'https://yapi.test.4dim.ai/mock/76',
    '',
    '',
    '/kiti-newadmin/api/auth/admin/set-login-mode',
    undefined,
    string,
    'mode',
    false
  >
>

/**
 * 接口 [设置登录模式（管理员接口）↗](https://yapi.test.4dim.ai/project/76/interface/api/4524) 的 **请求配置**
 *
 * @分类 [认证控制器↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_392)
 * @请求头 `POST /kiti-newadmin/api/auth/admin/set-login-mode`
 */
const postSsoSetLoginModeRequestConfig: PostSsoSetLoginModeRequestConfig = {
  mockUrl: mockUrl_0_3_0_0,
  devUrl: devUrl_0_3_0_0,
  prodUrl: prodUrl_0_3_0_0,
  prodPrefix: prodPrefix_0_3_0_0,
  path: '/kiti-newadmin/api/auth/admin/set-login-mode',
  method: Method.POST,
  requestBodyType: RequestBodyType.none,
  responseBodyType: ResponseBodyType.json,
  dataKey: dataKey_0_3_0_0,
  paramNames: [],
  queryNames: ['mode'],
  requestDataOptional: false
}

/**
 * 接口 [设置登录模式（管理员接口）↗](https://yapi.test.4dim.ai/project/76/interface/api/4524) 的 **请求函数**
 *
 * @分类 [认证控制器↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_392)
 * @请求头 `POST /kiti-newadmin/api/auth/admin/set-login-mode`
 */
export const postSsoSetLoginMode = makeRequest<
  PostSsoSetLoginModeRequest,
  PostSsoSetLoginModeResponse,
  PostSsoSetLoginModeRequestConfig
>(postSsoSetLoginModeRequestConfig)

/**
 * 接口 [获取验证码接口↗](https://yapi.test.4dim.ai/project/76/interface/api/4531) 的 **请求类型**
 *
 * @分类 [认证控制器↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_392)
 * @请求头 `GET /kiti-newadmin/api/auth/captcha`
 */
export interface GetSsoCaptchaRequest {}

/**
 * 接口 [获取验证码接口↗](https://yapi.test.4dim.ai/project/76/interface/api/4531) 的 **返回类型**
 *
 * @分类 [认证控制器↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_392)
 * @请求头 `GET /kiti-newadmin/api/auth/captcha`
 */
export interface GetSsoCaptchaResponse {
  resultCode?: number
  subCode?: number
  message?: string
  time?: string
  traceId?: string
  result?: {
    captchaId?: string
    captchaImage?: string
  }
}

/**
 * 接口 [获取验证码接口↗](https://yapi.test.4dim.ai/project/76/interface/api/4531) 的 **请求配置的类型**
 *
 * @分类 [认证控制器↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_392)
 * @请求头 `GET /kiti-newadmin/api/auth/captcha`
 */
type GetSsoCaptchaRequestConfig = Readonly<
  RequestConfig<
    'https://yapi.test.4dim.ai/mock/76',
    '',
    '',
    '/kiti-newadmin/api/auth/captcha',
    undefined,
    string,
    string,
    true
  >
>

/**
 * 接口 [获取验证码接口↗](https://yapi.test.4dim.ai/project/76/interface/api/4531) 的 **请求配置**
 *
 * @分类 [认证控制器↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_392)
 * @请求头 `GET /kiti-newadmin/api/auth/captcha`
 */
const getSsoCaptchaRequestConfig: GetSsoCaptchaRequestConfig = {
  mockUrl: mockUrl_0_3_0_0,
  devUrl: devUrl_0_3_0_0,
  prodUrl: prodUrl_0_3_0_0,
  prodPrefix: prodPrefix_0_3_0_0,
  path: '/kiti-newadmin/api/auth/captcha',
  method: Method.GET,
  requestBodyType: RequestBodyType.query,
  responseBodyType: ResponseBodyType.json,
  dataKey: dataKey_0_3_0_0,
  paramNames: [],
  queryNames: [],
  requestDataOptional: true
}

/**
 * 接口 [获取验证码接口↗](https://yapi.test.4dim.ai/project/76/interface/api/4531) 的 **请求函数**
 *
 * @分类 [认证控制器↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_392)
 * @请求头 `GET /kiti-newadmin/api/auth/captcha`
 */
export const getSsoCaptcha = makeRequest<
  GetSsoCaptchaRequest,
  GetSsoCaptchaResponse,
  GetSsoCaptchaRequestConfig
>(getSsoCaptchaRequestConfig)

/**
 * 接口 [刷新企业微信 SSO 令牌↗](https://yapi.test.4dim.ai/project/76/interface/api/4538) 的 **请求类型**
 *
 * @分类 [认证控制器↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_392)
 * @请求头 `POST /kiti-newadmin/api/auth/token/refresh`
 */
export interface PostSsoRefreshRequest {
  refreshToken: string
}

/**
 * 接口 [刷新企业微信 SSO 令牌↗](https://yapi.test.4dim.ai/project/76/interface/api/4538) 的 **返回类型**
 *
 * @分类 [认证控制器↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_392)
 * @请求头 `POST /kiti-newadmin/api/auth/token/refresh`
 */
export interface PostSsoRefreshResponse {
  resultCode?: number
  subCode?: number
  message?: string
  time?: string
  traceId?: string
  result?: {
    /**
     * 访问令牌
     */
    accessToken?: string
    /**
     * 刷新令牌
     */
    refreshToken?: string
    /**
     * 用户ID
     */
    userId?: string
    /**
     * 用户姓名
     */
    userName?: string
    /**
     * 子系统编码
     */
    subsystemCode?: string
    /**
     * 子系统名称
     */
    subsystemName?: string
    /**
     * 应用编码
     */
    appCode?: string
    /**
     * 应用名称
     */
    appName?: string
    /**
     * 权限级别
     */
    permissionLevel?: number
    /**
     * 令牌类型
     */
    tokenType?: string
    /**
     * 过期时间
     */
    expireTime?: string
    /**
     * 授权范围
     */
    scopes?: string[]
    /**
     * 创建时间
     */
    createTime?: string
  }
}

/**
 * 接口 [刷新企业微信 SSO 令牌↗](https://yapi.test.4dim.ai/project/76/interface/api/4538) 的 **请求配置的类型**
 *
 * @分类 [认证控制器↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_392)
 * @请求头 `POST /kiti-newadmin/api/auth/token/refresh`
 */
type PostSsoRefreshRequestConfig = Readonly<
  RequestConfig<
    'https://yapi.test.4dim.ai/mock/76',
    '',
    '',
    '/kiti-newadmin/api/auth/token/refresh',
    undefined,
    string,
    string,
    false
  >
>

/**
 * 接口 [刷新企业微信 SSO 令牌↗](https://yapi.test.4dim.ai/project/76/interface/api/4538) 的 **请求配置**
 *
 * @分类 [认证控制器↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_392)
 * @请求头 `POST /kiti-newadmin/api/auth/token/refresh`
 */
const postSsoRefreshRequestConfig: PostSsoRefreshRequestConfig = {
  mockUrl: mockUrl_0_3_0_0,
  devUrl: devUrl_0_3_0_0,
  prodUrl: prodUrl_0_3_0_0,
  prodPrefix: prodPrefix_0_3_0_0,
  path: '/kiti-newadmin/api/auth/token/refresh',
  method: Method.POST,
  requestBodyType: RequestBodyType.json,
  responseBodyType: ResponseBodyType.json,
  dataKey: dataKey_0_3_0_0,
  paramNames: [],
  queryNames: [],
  requestDataOptional: false
}

/**
 * 接口 [刷新企业微信 SSO 令牌↗](https://yapi.test.4dim.ai/project/76/interface/api/4538) 的 **请求函数**
 *
 * @分类 [认证控制器↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_392)
 * @请求头 `POST /kiti-newadmin/api/auth/token/refresh`
 */
export const postSsoRefresh = makeRequest<
  PostSsoRefreshRequest,
  PostSsoRefreshResponse,
  PostSsoRefreshRequestConfig
>(postSsoRefreshRequestConfig)

/* prettier-ignore-end */
