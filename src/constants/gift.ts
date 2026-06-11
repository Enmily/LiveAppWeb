import { COUNTRY_OPTIONS, REGIONS, RegionEnum } from '@/constants/common'

const RUS_COUNTRY_VALUE_LIST =
  COUNTRY_OPTIONS.find(item => item.value === 'RUS')?.children?.map(
    x => x.value
  ) || []

const COUNTRY_VALUE_LIST = [
  // 排除中东 ME
  'SA',
  'AE',
  'KW',
  'IQ',
  'QA',
  'EG',
  'BH',
  'YE',
  'OM',
  'JO',
  'SY',
  'LB',
  'LY',
  'TN',
  'DZ',
  'MA',
  'SD',
  'MR',
  'SO',
  'DJ',
  'KM',
  'PS',
  'IR',
  'IL',
  ...RUS_COUNTRY_VALUE_LIST,
  'TR',
  'OTHER',
  'ALL'
]

const FILTER_LANG_OPTIONS = [
  { label: '英语 EN', value: 'EN' },
  ...REGIONS,
  { label: '简体中文 CN', value: RegionEnum.CN }
]

const GIFT_TYPE_OPTIONS = [{ label: '普通礼物', value: 0 }]
const GIFT_BUS_TYPE_OPTIONS = [
  {
    label: '普通礼物',
    value: 0
  },
  {
    label: '专属礼物',
    value: 4
  },
  {
    label: '幸运礼物',
    value: 1
  },
  {
    label: '礼物包裹',
    value: 5
  },
  {
    label: '全站礼物',
    value: 6
  },
  {
    label: '定制礼物',
    value: 7
  },
  {
    label: '贴脸礼物',
    value: 8
  }
]

const GIFT_EXCLUSIVE_TYPE_OPTIONS = [
  {
    label: '用户荣誉等级',
    value: 1
  },
  {
    label: 'SVIP 等级',
    value: 2
  }
]

const ROOM_TYPE_OPTIONS = [
  {
    label: 'all',
    value: 0
  },
  {
    label: '单人直播间',
    value: 1
  },
  {
    label: '多人视频房',
    value: 2
  },
  {
    label: '多人语音房',
    value: 3
  }
]

export {
  COUNTRY_VALUE_LIST,
  FILTER_LANG_OPTIONS,
  GIFT_TYPE_OPTIONS,
  GIFT_EXCLUSIVE_TYPE_OPTIONS,
  GIFT_BUS_TYPE_OPTIONS,
  ROOM_TYPE_OPTIONS
}
