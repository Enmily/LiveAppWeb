export interface filterType {
  idNum?: number
  nickname?: string
  reviewStatus: string
}

export interface EditAnchorAuditType {
  idNum: string
  nickname: string
  userId: string
  unionName: string
  videoUrl: string
  qualityStatus: string
  simpleReviewRemark?: string
}
