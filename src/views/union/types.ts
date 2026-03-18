// 工会相关类型定义
import type { Sex } from '@/constants/common'
import type { UnionStatusEnum } from '@/views/union/constants'

// 工会对象接口
export interface Union {
  /** 工会ID */
  id: string
  /** 用户ID */
  userId: string
  /** 用户编号 */
  idNum: number
  /** 工会名称 */
  name: string
  /** 性别 (0: 女, 1: 男) */
  sex: Sex
  /** 创建时间 */
  createTime: string
  /** 更新时间 */
  updateTime: string
  /** 创建者 */
  createBy: string
  /** 更新者 */
  updateBy: string
  /** 备注 */
  remark: string
  /** 状态 (0: 正常, 1: 已冻结, 2: 已删除) */
  status: UnionStatusEnum
  /** 用户昵称 */
  nickname: string
  /** 头像URL */
  avatar: string
  /** 国家码 */
  shortCountryCode: string
}

// 工会查询参数接口
export interface UnionQueryParams {
  /** 用户编号 */
  idNum?: number
  /** 工会名称 */
  name?: string
  /** 状态 */
  status?: UnionStatusEnum
  /** 区域 */
  region?: string
  /** 页码 */
  pageNum?: number
  /** 每页数量 */
  pageSize?: number
}

// 工会列表响应接口
export interface UnionListResponse {
  /** 数据列表 */
  records: Union[]
  /** 总数 */
  total: number
  /** 当前页 */
  current: number
  /** 每页数量 */
  size: number
}

// 工会表单数据接口
export interface UnionFormData {
  /** 工会ID (编辑时使用) */
  id?: string
  /** 工会ID (编辑时传递给后端) */
  unionId?: string
  /** 用户ID */
  userId: string
  /** 工会名称 */
  name: string
  /** 性别 */
  sex?: Sex
  /** 国家码 */
  shortCountryCode: string
  /** 状态 */
  status?: UnionStatusEnum
  /** 备注 */
  remark?: string
}
