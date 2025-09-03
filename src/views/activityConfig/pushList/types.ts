export interface PushListFilter {
  sendTime: Date[]
  jumpType: string
  status: string
  sendCountry: string[]
}

export interface PushOperationType {
  pushTitle: string
  pushContent: string
  pushImage: string
  packageUrl: {
    name: string
    url: string
  }[]
  jumpLink: string
  jumpType: number
  sendTime: Date
  sendCountry: string[]
}

export interface PostPushOperationType {
  pushTitle: string
  pushContent: string
  pushImage: string
  packageUrl: string
  jumpLink: string
  jumpType: number
  sendTime: Date
  sendCountry: string[]
}
