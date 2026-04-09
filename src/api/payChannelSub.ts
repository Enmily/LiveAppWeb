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

const mockUrl_0_0_1_0 = 'https://yapi.test.4dim.ai/mock/52' as any
const devUrl_0_0_1_0 = '' as any
const prodUrl_0_0_1_0 = '' as any
const prodPrefix_0_0_1_0 = undefined as any
const dataKey_0_0_1_0 = undefined as any

/**
 * 接口 [查询支付渠道子渠道列表↗](https://yapi.test.4dim.ai/project/52/interface/api/3537) 的 **请求类型**
 *
 * @分类 [新支付渠道子渠道后台管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_269)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/sub/list`
 */
export interface PostPayChannelSubListRequest {
  /**
   * 单个字段的id入参可以直接用这个,免去造太多奇奇怪怪的类
   */
  id?: string
}

/**
 * 接口 [查询支付渠道子渠道列表↗](https://yapi.test.4dim.ai/project/52/interface/api/3537) 的 **返回类型**
 *
 * @分类 [新支付渠道子渠道后台管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_269)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/sub/list`
 */
/**
 * PayChannelAdminListVo
 */
export interface PostPayChannelSubListResponse {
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

/**
 * 接口 [查询支付渠道子渠道列表↗](https://yapi.test.4dim.ai/project/52/interface/api/3537) 的 **请求配置的类型**
 *
 * @分类 [新支付渠道子渠道后台管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_269)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/sub/list`
 */
type PostPayChannelSubListRequestConfig = Readonly<
  RequestConfig<
    'https://yapi.test.4dim.ai/mock/52',
    '',
    '',
    '/kiti-wallet/api/admin/payChannel/sub/list',
    undefined,
    string,
    string,
    false
  >
>

/**
 * 接口 [查询支付渠道子渠道列表↗](https://yapi.test.4dim.ai/project/52/interface/api/3537) 的 **请求配置**
 *
 * @分类 [新支付渠道子渠道后台管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_269)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/sub/list`
 */
const postPayChannelSubListRequestConfig: PostPayChannelSubListRequestConfig = {
  mockUrl: mockUrl_0_0_1_0,
  devUrl: devUrl_0_0_1_0,
  prodUrl: prodUrl_0_0_1_0,
  prodPrefix: prodPrefix_0_0_1_0,
  path: '/kiti-wallet/api/admin/payChannel/sub/list',
  method: Method.POST,
  requestBodyType: RequestBodyType.json,
  responseBodyType: ResponseBodyType.json,
  dataKey: dataKey_0_0_1_0,
  paramNames: [],
  queryNames: [],
  requestDataOptional: false
}

/**
 * 接口 [查询支付渠道子渠道列表↗](https://yapi.test.4dim.ai/project/52/interface/api/3537) 的 **请求函数**
 *
 * @分类 [新支付渠道子渠道后台管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_269)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/sub/list`
 */
export const postPayChannelSubList = makeRequest<
  PostPayChannelSubListRequest,
  PostPayChannelSubListResponse,
  PostPayChannelSubListRequestConfig
>(postPayChannelSubListRequestConfig)

/**
 * 接口 [新增支付渠道子渠道↗](https://yapi.test.4dim.ai/project/52/interface/api/3544) 的 **请求类型**
 *
 * @分类 [新支付渠道子渠道后台管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_269)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/sub/insert`
 */
export interface PostPayChannelSubInsertRequest {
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
 * 接口 [新增支付渠道子渠道↗](https://yapi.test.4dim.ai/project/52/interface/api/3544) 的 **返回类型**
 *
 * @分类 [新支付渠道子渠道后台管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_269)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/sub/insert`
 */
export interface PostPayChannelSubInsertResponse {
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
 * 接口 [新增支付渠道子渠道↗](https://yapi.test.4dim.ai/project/52/interface/api/3544) 的 **请求配置的类型**
 *
 * @分类 [新支付渠道子渠道后台管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_269)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/sub/insert`
 */
type PostPayChannelSubInsertRequestConfig = Readonly<
  RequestConfig<
    'https://yapi.test.4dim.ai/mock/52',
    '',
    '',
    '/kiti-wallet/api/admin/payChannel/sub/insert',
    undefined,
    string,
    string,
    false
  >
>

/**
 * 接口 [新增支付渠道子渠道↗](https://yapi.test.4dim.ai/project/52/interface/api/3544) 的 **请求配置**
 *
 * @分类 [新支付渠道子渠道后台管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_269)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/sub/insert`
 */
const postPayChannelSubInsertRequestConfig: PostPayChannelSubInsertRequestConfig =
  {
    mockUrl: mockUrl_0_0_1_0,
    devUrl: devUrl_0_0_1_0,
    prodUrl: prodUrl_0_0_1_0,
    prodPrefix: prodPrefix_0_0_1_0,
    path: '/kiti-wallet/api/admin/payChannel/sub/insert',
    method: Method.POST,
    requestBodyType: RequestBodyType.json,
    responseBodyType: ResponseBodyType.json,
    dataKey: dataKey_0_0_1_0,
    paramNames: [],
    queryNames: [],
    requestDataOptional: false
  }

/**
 * 接口 [新增支付渠道子渠道↗](https://yapi.test.4dim.ai/project/52/interface/api/3544) 的 **请求函数**
 *
 * @分类 [新支付渠道子渠道后台管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_269)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/sub/insert`
 */
export const postPayChannelSubInsert = makeRequest<
  PostPayChannelSubInsertRequest,
  PostPayChannelSubInsertResponse,
  PostPayChannelSubInsertRequestConfig
>(postPayChannelSubInsertRequestConfig)

/**
 * 接口 [新增或编辑支付渠道子渠道↗](https://yapi.test.4dim.ai/project/52/interface/api/4489) 的 **请求类型**
 *
 * @分类 [新支付渠道子渠道后台管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_269)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/sub/insertOrUpdate`
 */
export interface PostPayChannelSubInsertOrUpdateRequest {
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
 * 接口 [新增或编辑支付渠道子渠道↗](https://yapi.test.4dim.ai/project/52/interface/api/4489) 的 **返回类型**
 *
 * @分类 [新支付渠道子渠道后台管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_269)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/sub/insertOrUpdate`
 */
export interface PostPayChannelSubInsertOrUpdateResponse {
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
 * 接口 [新增或编辑支付渠道子渠道↗](https://yapi.test.4dim.ai/project/52/interface/api/4489) 的 **请求配置的类型**
 *
 * @分类 [新支付渠道子渠道后台管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_269)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/sub/insertOrUpdate`
 */
type PostPayChannelSubInsertOrUpdateRequestConfig = Readonly<
  RequestConfig<
    'https://yapi.test.4dim.ai/mock/52',
    '',
    '',
    '/kiti-wallet/api/admin/payChannel/sub/insertOrUpdate',
    undefined,
    string,
    string,
    false
  >
>

/**
 * 接口 [新增或编辑支付渠道子渠道↗](https://yapi.test.4dim.ai/project/52/interface/api/4489) 的 **请求配置**
 *
 * @分类 [新支付渠道子渠道后台管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_269)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/sub/insertOrUpdate`
 */
const postPayChannelSubInsertOrUpdateRequestConfig: PostPayChannelSubInsertOrUpdateRequestConfig =
  {
    mockUrl: mockUrl_0_0_1_0,
    devUrl: devUrl_0_0_1_0,
    prodUrl: prodUrl_0_0_1_0,
    prodPrefix: prodPrefix_0_0_1_0,
    path: '/kiti-wallet/api/admin/payChannel/sub/insertOrUpdate',
    method: Method.POST,
    requestBodyType: RequestBodyType.json,
    responseBodyType: ResponseBodyType.json,
    dataKey: dataKey_0_0_1_0,
    paramNames: [],
    queryNames: [],
    requestDataOptional: false
  }

/**
 * 接口 [新增或编辑支付渠道子渠道↗](https://yapi.test.4dim.ai/project/52/interface/api/4489) 的 **请求函数**
 *
 * @分类 [新支付渠道子渠道后台管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_269)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/sub/insertOrUpdate`
 */
export const postPayChannelSubInsertOrUpdate = makeRequest<
  PostPayChannelSubInsertOrUpdateRequest,
  PostPayChannelSubInsertOrUpdateResponse,
  PostPayChannelSubInsertOrUpdateRequestConfig
>(postPayChannelSubInsertOrUpdateRequestConfig)

/* prettier-ignore-end */
