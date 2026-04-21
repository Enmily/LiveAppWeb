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

const mockUrl_0_0_0_0 = 'https://yapi.test.4dim.ai/mock/52' as any
const devUrl_0_0_0_0 = '' as any
const prodUrl_0_0_0_0 = '' as any
const prodPrefix_0_0_0_0 = undefined as any
const dataKey_0_0_0_0 = undefined as any

/**
 * 接口 [分页查询支付渠道列表↗](https://yapi.test.4dim.ai/project/52/interface/api/3509) 的 **请求类型**
 *
 * @分类 [新支付渠道后台管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_263)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/page`
 */
export interface PostPayChannelPageRequest {
  pageNo?: number
  pageSize?: number
  /**
   * 渠道名称
   */
  channelName?: string
  /**
   * 子渠道名称
   */
  subChannelName?: string
  /**
   * 国家
   */
  countryList?: string[]
}

/**
 * 接口 [分页查询支付渠道列表↗](https://yapi.test.4dim.ai/project/52/interface/api/3509) 的 **返回类型**
 *
 * @分类 [新支付渠道后台管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_263)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/page`
 */
/**
 * PayChannelAdminListVo
 */
export interface PostPayChannelPageResponse {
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
       * 主键ID
       */
      id?: number
      /**
       * 父渠道ID
       */
      payChannelId?: number
      /**
       * 1-父渠道 2-子渠道
       */
      type?: number
      /**
       * appId
       */
      appId: string
      /**
       * 渠道名称
       */
      name: string
      /**
       * 子渠道code
       */
      code?: string
      /**
       * 支付渠道类型 3: 苹果，4: Google，99: 币商，5: coda，6: haipay
       */
      payType?: number
      /**
       * 预览图地址
       */
      previewUrl: string
      /**
       * 支持平台 3-all、2-IOS、1-Android
       */
      platform?: number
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
      /**
       * 备注
       */
      remark?: string
      /**
       * 上下架状态: 0-下架, 1-上架
       */
      status: number
      /**
       * 子渠道列表
       */
      subPayChannelList?: {
        /**
         * 主键ID
         */
        id?: number
        /**
         * 父渠道ID
         */
        payChannelId?: number
        /**
         * 1-父渠道 2-子渠道
         */
        type?: number
        /**
         * appId
         */
        appId: string
        /**
         * 渠道名称
         */
        name: string
        /**
         * 子渠道code
         */
        code?: string
        /**
         * 支付渠道类型 3: 苹果，4: Google，99: 币商，5: coda，6: haipay
         */
        payType?: number
        /**
         * 预览图地址
         */
        previewUrl: string
        /**
         * 支持平台 3-all、2-IOS、1-Android
         */
        platform?: number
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
        /**
         * 备注
         */
        remark?: string
        /**
         * 上下架状态: 0-下架, 1-上架
         */
        status: number
        /**
         * 子渠道列表
         */
        subPayChannelList?: {
          /**
           * 主键ID
           */
          id?: number
          /**
           * 父渠道ID
           */
          payChannelId?: number
          /**
           * 1-父渠道 2-子渠道
           */
          type?: number
          /**
           * appId
           */
          appId: string
          /**
           * 渠道名称
           */
          name: string
          /**
           * 子渠道code
           */
          code?: string
          /**
           * 支付渠道类型 3: 苹果，4: Google，99: 币商，5: coda，6: haipay
           */
          payType?: number
          /**
           * 预览图地址
           */
          previewUrl: string
          /**
           * 支持平台 3-all、2-IOS、1-Android
           */
          platform?: number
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
          /**
           * 备注
           */
          remark?: string
          /**
           * 上下架状态: 0-下架, 1-上架
           */
          status: number
          /**
           * 子渠道列表
           */
          subPayChannelList?: {}[]
        }[]
      }[]
      /**
       * 渠道展示国家列表
       */
      countryList?: {
        /**
         * 主键ID
         */
        id?: number
        /**
         * 区域
         */
        area?: string
        /**
         * 国家
         */
        country?: string
        /**
         * 业务ID
         */
        bussinessId?: number
        /**
         * 渠道类型: 1-渠道地区关联, 2-子渠道地区关联, 3-渠道套餐关联
         */
        type?: number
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
      /**
       * 版本限制列表
       */
      versionList?: {
        /**
         * 主键ID
         */
        id?: number
        /**
         * 版本号
         */
        version?: string
        /**
         * 比较关系 =,>,>=,<,<=
         */
        relation?: string
        /**
         * 渠道ID
         */
        payChannelId?: number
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
 * 接口 [分页查询支付渠道列表↗](https://yapi.test.4dim.ai/project/52/interface/api/3509) 的 **请求配置的类型**
 *
 * @分类 [新支付渠道后台管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_263)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/page`
 */
type PostPayChannelPageRequestConfig = Readonly<
  RequestConfig<
    'https://yapi.test.4dim.ai/mock/52',
    '',
    '',
    '/kiti-wallet/api/admin/payChannel/page',
    undefined,
    string,
    string,
    false
  >
>

/**
 * 接口 [分页查询支付渠道列表↗](https://yapi.test.4dim.ai/project/52/interface/api/3509) 的 **请求配置**
 *
 * @分类 [新支付渠道后台管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_263)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/page`
 */
const postPayChannelPageRequestConfig: PostPayChannelPageRequestConfig = {
  mockUrl: mockUrl_0_0_0_0,
  devUrl: devUrl_0_0_0_0,
  prodUrl: prodUrl_0_0_0_0,
  prodPrefix: prodPrefix_0_0_0_0,
  path: '/kiti-wallet/api/admin/payChannel/page',
  method: Method.POST,
  requestBodyType: RequestBodyType.json,
  responseBodyType: ResponseBodyType.json,
  dataKey: dataKey_0_0_0_0,
  paramNames: [],
  queryNames: [],
  requestDataOptional: false
}

/**
 * 接口 [分页查询支付渠道列表↗](https://yapi.test.4dim.ai/project/52/interface/api/3509) 的 **请求函数**
 *
 * @分类 [新支付渠道后台管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_263)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/page`
 */
export const postPayChannelPage = makeRequest<
  PostPayChannelPageRequest,
  PostPayChannelPageResponse,
  PostPayChannelPageRequestConfig
>(postPayChannelPageRequestConfig)

/**
 * 接口 [删除支付渠道↗](https://yapi.test.4dim.ai/project/52/interface/api/3530) 的 **请求类型**
 *
 * @分类 [新支付渠道后台管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_263)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/del`
 */
export interface PostPayChannelDelRequest {
  id: string
}

/**
 * 接口 [删除支付渠道↗](https://yapi.test.4dim.ai/project/52/interface/api/3530) 的 **返回类型**
 *
 * @分类 [新支付渠道后台管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_263)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/del`
 */
export interface PostPayChannelDelResponse {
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
 * 接口 [删除支付渠道↗](https://yapi.test.4dim.ai/project/52/interface/api/3530) 的 **请求配置的类型**
 *
 * @分类 [新支付渠道后台管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_263)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/del`
 */
type PostPayChannelDelRequestConfig = Readonly<
  RequestConfig<
    'https://yapi.test.4dim.ai/mock/52',
    '',
    '',
    '/kiti-wallet/api/admin/payChannel/del',
    undefined,
    string,
    'id',
    false
  >
>

/**
 * 接口 [删除支付渠道↗](https://yapi.test.4dim.ai/project/52/interface/api/3530) 的 **请求配置**
 *
 * @分类 [新支付渠道后台管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_263)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/del`
 */
const postPayChannelDelRequestConfig: PostPayChannelDelRequestConfig = {
  mockUrl: mockUrl_0_0_0_0,
  devUrl: devUrl_0_0_0_0,
  prodUrl: prodUrl_0_0_0_0,
  prodPrefix: prodPrefix_0_0_0_0,
  path: '/kiti-wallet/api/admin/payChannel/del',
  method: Method.POST,
  requestBodyType: RequestBodyType.form,
  responseBodyType: ResponseBodyType.json,
  dataKey: dataKey_0_0_0_0,
  paramNames: [],
  queryNames: ['id'],
  requestDataOptional: false
}

/**
 * 接口 [删除支付渠道↗](https://yapi.test.4dim.ai/project/52/interface/api/3530) 的 **请求函数**
 *
 * @分类 [新支付渠道后台管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_263)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/del`
 */
export const postPayChannelDel = makeRequest<
  PostPayChannelDelRequest,
  PostPayChannelDelResponse,
  PostPayChannelDelRequestConfig
>(postPayChannelDelRequestConfig)

/**
 * 接口 [新增或更新支付渠道↗](https://yapi.test.4dim.ai/project/52/interface/api/3614) 的 **请求类型**
 *
 * @分类 [新支付渠道后台管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_263)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/insertOrUpdate`
 */
export interface PostPayChannelInsertOrUpdateRequest {
  /**
   * 主键ID
   */
  id?: number
  /**
   * 父渠道ID
   */
  payChannelId?: number
  /**
   * 1-父渠道 2-子渠道
   */
  type?: number
  /**
   * appId
   */
  appId: string
  /**
   * 渠道名称
   */
  name: string
  /**
   * 子渠道code
   */
  code?: string
  /**
   * 支付渠道类型 3: 苹果，4: Google，99: 币商，5: coda，6: haipay
   */
  payType?: number
  /**
   * 预览图地址
   */
  previewUrl: string
  /**
   * 支持平台 3-all、2-IOS、1-Android
   */
  platform?: number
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
  /**
   * 备注
   */
  remark?: string
  /**
   * 上下架状态: 0-下架, 1-上架
   */
  status: number
  /**
   * 子渠道列表
   */
  subPayChannelList?: {
    /**
     * 主键ID
     */
    id?: number
    /**
     * 父渠道ID
     */
    payChannelId?: number
    /**
     * 1-父渠道 2-子渠道
     */
    type?: number
    /**
     * appId
     */
    appId: string
    /**
     * 渠道名称
     */
    name: string
    /**
     * 子渠道code
     */
    code?: string
    /**
     * 支付渠道类型 3: 苹果，4: Google，99: 币商，5: coda，6: haipay
     */
    payType?: number
    /**
     * 预览图地址
     */
    previewUrl: string
    /**
     * 支持平台 3-all、2-IOS、1-Android
     */
    platform?: number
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
    /**
     * 备注
     */
    remark?: string
    /**
     * 上下架状态: 0-下架, 1-上架
     */
    status: number
    /**
     * 子渠道列表
     */
    subPayChannelList?: {
      /**
       * 主键ID
       */
      id?: number
      /**
       * 父渠道ID
       */
      payChannelId?: number
      /**
       * 1-父渠道 2-子渠道
       */
      type?: number
      /**
       * appId
       */
      appId: string
      /**
       * 渠道名称
       */
      name: string
      /**
       * 子渠道code
       */
      code?: string
      /**
       * 支付渠道类型 3: 苹果，4: Google，99: 币商，5: coda，6: haipay
       */
      payType?: number
      /**
       * 预览图地址
       */
      previewUrl: string
      /**
       * 支持平台 3-all、2-IOS、1-Android
       */
      platform?: number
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
      /**
       * 备注
       */
      remark?: string
      /**
       * 上下架状态: 0-下架, 1-上架
       */
      status: number
      /**
       * 子渠道列表
       */
      subPayChannelList?: {}[]
    }[]
  }[]
  /**
   * 国家列表
   */
  countryList: {
    /**
     * 主键ID
     */
    id?: number
    /**
     * 区域
     */
    area?: string
    /**
     * 国家
     */
    country?: string
    /**
     * 业务ID
     */
    bussinessId?: number
    /**
     * 渠道类型: 1-渠道地区关联, 2-子渠道地区关联, 3-渠道套餐关联
     */
    type?: number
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
  /**
   * 版本列表
   */
  versionList?: {
    /**
     * 主键ID
     */
    id?: number
    /**
     * 版本号
     */
    version?: string
    /**
     * 比较关系 =,>,>=,<,<=
     */
    relation?: string
    /**
     * 渠道ID
     */
    payChannelId?: number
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
 * 接口 [新增或更新支付渠道↗](https://yapi.test.4dim.ai/project/52/interface/api/3614) 的 **返回类型**
 *
 * @分类 [新支付渠道后台管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_263)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/insertOrUpdate`
 */
export interface PostPayChannelInsertOrUpdateResponse {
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
 * 接口 [新增或更新支付渠道↗](https://yapi.test.4dim.ai/project/52/interface/api/3614) 的 **请求配置的类型**
 *
 * @分类 [新支付渠道后台管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_263)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/insertOrUpdate`
 */
type PostPayChannelInsertOrUpdateRequestConfig = Readonly<
  RequestConfig<
    'https://yapi.test.4dim.ai/mock/52',
    '',
    '',
    '/kiti-wallet/api/admin/payChannel/insertOrUpdate',
    undefined,
    string,
    string,
    false
  >
>

/**
 * 接口 [新增或更新支付渠道↗](https://yapi.test.4dim.ai/project/52/interface/api/3614) 的 **请求配置**
 *
 * @分类 [新支付渠道后台管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_263)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/insertOrUpdate`
 */
const postPayChannelInsertOrUpdateRequestConfig: PostPayChannelInsertOrUpdateRequestConfig =
  {
    mockUrl: mockUrl_0_0_0_0,
    devUrl: devUrl_0_0_0_0,
    prodUrl: prodUrl_0_0_0_0,
    prodPrefix: prodPrefix_0_0_0_0,
    path: '/kiti-wallet/api/admin/payChannel/insertOrUpdate',
    method: Method.POST,
    requestBodyType: RequestBodyType.json,
    responseBodyType: ResponseBodyType.json,
    dataKey: dataKey_0_0_0_0,
    paramNames: [],
    queryNames: [],
    requestDataOptional: false
  }

/**
 * 接口 [新增或更新支付渠道↗](https://yapi.test.4dim.ai/project/52/interface/api/3614) 的 **请求函数**
 *
 * @分类 [新支付渠道后台管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_263)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/insertOrUpdate`
 */
export const postPayChannelInsertOrUpdate = makeRequest<
  PostPayChannelInsertOrUpdateRequest,
  PostPayChannelInsertOrUpdateResponse,
  PostPayChannelInsertOrUpdateRequestConfig
>(postPayChannelInsertOrUpdateRequestConfig)

/**
 * 接口 [查询支付渠道与子渠道列表↗](https://yapi.test.4dim.ai/project/52/interface/api/3642) 的 **请求类型**
 *
 * @分类 [新支付渠道后台管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_263)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/list`
 */
export interface PostPayChannelListRequest {
  /**
   * 国家
   */
  country?: string
}

/**
 * 接口 [查询支付渠道与子渠道列表↗](https://yapi.test.4dim.ai/project/52/interface/api/3642) 的 **返回类型**
 *
 * @分类 [新支付渠道后台管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_263)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/list`
 */
/**
 * PayChannel
 */
export interface PostPayChannelListResponse {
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
     * 主键ID
     */
    id?: number
    /**
     * 父渠道ID
     */
    payChannelId?: number
    /**
     * 1-父渠道 2-子渠道
     */
    type?: number
    /**
     * appId
     */
    appId: string
    /**
     * 渠道名称
     */
    name: string
    /**
     * 子渠道code
     */
    code?: string
    /**
     * 支付渠道类型 3: 苹果，4: Google，99: 币商，5: coda，6: haipay
     */
    payType?: number
    /**
     * 预览图地址
     */
    previewUrl: string
    /**
     * 支持平台 3-all、2-IOS、1-Android
     */
    platform?: number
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
    /**
     * 备注
     */
    remark?: string
    /**
     * 上下架状态: 0-下架, 1-上架
     */
    status: number
    /**
     * 子渠道列表
     */
    subPayChannelList?: {
      /**
       * 主键ID
       */
      id?: number
      /**
       * 父渠道ID
       */
      payChannelId?: number
      /**
       * 1-父渠道 2-子渠道
       */
      type?: number
      /**
       * appId
       */
      appId: string
      /**
       * 渠道名称
       */
      name: string
      /**
       * 子渠道code
       */
      code?: string
      /**
       * 支付渠道类型 3: 苹果，4: Google，99: 币商，5: coda，6: haipay
       */
      payType?: number
      /**
       * 预览图地址
       */
      previewUrl: string
      /**
       * 支持平台 3-all、2-IOS、1-Android
       */
      platform?: number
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
      /**
       * 备注
       */
      remark?: string
      /**
       * 上下架状态: 0-下架, 1-上架
       */
      status: number
      /**
       * 子渠道列表
       */
      subPayChannelList?: {}[]
    }[]
  }[]
}

/**
 * 接口 [查询支付渠道与子渠道列表↗](https://yapi.test.4dim.ai/project/52/interface/api/3642) 的 **请求配置的类型**
 *
 * @分类 [新支付渠道后台管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_263)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/list`
 */
type PostPayChannelListRequestConfig = Readonly<
  RequestConfig<
    'https://yapi.test.4dim.ai/mock/52',
    '',
    '',
    '/kiti-wallet/api/admin/payChannel/list',
    undefined,
    string,
    string,
    false
  >
>

/**
 * 接口 [查询支付渠道与子渠道列表↗](https://yapi.test.4dim.ai/project/52/interface/api/3642) 的 **请求配置**
 *
 * @分类 [新支付渠道后台管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_263)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/list`
 */
const postPayChannelListRequestConfig: PostPayChannelListRequestConfig = {
  mockUrl: mockUrl_0_0_0_0,
  devUrl: devUrl_0_0_0_0,
  prodUrl: prodUrl_0_0_0_0,
  prodPrefix: prodPrefix_0_0_0_0,
  path: '/kiti-wallet/api/admin/payChannel/list',
  method: Method.POST,
  requestBodyType: RequestBodyType.json,
  responseBodyType: ResponseBodyType.json,
  dataKey: dataKey_0_0_0_0,
  paramNames: [],
  queryNames: [],
  requestDataOptional: false
}

/**
 * 接口 [查询支付渠道与子渠道列表↗](https://yapi.test.4dim.ai/project/52/interface/api/3642) 的 **请求函数**
 *
 * @分类 [新支付渠道后台管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_263)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/list`
 */
export const postPayChannelList = makeRequest<
  PostPayChannelListRequest,
  PostPayChannelListResponse,
  PostPayChannelListRequestConfig
>(postPayChannelListRequestConfig)

/* prettier-ignore-end */
