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

const mockUrl_0_1_0_0 = 'https://yapi.test.4dim.ai/mock/76' as any
const devUrl_0_1_0_0 = '' as any
const prodUrl_0_1_0_0 = '' as any
const prodPrefix_0_1_0_0 = undefined as any
const dataKey_0_1_0_0 = undefined as any

/**
 * 接口 [渠道套餐进行审批↗](https://yapi.test.4dim.ai/project/76/interface/api/4272) 的 **请求类型**
 *
 * @分类 [渠道套餐详情审批↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_365)
 * @请求头 `POST /kiti-newadmin/api/admin/payChannel/set/detail/approval/do`
 */
export interface PostPayChannelSetDoRequest {
  /**
   * 渠道套餐ID
   */
  setId?: number
  /**
   * 渠道套餐订单号
   */
  orderNo?: string
  /**
   * 审批结果 1通过 2拒绝
   */
  approvalComments?: number
  userName?: string
  userRoleList?: string[]
}

/**
 * 接口 [渠道套餐进行审批↗](https://yapi.test.4dim.ai/project/76/interface/api/4272) 的 **返回类型**
 *
 * @分类 [渠道套餐详情审批↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_365)
 * @请求头 `POST /kiti-newadmin/api/admin/payChannel/set/detail/approval/do`
 */
export interface PostPayChannelSetDoResponse {
  resultCode?: number
  subCode?: number
  message?: string
  time?: string
  traceId?: string
  result?: {}
}

/**
 * 接口 [渠道套餐进行审批↗](https://yapi.test.4dim.ai/project/76/interface/api/4272) 的 **请求配置的类型**
 *
 * @分类 [渠道套餐详情审批↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_365)
 * @请求头 `POST /kiti-newadmin/api/admin/payChannel/set/detail/approval/do`
 */
type PostPayChannelSetDoRequestConfig = Readonly<
  RequestConfig<
    'https://yapi.test.4dim.ai/mock/76',
    '',
    '',
    '/kiti-newadmin/api/admin/payChannel/set/detail/approval/do',
    undefined,
    string,
    string,
    false
  >
>

/**
 * 接口 [渠道套餐进行审批↗](https://yapi.test.4dim.ai/project/76/interface/api/4272) 的 **请求配置**
 *
 * @分类 [渠道套餐详情审批↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_365)
 * @请求头 `POST /kiti-newadmin/api/admin/payChannel/set/detail/approval/do`
 */
const postPayChannelSetDoRequestConfig: PostPayChannelSetDoRequestConfig = {
  mockUrl: mockUrl_0_1_0_0,
  devUrl: devUrl_0_1_0_0,
  prodUrl: prodUrl_0_1_0_0,
  prodPrefix: prodPrefix_0_1_0_0,
  path: '/kiti-newadmin/api/admin/payChannel/set/detail/approval/do',
  method: Method.POST,
  requestBodyType: RequestBodyType.json,
  responseBodyType: ResponseBodyType.json,
  dataKey: dataKey_0_1_0_0,
  paramNames: [],
  queryNames: [],
  requestDataOptional: false
}

/**
 * 接口 [渠道套餐进行审批↗](https://yapi.test.4dim.ai/project/76/interface/api/4272) 的 **请求函数**
 *
 * @分类 [渠道套餐详情审批↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_365)
 * @请求头 `POST /kiti-newadmin/api/admin/payChannel/set/detail/approval/do`
 */
export const postPayChannelSetDo = makeRequest<
  PostPayChannelSetDoRequest,
  PostPayChannelSetDoResponse,
  PostPayChannelSetDoRequestConfig
>(postPayChannelSetDoRequestConfig)

const mockUrl_0_0_0_0 = 'https://yapi.test.4dim.ai/mock/52' as any
const devUrl_0_0_0_0 = '' as any
const prodUrl_0_0_0_0 = '' as any
const prodPrefix_0_0_0_0 = undefined as any
const dataKey_0_0_0_0 = undefined as any

/**
 * 接口 [分页查询支付渠道套餐列表↗](https://yapi.test.4dim.ai/project/52/interface/api/3565) 的 **请求类型**
 *
 * @分类 [渠道套餐管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_272)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/set/page`
 */
export interface PostPayChannelSetPageRequest {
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
   * 区域
   */
  area?: string[]
  /**
   * 国家
   */
  countryList?: string[]
  /**
   * 币种
   */
  coin?: string
  /**
   * 批量订单号
   */
  orderNo?: string[]
  /**
   * 审批状态
   */
  approvalStatus?: number
}

/**
 * 接口 [分页查询支付渠道套餐列表↗](https://yapi.test.4dim.ai/project/52/interface/api/3565) 的 **返回类型**
 *
 * @分类 [渠道套餐管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_272)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/set/page`
 */
/**
 * PayChannelSet
 */
export interface PostPayChannelSetPageResponse {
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
       * 套餐订单号
       */
      orderNo?: string
      /**
       * 渠道ID
       */
      payChannelId?: number
      /**
       * 子渠道ID
       */
      subPayChannelId?: number
      /**
       * 支付渠道类型 3: 苹果，4: Google，99: 币商，5: coda，6: haipay
       */
      payType?: number
      /**
       * 关联白名单id
       */
      whiteUserId?: string
      /**
       * 币种
       */
      coin?: string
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
       * 审批状态: 1-待审批, 2-财务审批中, 3-产品审批中, 4-生效中
       */
      approvalStatus?: number
      /**
       * 渠道名称
       */
      channelName?: string
      /**
       * 子渠道名称
       */
      subChannelName?: string
      /**
       * 审核表最新version
       */
      version?: number
      /**
       * 渠道套餐展示国家
       */
      country?: string
      /**
       * 渠道套餐展示国家列表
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
       * 套餐列表
       */
      setDetailList?: {
        /**
         * 主键ID
         */
        id?: string
        /**
         * 主键ID 给前端展示使用
         */
        idStr?: string
        /**
         * 套餐ID
         */
        setId?: number
        /**
         * 第三方套餐id
         */
        productId?: string
        /**
         * 币种
         */
        coin?: string
        /**
         * 价格
         */
        price?: number
        /**
         * 金币数
         */
        gold?: number
        /**
         * 币种兑换美元数
         */
        usd?: number
        /**
         * 金币单价(美元)
         */
        goldDollar?: number
        /**
         * 美元单价(金币)
         */
        dollarGold?: number
        /**
         * 首冲赠送金币
         */
        firstSendGold?: number
        /**
         * 支付渠道类型 3: 苹果，4: Google，99: 币商，5: coda，6: haipay
         */
        payType?: number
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
         * 状态0-已删除 1-未删除
         */
        status?: number
      }[]
    }[]
  }
}

/**
 * 接口 [分页查询支付渠道套餐列表↗](https://yapi.test.4dim.ai/project/52/interface/api/3565) 的 **请求配置的类型**
 *
 * @分类 [渠道套餐管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_272)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/set/page`
 */
type PostPayChannelSetPageRequestConfig = Readonly<
  RequestConfig<
    'https://yapi.test.4dim.ai/mock/52',
    '',
    '',
    '/kiti-wallet/api/admin/payChannel/set/page',
    undefined,
    string,
    string,
    false
  >
>

/**
 * 接口 [分页查询支付渠道套餐列表↗](https://yapi.test.4dim.ai/project/52/interface/api/3565) 的 **请求配置**
 *
 * @分类 [渠道套餐管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_272)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/set/page`
 */
const postPayChannelSetPageRequestConfig: PostPayChannelSetPageRequestConfig = {
  mockUrl: mockUrl_0_0_0_0,
  devUrl: devUrl_0_0_0_0,
  prodUrl: prodUrl_0_0_0_0,
  prodPrefix: prodPrefix_0_0_0_0,
  path: '/kiti-wallet/api/admin/payChannel/set/page',
  method: Method.POST,
  requestBodyType: RequestBodyType.json,
  responseBodyType: ResponseBodyType.json,
  dataKey: dataKey_0_0_0_0,
  paramNames: [],
  queryNames: [],
  requestDataOptional: false
}

/**
 * 接口 [分页查询支付渠道套餐列表↗](https://yapi.test.4dim.ai/project/52/interface/api/3565) 的 **请求函数**
 *
 * @分类 [渠道套餐管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_272)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/set/page`
 */
export const postPayChannelSetPage = makeRequest<
  PostPayChannelSetPageRequest,
  PostPayChannelSetPageResponse,
  PostPayChannelSetPageRequestConfig
>(postPayChannelSetPageRequestConfig)

/**
 * 接口 [支付渠道套餐列表导出↗](https://yapi.test.4dim.ai/project/52/interface/api/3572) 的 **请求类型**
 *
 * @分类 [渠道套餐管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_272)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/set/export`
 */
export interface PostPayChannelSetExportRequest {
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
   * 区域
   */
  area?: string[]
  /**
   * 国家
   */
  countryList?: string[]
  /**
   * 币种
   */
  coin?: string
  /**
   * 批量订单号
   */
  orderNo?: string[]
  /**
   * 审批状态
   */
  approvalStatus?: number
}

/**
 * 接口 [支付渠道套餐列表导出↗](https://yapi.test.4dim.ai/project/52/interface/api/3572) 的 **返回类型**
 *
 * @分类 [渠道套餐管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_272)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/set/export`
 */
export interface PostPayChannelSetExportResponse {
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
 * 接口 [支付渠道套餐列表导出↗](https://yapi.test.4dim.ai/project/52/interface/api/3572) 的 **请求配置的类型**
 *
 * @分类 [渠道套餐管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_272)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/set/export`
 */
type PostPayChannelSetExportRequestConfig = Readonly<
  RequestConfig<
    'https://yapi.test.4dim.ai/mock/52',
    '',
    '',
    '/kiti-wallet/api/admin/payChannel/set/export',
    undefined,
    string,
    string,
    false
  >
>

/**
 * 接口 [支付渠道套餐列表导出↗](https://yapi.test.4dim.ai/project/52/interface/api/3572) 的 **请求配置**
 *
 * @分类 [渠道套餐管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_272)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/set/export`
 */
const postPayChannelSetExportRequestConfig: PostPayChannelSetExportRequestConfig =
  {
    mockUrl: mockUrl_0_0_0_0,
    devUrl: devUrl_0_0_0_0,
    prodUrl: prodUrl_0_0_0_0,
    prodPrefix: prodPrefix_0_0_0_0,
    path: '/kiti-wallet/api/admin/payChannel/set/export',
    method: Method.POST,
    requestBodyType: RequestBodyType.json,
    responseBodyType: ResponseBodyType.json,
    dataKey: dataKey_0_0_0_0,
    paramNames: [],
    queryNames: [],
    requestDataOptional: false
  }

/**
 * 接口 [支付渠道套餐列表导出↗](https://yapi.test.4dim.ai/project/52/interface/api/3572) 的 **请求函数**
 *
 * @分类 [渠道套餐管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_272)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/set/export`
 */
export const postPayChannelSetExport = makeRequest<
  PostPayChannelSetExportRequest,
  PostPayChannelSetExportResponse,
  PostPayChannelSetExportRequestConfig
>(postPayChannelSetExportRequestConfig)

/**
 * 接口 [查询支付渠道套餐详情↗](https://yapi.test.4dim.ai/project/52/interface/api/3649) 的 **请求类型**
 *
 * @分类 [渠道套餐管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_272)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/set/detail`
 */
export interface PostPayChannelSetDetailRequest {
  /**
   * 套餐订单号
   */
  orderNo?: string
}

/**
 * 接口 [查询支付渠道套餐详情↗](https://yapi.test.4dim.ai/project/52/interface/api/3649) 的 **返回类型**
 *
 * @分类 [渠道套餐管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_272)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/set/detail`
 */
export interface PostPayChannelSetDetailResponse {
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
     * 套餐id
     */
    payChannelSetId?: number
    /**
     * 生效中套餐列表
     */
    activeList?: {
      /**
       * 主键ID
       */
      id?: string
      /**
       * 主键ID 给前端展示使用
       */
      idStr?: string
      /**
       * 套餐ID
       */
      setId?: number
      /**
       * 第三方套餐id
       */
      productId?: string
      /**
       * 币种
       */
      coin?: string
      /**
       * 价格
       */
      price?: number
      /**
       * 金币数
       */
      gold?: number
      /**
       * 币种兑换美元数
       */
      usd?: number
      /**
       * 金币单价(美元)
       */
      goldDollar?: number
      /**
       * 美元单价(金币)
       */
      dollarGold?: number
      /**
       * 首冲赠送金币
       */
      firstSendGold?: number
      /**
       * 支付渠道类型 3: 苹果，4: Google，99: 币商，5: coda，6: haipay
       */
      payType?: number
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
       * 状态0-已删除 1-未删除
       */
      status?: number
    }[]
    /**
     * 审批中套餐列表
     */
    approvingList?: {
      /**
       * 主键ID
       */
      id?: string
      /**
       * 主键ID 给前端展示使用
       */
      idStr?: string
      /**
       * 套餐ID
       */
      setId?: number
      /**
       * 第三方套餐id
       */
      productId?: string
      /**
       * 币种
       */
      coin?: string
      /**
       * 价格
       */
      price?: number
      /**
       * 金币数
       */
      gold?: number
      /**
       * 币种兑换美元数
       */
      usd?: number
      /**
       * 金币单价(美元)
       */
      goldDollar?: number
      /**
       * 美元单价(金币)
       */
      dollarGold?: number
      /**
       * 首冲赠送金币
       */
      firstSendGold?: number
      /**
       * 支付渠道类型 3: 苹果，4: Google，99: 币商，5: coda，6: haipay
       */
      payType?: number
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
       * 状态0-已删除 1-未删除
       */
      status?: number
    }[]
  }
}

/**
 * 接口 [查询支付渠道套餐详情↗](https://yapi.test.4dim.ai/project/52/interface/api/3649) 的 **请求配置的类型**
 *
 * @分类 [渠道套餐管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_272)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/set/detail`
 */
type PostPayChannelSetDetailRequestConfig = Readonly<
  RequestConfig<
    'https://yapi.test.4dim.ai/mock/52',
    '',
    '',
    '/kiti-wallet/api/admin/payChannel/set/detail',
    undefined,
    string,
    string,
    false
  >
>

/**
 * 接口 [查询支付渠道套餐详情↗](https://yapi.test.4dim.ai/project/52/interface/api/3649) 的 **请求配置**
 *
 * @分类 [渠道套餐管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_272)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/set/detail`
 */
const postPayChannelSetDetailRequestConfig: PostPayChannelSetDetailRequestConfig =
  {
    mockUrl: mockUrl_0_0_0_0,
    devUrl: devUrl_0_0_0_0,
    prodUrl: prodUrl_0_0_0_0,
    prodPrefix: prodPrefix_0_0_0_0,
    path: '/kiti-wallet/api/admin/payChannel/set/detail',
    method: Method.POST,
    requestBodyType: RequestBodyType.json,
    responseBodyType: ResponseBodyType.json,
    dataKey: dataKey_0_0_0_0,
    paramNames: [],
    queryNames: [],
    requestDataOptional: false
  }

/**
 * 接口 [查询支付渠道套餐详情↗](https://yapi.test.4dim.ai/project/52/interface/api/3649) 的 **请求函数**
 *
 * @分类 [渠道套餐管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_272)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/set/detail`
 */
export const postPayChannelSetDetail = makeRequest<
  PostPayChannelSetDetailRequest,
  PostPayChannelSetDetailResponse,
  PostPayChannelSetDetailRequestConfig
>(postPayChannelSetDetailRequestConfig)

/**
 * 接口 [币种兑换美元金币数↗](https://yapi.test.4dim.ai/project/52/interface/api/4062) 的 **请求类型**
 *
 * @分类 [渠道套餐管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_272)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/set/getUsdExchange`
 */
export interface PostPayChannelSetGetUsdExchangeRequest {
  /**
   * 币种
   */
  coinType?: string
  /**
   * 价格
   */
  price?: number
  /**
   * 金币数
   */
  gold?: number
}

/**
 * 接口 [币种兑换美元金币数↗](https://yapi.test.4dim.ai/project/52/interface/api/4062) 的 **返回类型**
 *
 * @分类 [渠道套餐管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_272)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/set/getUsdExchange`
 */
export interface PostPayChannelSetGetUsdExchangeResponse {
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
     * 币种兑换美元数
     */
    usd?: number
    /**
     * 金币兑换美元单价
     */
    goldDollar?: number
    /**
     * 美元兑换金币单价
     */
    dollarGold?: number
  }
}

/**
 * 接口 [币种兑换美元金币数↗](https://yapi.test.4dim.ai/project/52/interface/api/4062) 的 **请求配置的类型**
 *
 * @分类 [渠道套餐管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_272)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/set/getUsdExchange`
 */
type PostPayChannelSetGetUsdExchangeRequestConfig = Readonly<
  RequestConfig<
    'https://yapi.test.4dim.ai/mock/52',
    '',
    '',
    '/kiti-wallet/api/admin/payChannel/set/getUsdExchange',
    undefined,
    string,
    string,
    false
  >
>

/**
 * 接口 [币种兑换美元金币数↗](https://yapi.test.4dim.ai/project/52/interface/api/4062) 的 **请求配置**
 *
 * @分类 [渠道套餐管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_272)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/set/getUsdExchange`
 */
const postPayChannelSetGetUsdExchangeRequestConfig: PostPayChannelSetGetUsdExchangeRequestConfig =
  {
    mockUrl: mockUrl_0_0_0_0,
    devUrl: devUrl_0_0_0_0,
    prodUrl: prodUrl_0_0_0_0,
    prodPrefix: prodPrefix_0_0_0_0,
    path: '/kiti-wallet/api/admin/payChannel/set/getUsdExchange',
    method: Method.POST,
    requestBodyType: RequestBodyType.json,
    responseBodyType: ResponseBodyType.json,
    dataKey: dataKey_0_0_0_0,
    paramNames: [],
    queryNames: [],
    requestDataOptional: false
  }

/**
 * 接口 [币种兑换美元金币数↗](https://yapi.test.4dim.ai/project/52/interface/api/4062) 的 **请求函数**
 *
 * @分类 [渠道套餐管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_272)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/set/getUsdExchange`
 */
export const postPayChannelSetGetUsdExchange = makeRequest<
  PostPayChannelSetGetUsdExchangeRequest,
  PostPayChannelSetGetUsdExchangeResponse,
  PostPayChannelSetGetUsdExchangeRequestConfig
>(postPayChannelSetGetUsdExchangeRequestConfig)

/**
 * 接口 [新增\/修改支付渠道套餐↗](https://yapi.test.4dim.ai/project/52/interface/api/4069) 的 **请求类型**
 *
 * @分类 [渠道套餐管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_272)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/set/addAndUpdate`
 */
export interface PostPayChannelSetAddAndUpdateRequest {
  /**
   * 主键ID
   */
  id?: number
  /**
   * 套餐订单号
   */
  orderNo?: string
  /**
   * 渠道ID
   */
  payChannelId?: number
  /**
   * 子渠道ID
   */
  subPayChannelId?: number
  /**
   * 支付渠道类型 3: 苹果，4: Google，99: 币商，5: coda，6: haipay
   */
  payType?: number
  /**
   * 关联白名单id
   */
  whiteUserId?: string
  /**
   * 币种
   */
  coin?: string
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
   * 审批状态: 1-待审批, 2-财务审批中, 3-产品审批中, 4-生效中
   */
  approvalStatus?: number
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
  detailList?: {
    /**
     * 主键ID
     */
    id?: string
    /**
     * 主键ID 给前端展示使用
     */
    idStr?: string
    /**
     * 套餐ID
     */
    setId?: number
    /**
     * 第三方套餐id
     */
    productId?: string
    /**
     * 币种
     */
    coin?: string
    /**
     * 价格
     */
    price?: number
    /**
     * 金币数
     */
    gold?: number
    /**
     * 币种兑换美元数
     */
    usd?: number
    /**
     * 金币单价(美元)
     */
    goldDollar?: number
    /**
     * 美元单价(金币)
     */
    dollarGold?: number
    /**
     * 首冲赠送金币
     */
    firstSendGold?: number
    /**
     * 支付渠道类型 3: 苹果，4: Google，99: 币商，5: coda，6: haipay
     */
    payType?: number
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
     * 状态0-已删除 1-未删除
     */
    status?: number
  }[]
}

/**
 * 接口 [新增\/修改支付渠道套餐↗](https://yapi.test.4dim.ai/project/52/interface/api/4069) 的 **返回类型**
 *
 * @分类 [渠道套餐管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_272)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/set/addAndUpdate`
 */
export interface PostPayChannelSetAddAndUpdateResponse {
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
 * 接口 [新增\/修改支付渠道套餐↗](https://yapi.test.4dim.ai/project/52/interface/api/4069) 的 **请求配置的类型**
 *
 * @分类 [渠道套餐管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_272)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/set/addAndUpdate`
 */
type PostPayChannelSetAddAndUpdateRequestConfig = Readonly<
  RequestConfig<
    'https://yapi.test.4dim.ai/mock/52',
    '',
    '',
    '/kiti-wallet/api/admin/payChannel/set/addAndUpdate',
    undefined,
    string,
    string,
    false
  >
>

/**
 * 接口 [新增\/修改支付渠道套餐↗](https://yapi.test.4dim.ai/project/52/interface/api/4069) 的 **请求配置**
 *
 * @分类 [渠道套餐管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_272)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/set/addAndUpdate`
 */
const postPayChannelSetAddAndUpdateRequestConfig: PostPayChannelSetAddAndUpdateRequestConfig =
  {
    mockUrl: mockUrl_0_0_0_0,
    devUrl: devUrl_0_0_0_0,
    prodUrl: prodUrl_0_0_0_0,
    prodPrefix: prodPrefix_0_0_0_0,
    path: '/kiti-wallet/api/admin/payChannel/set/addAndUpdate',
    method: Method.POST,
    requestBodyType: RequestBodyType.json,
    responseBodyType: ResponseBodyType.json,
    dataKey: dataKey_0_0_0_0,
    paramNames: [],
    queryNames: [],
    requestDataOptional: false
  }

/**
 * 接口 [新增\/修改支付渠道套餐↗](https://yapi.test.4dim.ai/project/52/interface/api/4069) 的 **请求函数**
 *
 * @分类 [渠道套餐管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_272)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/set/addAndUpdate`
 */
export const postPayChannelSetAddAndUpdate = makeRequest<
  PostPayChannelSetAddAndUpdateRequest,
  PostPayChannelSetAddAndUpdateResponse,
  PostPayChannelSetAddAndUpdateRequestConfig
>(postPayChannelSetAddAndUpdateRequestConfig)

/**
 * 接口 [查询支付渠道配置 货币种类+白名单↗](https://yapi.test.4dim.ai/project/52/interface/api/4076) 的 **请求类型**
 *
 * @分类 [渠道套餐管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_272)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/set/getPayChannelConfig`
 */
export interface PostPayChannelSetGetPayChannelConfigRequest {}

/**
 * 接口 [查询支付渠道配置 货币种类+白名单↗](https://yapi.test.4dim.ai/project/52/interface/api/4076) 的 **返回类型**
 *
 * @分类 [渠道套餐管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_272)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/set/getPayChannelConfig`
 */
export interface PostPayChannelSetGetPayChannelConfigResponse {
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
    key?: null
  }
}

/**
 * 接口 [查询支付渠道配置 货币种类+白名单↗](https://yapi.test.4dim.ai/project/52/interface/api/4076) 的 **请求配置的类型**
 *
 * @分类 [渠道套餐管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_272)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/set/getPayChannelConfig`
 */
type PostPayChannelSetGetPayChannelConfigRequestConfig = Readonly<
  RequestConfig<
    'https://yapi.test.4dim.ai/mock/52',
    '',
    '',
    '/kiti-wallet/api/admin/payChannel/set/getPayChannelConfig',
    undefined,
    string,
    string,
    true
  >
>

/**
 * 接口 [查询支付渠道配置 货币种类+白名单↗](https://yapi.test.4dim.ai/project/52/interface/api/4076) 的 **请求配置**
 *
 * @分类 [渠道套餐管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_272)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/set/getPayChannelConfig`
 */
const postPayChannelSetGetPayChannelConfigRequestConfig: PostPayChannelSetGetPayChannelConfigRequestConfig =
  {
    mockUrl: mockUrl_0_0_0_0,
    devUrl: devUrl_0_0_0_0,
    prodUrl: prodUrl_0_0_0_0,
    prodPrefix: prodPrefix_0_0_0_0,
    path: '/kiti-wallet/api/admin/payChannel/set/getPayChannelConfig',
    method: Method.POST,
    requestBodyType: RequestBodyType.none,
    responseBodyType: ResponseBodyType.json,
    dataKey: dataKey_0_0_0_0,
    paramNames: [],
    queryNames: [],
    requestDataOptional: true
  }

/**
 * 接口 [查询支付渠道配置 货币种类+白名单↗](https://yapi.test.4dim.ai/project/52/interface/api/4076) 的 **请求函数**
 *
 * @分类 [渠道套餐管理↗](https://yapi.test.4dim.ai/project/52/interface/api/cat_272)
 * @请求头 `POST /kiti-wallet/api/admin/payChannel/set/getPayChannelConfig`
 */
export const postPayChannelSetGetPayChannelConfig = makeRequest<
  PostPayChannelSetGetPayChannelConfigRequest,
  PostPayChannelSetGetPayChannelConfigResponse,
  PostPayChannelSetGetPayChannelConfigRequestConfig
>(postPayChannelSetGetPayChannelConfigRequestConfig)

/* prettier-ignore-end */
