import {
  DressTagTypeEnum,
  DressTypeEnum,
  MedalShapeTypeEnum,
  UseFlagEnum
} from './types'
import { ElTag } from 'element-plus'
import { h } from 'vue'
import { optionArrayToMap } from '@kiti/utils'
import { t } from '@/plugins/i18n'

export const getDressTagTypeOptions = () => [
  {
    label: t('dressUp.list.tagTypes.honorLevel'),
    value: DressTagTypeEnum.HONOR_LEVEL
  },
  {
    label: t('dressUp.list.tagTypes.svip'),
    value: DressTagTypeEnum.SVIP
  },
  {
    label: t('dressUp.list.tagTypes.rank'),
    value: DressTagTypeEnum.RANK
  },
  {
    label: t('dressUp.list.tagTypes.firstCharge'),
    value: DressTagTypeEnum.FIRST_CHARGE
  },
  {
    label: t('dressUp.list.tagTypes.family'),
    value: DressTagTypeEnum.FAMILY
  },
  {
    label: t('dressUp.list.tagTypes.other'),
    value: DressTagTypeEnum.OTHER
  }
]

export const getDressTypeOptions = () => [
  {
    label: t('dressUp.list.types.vehicle'),
    value: DressTypeEnum.VEHICLE
  },
  {
    label: t('dressUp.list.types.chatBubble'),
    value: DressTypeEnum.CHAT_BUBBLE
  },
  {
    label: t('dressUp.list.types.medal'),
    value: DressTypeEnum.MEDAL
  },
  {
    label: t('dressUp.list.types.avatarFrame'),
    value: DressTypeEnum.AVATAR_FRAME
  },
  {
    label: t('dressUp.list.types.entranceBanner'),
    value: DressTypeEnum.ENTRANCE_BANNER
  },
  {
    label: t('dressUp.list.types.roomBackground'),
    value: DressTypeEnum.ROOM_BACKGROUND
  },
  {
    label: t('dressUp.list.types.liveRoomBorder'),
    value: DressTypeEnum.LIVEROOM_BORDER
  },
  {
    label: t('dressUp.list.types.videoBorder'),
    value: DressTypeEnum.VIDEO_BORDER
  }
]

export const getMedalShapeTypeOptions = () => [
  {
    label: t('dressUp.list.medalShapeTypes.square'),
    value: MedalShapeTypeEnum.SQUARE
  },
  {
    label: t('dressUp.list.medalShapeTypes.rectangle'),
    value: MedalShapeTypeEnum.RECTANGLE
  }
]

export const getUseFlagOptions = () => [
  {
    label: t('status.enabled'),
    value: UseFlagEnum.ENABLE
  },
  {
    label: t('status.disabled'),
    value: UseFlagEnum.DISABLE
  }
]

export const getSearchColumns = (): SearchColumns => [
  {
    label: t('dressUp.list.id'),
    prop: 'dressId'
  },
  {
    label: t('dressUp.list.dressName'),
    prop: 'dressNameLike'
  },
  {
    label: t('dressUp.list.dressTagType'),
    prop: 'dressTagType',
    valueType: 'select',
    options: getDressTagTypeOptions()
  },
  {
    label: t('dressUp.list.dressType'),
    prop: 'dressType',
    valueType: 'select',
    options: getDressTypeOptions()
  },
  {
    label: t('dressUp.list.useFlag'),
    prop: 'useFlag',
    valueType: 'select',
    options: getUseFlagOptions()
  }
]

export const getTableColumns = (): TableColumnList => [
  {
    type: 'index',
    label: '#',
    width: 80,
    fixed: 'left'
  },
  {
    label: t('dressUp.list.id'),
    prop: 'dressId'
  },
  {
    label: t('dressUp.list.dressName'),
    prop: 'dressName',
    minWidth: 120
  },
  {
    label: t('dressUp.list.dressType'),
    prop: 'dressType',
    formatter: row => {
      const dressTypeMap = optionArrayToMap(getDressTypeOptions())

      return dressTypeMap[row.dressType] || '-'
    }
  },
  {
    label: t('dressUp.list.preview'),
    prop: 'dressImg',
    slot: 'preview'
  },
  {
    label: t('dressUp.list.dressTagType'),
    prop: 'dressTagType',
    formatter: row => {
      const dressTagTypeMap = optionArrayToMap(getDressTagTypeOptions())

      return dressTagTypeMap[row.dressTagType] || '-'
    }
  },
  {
    label: t('dressUp.list.useFlag'),
    prop: 'useFlag',
    cellRenderer: ({ row }) =>
      h(
        ElTag,
        { type: row.useFlag === UseFlagEnum.ENABLE ? 'success' : 'danger' },
        {
          default: () =>
            row.useFlag === UseFlagEnum.ENABLE
              ? t('status.enabled')
              : t('status.disabled')
        }
      )
  },
  {
    label: t('dressUp.list.remark'),
    prop: 'remark',
    minWidth: 120
  },
  {
    label: t('common.operate'),
    prop: 'operation',
    slot: 'operation',
    fixed: 'right',
    minWidth: 100
  }
]
