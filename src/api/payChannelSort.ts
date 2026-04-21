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

const mockUrl_0_0_3_0 = 'https://yapi.test.4dim.ai/mock/52' as any
const devUrl_0_0_3_0 = '' as any
const prodUrl_0_0_3_0 = '' as any
const prodPrefix_0_0_3_0 = undefined as any
const dataKey_0_0_3_0 = undefined as any

/**
 * 接口 [排序列表↗](https://yapi.test.4dim.ai/project/52/interface/api/3628) 的 **请求类型**
 *
 * @分类 [新支付渠道后台排序管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_275)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/sort/sortList`
 */
export interface PostPayChannelSortSortListRequest {
  pageSize?: number
  pageNo?: number
  /**
   * 渠道名称
   */
  channelName?: string
  /**
   * 国家列表
   */
  countryList?: string[]
}

/**
 * 接口 [排序列表↗](https://yapi.test.4dim.ai/project/52/interface/api/3628) 的 **返回类型**
 *
 * @分类 [新支付渠道后台排序管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_275)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/sort/sortList`
 */
export interface PostPayChannelSortSortListResponse {
  /**
   * http 状态码
   */
  resultCode?: number
  /**
   * http 子状态码
   */
  subCode?: number
  /**
   * 返回信息
   */
  message?: string
  /**
   * 返回时间戳
   */
  time?: string
  /**
   * traceId
   */
  traceId?: string
  /**
   * 返回数据对象 data
   */
  result?: {
    /**
     * 总记录数
     */
    total?: number
    /**
     * 每页记录数
     */
    size?: number
    /**
     * 总页数
     */
    pages?: number
    /**
     * 当前页数
     */
    current?: number
    /**
     * 列表数据
     */
    records?: {
      /**
       * 国家
       */
      country?: string
      /**
       * 最后操作人
       */
      updateUser?: string
      /**
       * 操作时间
       */
      updateTime?: string
      /**
       * 排序内容
       */
      sortList?: {
        /**
         * 主键ID
         */
        id?: number
        /**
         * 国家
         */
        country?: string
        /**
         * 父渠道ID
         */
        parentPayChannelId?: number
        /**
         * 渠道ID
         */
        payChannelId?: number
        /**
         * 渠道名称
         */
        name?: string
        /**
         * 类型1-父渠道，2-子渠道
         */
        type?: number
        /**
         * 排序字段，数值越小越靠前
         */
        sort?: number
        /**
         * 创建时间
         */
        createTime?: string
        /**
         * 创建用户
         */
        createUser?: string
        /**
         * 更新时间
         */
        updateTime?: string
        /**
         * 更新用户
         */
        updateUser?: string
      }[]
    }[]
  }
}

/**
 * 接口 [排序列表↗](https://yapi.test.4dim.ai/project/52/interface/api/3628) 的 **请求配置的类型**
 *
 * @分类 [新支付渠道后台排序管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_275)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/sort/sortList`
 */
type PostPayChannelSortSortListRequestConfig = Readonly<
  RequestConfig<
    'https://yapi.test.4dim.ai/mock/52',
    '',
    '',
    '/kiti-wallet/api/admin/payChannel/sort/sortList',
    undefined,
    string,
    string,
    false
  >
>

/**
 * 接口 [排序列表↗](https://yapi.test.4dim.ai/project/52/interface/api/3628) 的 **请求配置**
 *
 * @分类 [新支付渠道后台排序管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_275)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/sort/sortList`
 */
const postPayChannelSortSortListRequestConfig: PostPayChannelSortSortListRequestConfig =
  {
    mockUrl: mockUrl_0_0_3_0,
    devUrl: devUrl_0_0_3_0,
    prodUrl: prodUrl_0_0_3_0,
    prodPrefix: prodPrefix_0_0_3_0,
    path: '/kiti-wallet/api/admin/payChannel/sort/sortList',
    method: Method.POST,
    requestBodyType: RequestBodyType.json,
    responseBodyType: ResponseBodyType.json,
    dataKey: dataKey_0_0_3_0,
    paramNames: [],
    queryNames: [],
    requestDataOptional: false
  }

/**
 * 接口 [排序列表↗](https://yapi.test.4dim.ai/project/52/interface/api/3628) 的 **请求函数**
 *
 * @分类 [新支付渠道后台排序管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_275)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/sort/sortList`
 */
export const postPayChannelSortSortList = makeRequest<
  PostPayChannelSortSortListRequest,
  PostPayChannelSortSortListResponse,
  PostPayChannelSortSortListRequestConfig
>(postPayChannelSortSortListRequestConfig)

/**
 * 接口 [排序↗](https://yapi.test.4dim.ai/project/52/interface/api/3656) 的 **请求类型**
 *
 * @分类 [新支付渠道后台排序管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_275)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/sort/doSort`
 */
export interface PostPayChannelSortDoSortRequest {
  /**
   * 国家列表
   */
  countryList: string[]
  /**
   * 排序内容
   */
  sortList: {
    /**
     * 主键ID
     */
    id?: number
    /**
     * 国家
     */
    country?: string
    /**
     * 父渠道ID
     */
    parentPayChannelId?: number
    /**
     * 渠道ID
     */
    payChannelId?: number
    /**
     * 渠道名称
     */
    name?: string
    /**
     * 类型1-父渠道，2-子渠道
     */
    type?: number
    /**
     * 排序字段，数值越小越靠前
     */
    sort?: number
    /**
     * 创建时间
     */
    createTime?: string
    /**
     * 创建用户
     */
    createUser?: string
    /**
     * 更新时间
     */
    updateTime?: string
    /**
     * 更新用户
     */
    updateUser?: string
  }[]
}

/**
 * 接口 [排序↗](https://yapi.test.4dim.ai/project/52/interface/api/3656) 的 **返回类型**
 *
 * @分类 [新支付渠道后台排序管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_275)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/sort/doSort`
 */
export interface PostPayChannelSortDoSortResponse {
  /**
   * http 状态码
   */
  resultCode?: number
  /**
   * http 子状态码
   */
  subCode?: number
  /**
   * 返回信息
   */
  message?: string
  /**
   * 返回时间戳
   */
  time?: string
  /**
   * traceId
   */
  traceId?: string
  /**
   * 返回数据对象 data
   */
  result?: {}
}

/**
 * 接口 [排序↗](https://yapi.test.4dim.ai/project/52/interface/api/3656) 的 **请求配置的类型**
 *
 * @分类 [新支付渠道后台排序管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_275)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/sort/doSort`
 */
type PostPayChannelSortDoSortRequestConfig = Readonly<
  RequestConfig<
    'https://yapi.test.4dim.ai/mock/52',
    '',
    '',
    '/kiti-wallet/api/admin/payChannel/sort/doSort',
    undefined,
    string,
    string,
    false
  >
>

/**
 * 接口 [排序↗](https://yapi.test.4dim.ai/project/52/interface/api/3656) 的 **请求配置**
 *
 * @分类 [新支付渠道后台排序管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_275)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/sort/doSort`
 */
const postPayChannelSortDoSortRequestConfig: PostPayChannelSortDoSortRequestConfig =
  {
    mockUrl: mockUrl_0_0_3_0,
    devUrl: devUrl_0_0_3_0,
    prodUrl: prodUrl_0_0_3_0,
    prodPrefix: prodPrefix_0_0_3_0,
    path: '/kiti-wallet/api/admin/payChannel/sort/doSort',
    method: Method.POST,
    requestBodyType: RequestBodyType.json,
    responseBodyType: ResponseBodyType.json,
    dataKey: dataKey_0_0_3_0,
    paramNames: [],
    queryNames: [],
    requestDataOptional: false
  }

/**
 * 接口 [排序↗](https://yapi.test.4dim.ai/project/52/interface/api/3656) 的 **请求函数**
 *
 * @分类 [新支付渠道后台排序管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_275)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/sort/doSort`
 */
export const postPayChannelSortDoSort = makeRequest<
  PostPayChannelSortDoSortRequest,
  PostPayChannelSortDoSortResponse,
  PostPayChannelSortDoSortRequestConfig
>(postPayChannelSortDoSortRequestConfig)

/**
 * 接口 [查询已排序国家列表↗](https://yapi.test.4dim.ai/project/52/interface/api/4125) 的 **请求类型**
 *
 * @分类 [新支付渠道后台排序管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_275)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/sort/country`
 */
export interface PostPayChannelSortCountryRequest {}

/**
 * 接口 [查询已排序国家列表↗](https://yapi.test.4dim.ai/project/52/interface/api/4125) 的 **返回类型**
 *
 * @分类 [新支付渠道后台排序管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_275)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/sort/country`
 */
export interface PostPayChannelSortCountryResponse {
  /**
   * http 状态码
   */
  resultCode?: number
  /**
   * http 子状态码
   */
  subCode?: number
  /**
   * 返回信息
   */
  message?: string
  /**
   * 返回时间戳
   */
  time?: string
  /**
   * traceId
   */
  traceId?: string
  /**
   * 返回数据对象 data
   */
  result?: string[]
}

/**
 * 接口 [查询已排序国家列表↗](https://yapi.test.4dim.ai/project/52/interface/api/4125) 的 **请求配置的类型**
 *
 * @分类 [新支付渠道后台排序管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_275)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/sort/country`
 */
type PostPayChannelSortCountryRequestConfig = Readonly<
  RequestConfig<
    'https://yapi.test.4dim.ai/mock/52',
    '',
    '',
    '/kiti-wallet/api/admin/payChannel/sort/country',
    undefined,
    string,
    string,
    true
  >
>

/**
 * 接口 [查询已排序国家列表↗](https://yapi.test.4dim.ai/project/52/interface/api/4125) 的 **请求配置**
 *
 * @分类 [新支付渠道后台排序管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_275)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/sort/country`
 */
const postPayChannelSortCountryRequestConfig: PostPayChannelSortCountryRequestConfig =
  {
    mockUrl: mockUrl_0_0_3_0,
    devUrl: devUrl_0_0_3_0,
    prodUrl: prodUrl_0_0_3_0,
    prodPrefix: prodPrefix_0_0_3_0,
    path: '/kiti-wallet/api/admin/payChannel/sort/country',
    method: Method.POST,
    requestBodyType: RequestBodyType.none,
    responseBodyType: ResponseBodyType.json,
    dataKey: dataKey_0_0_3_0,
    paramNames: [],
    queryNames: [],
    requestDataOptional: true
  }

/**
 * 接口 [查询已排序国家列表↗](https://yapi.test.4dim.ai/project/52/interface/api/4125) 的 **请求函数**
 *
 * @分类 [新支付渠道后台排序管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_275)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/sort/country`
 */
export const postPayChannelSortCountry = makeRequest<
  PostPayChannelSortCountryRequest,
  PostPayChannelSortCountryResponse,
  PostPayChannelSortCountryRequestConfig
>(postPayChannelSortCountryRequestConfig)

/* prettier-ignore-end */
