export interface AddGoldMerchantBillFilter {
  sign: string
  gold: number
  title: string
  merchantBuyGoldType: number
}

export interface GoldMerchantSearchBillFilter {
  idNum: number
  nickname: string
  sign: string
  billType: number
  fromNickName: string
  time: Date[]
}

export interface GoldMerchantTransRecordFilter {
  idNum?: number
  nickName?: string
  getType?: number
  createTimeRange?: string[]
}

export interface MerchantListTableRow {
  id: string
  userId: string
  idNum: number
  nickname: string
  lastLoginTime: string
  goldBalance: number
  status: number
  merchantType: number
  parentId: string
  parentNickname: string
}
