export interface FilterType {
  feedbackType?: number
  handleFlag?: string
  time?: string
  content?: string
}

export interface EditParamsType {
  feedbackType: string
  content: string
  contactWay: string
  handleTime: string
  handleFlag: number
  handleContent: string
  idNum?: string
}
