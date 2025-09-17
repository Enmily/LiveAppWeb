export interface AddAccountBillFilter {
  sign: string
  scoreType: number
  changeGoldBean: number
  title: string
}

export interface AccountSearchBillFilter {
  idNum: number
  nickName: string
  sign: string
  billType: number
  sourceNickName: string
  time: Date[]
}
