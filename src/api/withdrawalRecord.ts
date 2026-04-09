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
 * 接口 [后台分页查询-主播提现到公会长交易记录↗](https://yapi.test.4dim.ai/project/76/interface/api/5329) 的 **请求类型**
 *
 * @分类 [AdminAnchorWithdrawalToUnion↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_437)
 * @标签 `AdminAnchorWithdrawalToUnion`
 * @请求头 `POST /kiti-newadmin/kiti-wallet/api/admin/anchorWithdrawalToUnion/page`
 */
/**
 * 后台查询-主播提现到公会长交易记录的过滤条件
 */
export interface PostWithdrawalRecordPageRequest {
  /**
   * 页码，从 1 开始
   */
  pageNo?: number
  /**
   * 每页条数
   */
  pageSize?: number
  /**
   * 主播用户ID（筛选条件：用户id）
   */
  idNum?: number
  /**
   * 提现订单ID（anchor_withdrawal_order.id）
   */
  orderId?: string
  /**
   * 工会昵称（模糊匹配）
   */
  unionName?: string
  /**
   * 工会长用户ID
   */
  unionBossIdNum?: number
  /**
   * 订单状态，可选过滤：0=待处理/待确认，1=提现成功(已收款)，2=代理拒收，3=用户撤回，4=官方撤回，5=系统取消
   */
  status?: number
  /**
   * 申请开始时间（create_time >= applyStartTime）
   */
  applyStartTime?: string
  /**
   * 申请结束时间（create_time <= applyEndTime）
   */
  applyEndTime?: string
}

/**
 * 接口 [后台分页查询-主播提现到公会长交易记录↗](https://yapi.test.4dim.ai/project/76/interface/api/5329) 的 **返回类型**
 *
 * @分类 [AdminAnchorWithdrawalToUnion↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_437)
 * @标签 `AdminAnchorWithdrawalToUnion`
 * @请求头 `POST /kiti-newadmin/kiti-wallet/api/admin/anchorWithdrawalToUnion/page`
 */
/**
 * 统一返回包装：BaseResponse<IPage<AnchorUnionWithdrawalAdminVo>>
 */
export interface PostWithdrawalRecordPageResponse {
  /**
   * 主状态码（0 通常表示成功，具体以服务端为准）
   */
  resultCode?: number
  /**
   * 子状态码
   */
  subCode?: number
  /**
   * 提示信息
   */
  message?: string
  /**
   * 时间戳（毫秒字符串）
   */
  time?: string
  /**
   * 链路追踪ID
   */
  traceId?: string
  /**
   * MyBatis-Plus 分页结构：IPage<AnchorUnionWithdrawalAdminVo>
   */
  result?: {
    /**
     * 当前页记录列表
     */
    records?: {
      /**
       * 订单ID（anchor_withdrawal_order.id）
       */
      orderId?: string
      /**
       * 用户ID（主播）
       */
      userId?: string
      /**
       * 用户昵称（主播昵称）
       */
      userNickname?: string
      /**
       * 主播号（id_num）
       */
      userIdNum?: number
      /**
       * 申请时间（create_time）
       */
      applyTime?: string
      /**
       * 工会ID（zb_anchor_union.id）
       */
      unionId?: string
      /**
       * 工会昵称（zb_anchor_union.name）
       */
      unionName?: string
      /**
       * 工会长用户ID（zb_anchor_union.user_id）
       */
      unionBossId?: string
      /**
       * 工会长昵称
       */
      unionBossNickname?: string
      /**
       * 工会长号（id_num）
       */
      unionBossIdNum?: number
      /**
       * 申请积分（points）
       */
      applyPoints?: number
      /**
       * 订单状态：0=待处理/待确认，1=提现成功，2=代理拒收，3=用户撤回，4=官方撤回，5=系统取消
       */
      status?: number
      /**
       * 代理/系统操作时间（complete_time）
       */
      agentOperateTime?: string
      /**
       * 状态文案，后端基于 WithdrawalStatus 枚举计算（仅用于展示）
       */
      statusDesc?: string
    }[]
    /**
     * 总记录数
     */
    total?: number
    /**
     * 每页条数
     */
    size?: number
    /**
     * 当前页码
     */
    current?: number
    /**
     * 总页数
     */
    pages?: number
  }
}

/**
 * 接口 [后台分页查询-主播提现到公会长交易记录↗](https://yapi.test.4dim.ai/project/76/interface/api/5329) 的 **请求配置的类型**
 *
 * @分类 [AdminAnchorWithdrawalToUnion↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_437)
 * @标签 `AdminAnchorWithdrawalToUnion`
 * @请求头 `POST /kiti-newadmin/kiti-wallet/api/admin/anchorWithdrawalToUnion/page`
 */
type PostWithdrawalRecordPageRequestConfig = Readonly<
  RequestConfig<
    'https://yapi.test.4dim.ai/mock/76',
    '',
    '',
    '/kiti-newadmin/kiti-wallet/api/admin/anchorWithdrawalToUnion/page',
    undefined,
    string,
    string,
    false
  >
>

/**
 * 接口 [后台分页查询-主播提现到公会长交易记录↗](https://yapi.test.4dim.ai/project/76/interface/api/5329) 的 **请求配置**
 *
 * @分类 [AdminAnchorWithdrawalToUnion↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_437)
 * @标签 `AdminAnchorWithdrawalToUnion`
 * @请求头 `POST /kiti-newadmin/kiti-wallet/api/admin/anchorWithdrawalToUnion/page`
 */
const postWithdrawalRecordPageRequestConfig: PostWithdrawalRecordPageRequestConfig =
  {
    mockUrl: mockUrl_0_3_0_0,
    devUrl: devUrl_0_3_0_0,
    prodUrl: prodUrl_0_3_0_0,
    prodPrefix: prodPrefix_0_3_0_0,
    path: '/kiti-newadmin/kiti-wallet/api/admin/anchorWithdrawalToUnion/page',
    method: Method.POST,
    requestBodyType: RequestBodyType.json,
    responseBodyType: ResponseBodyType.json,
    dataKey: dataKey_0_3_0_0,
    paramNames: [],
    queryNames: [],
    requestDataOptional: false
  }

/**
 * 接口 [后台分页查询-主播提现到公会长交易记录↗](https://yapi.test.4dim.ai/project/76/interface/api/5329) 的 **请求函数**
 *
 * @分类 [AdminAnchorWithdrawalToUnion↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_437)
 * @标签 `AdminAnchorWithdrawalToUnion`
 * @请求头 `POST /kiti-newadmin/kiti-wallet/api/admin/anchorWithdrawalToUnion/page`
 */
export const postWithdrawalRecordPage = makeRequest<
  PostWithdrawalRecordPageRequest,
  PostWithdrawalRecordPageResponse,
  PostWithdrawalRecordPageRequestConfig
>(postWithdrawalRecordPageRequestConfig)

/**
 * 接口 [导出-主播提现到公会长交易记录↗](https://yapi.test.4dim.ai/project/76/interface/api/5336) 的 **请求类型**
 *
 * @分类 [AdminAnchorWithdrawalToUnion↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_437)
 * @标签 `AdminAnchorWithdrawalToUnion`
 * @请求头 `POST /kiti-newadmin/kiti-wallet/api/admin/anchorWithdrawalToUnion/export`
 */
/**
 * 后台查询-主播提现到公会长交易记录的过滤条件
 */
export interface PostWithdrawalRecordExportRequest {
  /**
   * 页码，从 1 开始
   */
  pageNo?: number
  /**
   * 每页条数
   */
  pageSize?: number
  /**
   * 主播用户ID（筛选条件：用户id）
   */
  idNum?: number
  /**
   * 提现订单ID（anchor_withdrawal_order.id）
   */
  orderId?: string
  /**
   * 工会昵称（模糊匹配）
   */
  unionName?: string
  /**
   * 工会长用户ID
   */
  unionBossIdNum?: number
  /**
   * 订单状态，可选过滤：0=待处理/待确认，1=提现成功(已收款)，2=代理拒收，3=用户撤回，4=官方撤回，5=系统取消
   */
  status?: number
  /**
   * 申请开始时间（create_time >= applyStartTime）
   */
  applyStartTime?: string
  /**
   * 申请结束时间（create_time <= applyEndTime）
   */
  applyEndTime?: string
}

/**
 * 接口 [导出-主播提现到公会长交易记录↗](https://yapi.test.4dim.ai/project/76/interface/api/5336) 的 **返回类型**
 *
 * @分类 [AdminAnchorWithdrawalToUnion↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_437)
 * @标签 `AdminAnchorWithdrawalToUnion`
 * @请求头 `POST /kiti-newadmin/kiti-wallet/api/admin/anchorWithdrawalToUnion/export`
 */
export type PostWithdrawalRecordExportResponse = any

/**
 * 接口 [导出-主播提现到公会长交易记录↗](https://yapi.test.4dim.ai/project/76/interface/api/5336) 的 **请求配置的类型**
 *
 * @分类 [AdminAnchorWithdrawalToUnion↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_437)
 * @标签 `AdminAnchorWithdrawalToUnion`
 * @请求头 `POST /kiti-newadmin/kiti-wallet/api/admin/anchorWithdrawalToUnion/export`
 */
type PostWithdrawalRecordExportRequestConfig = Readonly<
  RequestConfig<
    'https://yapi.test.4dim.ai/mock/76',
    '',
    '',
    '/kiti-newadmin/kiti-wallet/api/admin/anchorWithdrawalToUnion/export',
    undefined,
    string,
    string,
    false
  >
>

/**
 * 接口 [导出-主播提现到公会长交易记录↗](https://yapi.test.4dim.ai/project/76/interface/api/5336) 的 **请求配置**
 *
 * @分类 [AdminAnchorWithdrawalToUnion↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_437)
 * @标签 `AdminAnchorWithdrawalToUnion`
 * @请求头 `POST /kiti-newadmin/kiti-wallet/api/admin/anchorWithdrawalToUnion/export`
 */
const postWithdrawalRecordExportRequestConfig: PostWithdrawalRecordExportRequestConfig =
  {
    mockUrl: mockUrl_0_3_0_0,
    devUrl: devUrl_0_3_0_0,
    prodUrl: prodUrl_0_3_0_0,
    prodPrefix: prodPrefix_0_3_0_0,
    path: '/kiti-newadmin/kiti-wallet/api/admin/anchorWithdrawalToUnion/export',
    method: Method.POST,
    requestBodyType: RequestBodyType.json,
    responseBodyType: ResponseBodyType.raw,
    dataKey: dataKey_0_3_0_0,
    paramNames: [],
    queryNames: [],
    requestDataOptional: false
  }

/**
 * 接口 [导出-主播提现到公会长交易记录↗](https://yapi.test.4dim.ai/project/76/interface/api/5336) 的 **请求函数**
 *
 * @分类 [AdminAnchorWithdrawalToUnion↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_437)
 * @标签 `AdminAnchorWithdrawalToUnion`
 * @请求头 `POST /kiti-newadmin/kiti-wallet/api/admin/anchorWithdrawalToUnion/export`
 */
export const postWithdrawalRecordExport = makeRequest<
  PostWithdrawalRecordExportRequest,
  PostWithdrawalRecordExportResponse,
  PostWithdrawalRecordExportRequestConfig
>(postWithdrawalRecordExportRequestConfig)

/**
 * 接口 [官方撤回前预览&校验（主播提现到公会长）↗](https://yapi.test.4dim.ai/project/76/interface/api/5357) 的 **请求类型**
 *
 * @分类 [AdminAnchorWithdrawalToUnion↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_437)
 * @标签 `AdminAnchorWithdrawalToUnion`
 * @请求头 `GET /kiti-newadmin/kiti-wallet/api/admin/anchorWithdrawalToUnion/recallPreview`
 */
export interface GetWithdrawalRecordRecallPreviewRequest {
  /**
   * 提现订单ID（anchor_withdrawal_order.id）
   */
  withdrawalId: string
}

/**
 * 接口 [官方撤回前预览&校验（主播提现到公会长）↗](https://yapi.test.4dim.ai/project/76/interface/api/5357) 的 **返回类型**
 *
 * @分类 [AdminAnchorWithdrawalToUnion↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_437)
 * @标签 `AdminAnchorWithdrawalToUnion`
 * @请求头 `GET /kiti-newadmin/kiti-wallet/api/admin/anchorWithdrawalToUnion/recallPreview`
 */
/**
 * 统一返回包装：BaseResponse<AnchorUnionRecallPreviewVo>
 */
export interface GetWithdrawalRecordRecallPreviewResponse {
  /**
   * 主状态码（0 通常表示成功，具体以服务端定义为准）
   */
  resultCode?: number
  /**
   * 子状态码
   */
  subCode?: number
  /**
   * 提示信息；当余额不足或状态不符合时，会返回如“操作失败，该用户积分不足”等文案
   */
  message?: string
  /**
   * 时间戳（毫秒字符串）
   */
  time?: string
  /**
   * 链路追踪ID
   */
  traceId?: string
  /**
   * 官方撤回前预览结果：工会长实时积分、订单撤回积分、撤回后的积分以及是否允许撤回
   */
  result?: {
    /**
     * 工会长用户ID
     */
    unionBossId?: string
    /**
     * 工会长昵称
     */
    unionBossNickname?: string
    /**
     * 工会长UID（idNum）
     */
    unionBossIdNum?: number
    /**
     * 工会长当前可提现积分余额（实时查询 unified wallet）
     */
    currentPoints?: number
    /**
     * 本次提现订单准备撤回的积分
     */
    withdrawalPoints?: number
    /**
     * 撤回后工会长积分余额 = currentPoints - withdrawalPoints
     */
    afterRecallPoints?: number
    /**
     * 是否允许撤回：afterRecallPoints >= 0 为 true，否则 false
     */
    canRecall?: boolean
  }
}

/**
 * 接口 [官方撤回前预览&校验（主播提现到公会长）↗](https://yapi.test.4dim.ai/project/76/interface/api/5357) 的 **请求配置的类型**
 *
 * @分类 [AdminAnchorWithdrawalToUnion↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_437)
 * @标签 `AdminAnchorWithdrawalToUnion`
 * @请求头 `GET /kiti-newadmin/kiti-wallet/api/admin/anchorWithdrawalToUnion/recallPreview`
 */
type GetWithdrawalRecordRecallPreviewRequestConfig = Readonly<
  RequestConfig<
    'https://yapi.test.4dim.ai/mock/76',
    '',
    '',
    '/kiti-newadmin/kiti-wallet/api/admin/anchorWithdrawalToUnion/recallPreview',
    undefined,
    string,
    'withdrawalId',
    false
  >
>

/**
 * 接口 [官方撤回前预览&校验（主播提现到公会长）↗](https://yapi.test.4dim.ai/project/76/interface/api/5357) 的 **请求配置**
 *
 * @分类 [AdminAnchorWithdrawalToUnion↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_437)
 * @标签 `AdminAnchorWithdrawalToUnion`
 * @请求头 `GET /kiti-newadmin/kiti-wallet/api/admin/anchorWithdrawalToUnion/recallPreview`
 */
const getWithdrawalRecordRecallPreviewRequestConfig: GetWithdrawalRecordRecallPreviewRequestConfig =
  {
    mockUrl: mockUrl_0_3_0_0,
    devUrl: devUrl_0_3_0_0,
    prodUrl: prodUrl_0_3_0_0,
    prodPrefix: prodPrefix_0_3_0_0,
    path: '/kiti-newadmin/kiti-wallet/api/admin/anchorWithdrawalToUnion/recallPreview',
    method: Method.GET,
    requestBodyType: RequestBodyType.query,
    responseBodyType: ResponseBodyType.json,
    dataKey: dataKey_0_3_0_0,
    paramNames: [],
    queryNames: ['withdrawalId'],
    requestDataOptional: false
  }

/**
 * 接口 [官方撤回前预览&校验（主播提现到公会长）↗](https://yapi.test.4dim.ai/project/76/interface/api/5357) 的 **请求函数**
 *
 * @分类 [AdminAnchorWithdrawalToUnion↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_437)
 * @标签 `AdminAnchorWithdrawalToUnion`
 * @请求头 `GET /kiti-newadmin/kiti-wallet/api/admin/anchorWithdrawalToUnion/recallPreview`
 */
export const getWithdrawalRecordRecallPreview = makeRequest<
  GetWithdrawalRecordRecallPreviewRequest,
  GetWithdrawalRecordRecallPreviewResponse,
  GetWithdrawalRecordRecallPreviewRequestConfig
>(getWithdrawalRecordRecallPreviewRequestConfig)

/**
 * 接口 [官方执行撤回一笔主播提现到公会长交易↗](https://yapi.test.4dim.ai/project/76/interface/api/5364) 的 **请求类型**
 *
 * @分类 [AdminAnchorWithdrawalToUnion↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_437)
 * @标签 `AdminAnchorWithdrawalToUnion`
 * @请求头 `GET /kiti-newadmin/kiti-wallet/api/admin/anchorWithdrawalToUnion/officialRecall`
 */
export interface GetWithdrawalRecordOfficialRecallRequest {
  /**
   * 提现订单ID（anchor_withdrawal_order.id）
   */
  withdrawalId: string
}

/**
 * 接口 [官方执行撤回一笔主播提现到公会长交易↗](https://yapi.test.4dim.ai/project/76/interface/api/5364) 的 **返回类型**
 *
 * @分类 [AdminAnchorWithdrawalToUnion↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_437)
 * @标签 `AdminAnchorWithdrawalToUnion`
 * @请求头 `GET /kiti-newadmin/kiti-wallet/api/admin/anchorWithdrawalToUnion/officialRecall`
 */
/**
 * 统一返回包装：BaseResponse<Boolean>
 */
export interface GetWithdrawalRecordOfficialRecallResponse {
  resultCode?: number
  subCode?: number
  /**
   * 当工会长积分不足时，这里会返回："操作失败，该用户积分不足"
   */
  message?: string
  time?: string
  traceId?: string
  /**
   * 撤回是否成功；失败时通常为 false
   */
  result?: boolean
}

/**
 * 接口 [官方执行撤回一笔主播提现到公会长交易↗](https://yapi.test.4dim.ai/project/76/interface/api/5364) 的 **请求配置的类型**
 *
 * @分类 [AdminAnchorWithdrawalToUnion↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_437)
 * @标签 `AdminAnchorWithdrawalToUnion`
 * @请求头 `GET /kiti-newadmin/kiti-wallet/api/admin/anchorWithdrawalToUnion/officialRecall`
 */
type GetWithdrawalRecordOfficialRecallRequestConfig = Readonly<
  RequestConfig<
    'https://yapi.test.4dim.ai/mock/76',
    '',
    '',
    '/kiti-newadmin/kiti-wallet/api/admin/anchorWithdrawalToUnion/officialRecall',
    undefined,
    string,
    'withdrawalId',
    false
  >
>

/**
 * 接口 [官方执行撤回一笔主播提现到公会长交易↗](https://yapi.test.4dim.ai/project/76/interface/api/5364) 的 **请求配置**
 *
 * @分类 [AdminAnchorWithdrawalToUnion↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_437)
 * @标签 `AdminAnchorWithdrawalToUnion`
 * @请求头 `GET /kiti-newadmin/kiti-wallet/api/admin/anchorWithdrawalToUnion/officialRecall`
 */
const getWithdrawalRecordOfficialRecallRequestConfig: GetWithdrawalRecordOfficialRecallRequestConfig =
  {
    mockUrl: mockUrl_0_3_0_0,
    devUrl: devUrl_0_3_0_0,
    prodUrl: prodUrl_0_3_0_0,
    prodPrefix: prodPrefix_0_3_0_0,
    path: '/kiti-newadmin/kiti-wallet/api/admin/anchorWithdrawalToUnion/officialRecall',
    method: Method.GET,
    requestBodyType: RequestBodyType.query,
    responseBodyType: ResponseBodyType.json,
    dataKey: dataKey_0_3_0_0,
    paramNames: [],
    queryNames: ['withdrawalId'],
    requestDataOptional: false
  }

/**
 * 接口 [官方执行撤回一笔主播提现到公会长交易↗](https://yapi.test.4dim.ai/project/76/interface/api/5364) 的 **请求函数**
 *
 * @分类 [AdminAnchorWithdrawalToUnion↗](https://yapi.test.4dim.ai/project/76/interface/api/cat_437)
 * @标签 `AdminAnchorWithdrawalToUnion`
 * @请求头 `GET /kiti-newadmin/kiti-wallet/api/admin/anchorWithdrawalToUnion/officialRecall`
 */
export const getWithdrawalRecordOfficialRecall = makeRequest<
  GetWithdrawalRecordOfficialRecallRequest,
  GetWithdrawalRecordOfficialRecallResponse,
  GetWithdrawalRecordOfficialRecallRequestConfig
>(getWithdrawalRecordOfficialRecallRequestConfig)

/* prettier-ignore-end */
