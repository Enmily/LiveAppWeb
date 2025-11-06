export interface ListFilter {
  anchorIdNum: number
  areaCode: string
  productId: string
  status: number
}

export type EffectCycle = 0 | -1

export interface EditParamsType {
  id?: string
  anchorIdNum: string
  areaCode: string
  productId: string
  effectCycle: EffectCycle
}
