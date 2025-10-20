export interface EquipmentListFilter {
  nickname: string
  idNum: number
  loginClient: string
  digitalUnionDeviceId: string
  clientStatus: string
}

export interface EditUserType {
  clientStatus: string
  loginClient: string
  idNum: number
}
