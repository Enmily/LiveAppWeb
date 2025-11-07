// 主播终审列表接口参数
export interface AnchorQualityReviewParams {
  pageNo?: number
  pageSize?: number
  nickname: string
  idNum: number | string
  regionCode: string
  unionName: string
  timeRanger: Date[]
  reviewStatus: string
  qualityStatus: string
  selections?: string
}

// 批量修改结果项类型
export interface BatchResultItem {
  anchorId: string
  message?: string
  oldLevel?: string
  newCommissionStatus?: string
  newLevel?: string
  unionBossId?: string
}

// 批量修改结果类型
export interface BatchResult {
  success: BatchResultItem[]
  fail: BatchResultItem[]
}

// 行数据类型
export interface RowData {
  id?: string | number
  nickname?: string
  idNum?: string | number
  unionName?: string
  videoUrl?: string
  qualityStatus?: number
  primaryReviewLevel?: number
  simpleReviewRemark?: string
}

// 定义组件属性
export interface Props {
  visible: boolean
  title?: string
  rowData?: RowData
  qualityStatusOptions?: { value: string; label: string }[]
}

// 定义组件事件
export interface Emits {
  (e: 'update:visible', value: boolean): void
  (e: 'success'): void
}
// 表单数据类型
export interface FormData {
  nickname: string
  idNum: string
  unionName: string
  videoUrl: string
  qualityStatus: string
  simpleReviewRemark?: string
}

// 审核提交参数类型
export interface ApproveSuperParams {
  id?: string | number
  nickname: string
  idNum: string | number
  unionName: string
  videoUrl?: string
  qualityStatus?: string
  primaryReviewLevel?: number
}
