export interface AddAccountBillFilter {
  sign: string
  scoreType: number
  changeGoldBean: number
  title: string
}

export interface AccountSearchBillFilter {
  idNum: number
  nickname: string
  sign: string
  billType: number
  fromNickName: string
  time: Date[]
}
