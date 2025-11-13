export interface GoldRecordFilterList {
  nickName: string
  realName: string
  mobile: string
  idNum: string
  sign: string
  time: any[]
  getType: string
}

export interface GoldRecordApiParams {
  nickName?: string
  realName?: string
  mobile?: string
  idNum?: string
  sign?: string
  getType?: string
  startTime?: string
  endTime?: string
  pageNo?: number
  pageSize?: number
}
