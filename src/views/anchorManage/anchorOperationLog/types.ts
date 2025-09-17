export interface AnchorOperationLogFilter {
  operator: string
  idNum: number
  operationDate: string
}
export interface AnchorOperationLogInfo {
  id: string
  userId: string
  idNum: number
  createTime: string
  createBy: string
  beforeStatus: number
  afterStatus: number
  action: string
  handelType: number
}
