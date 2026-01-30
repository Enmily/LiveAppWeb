import { EffectiveTypeEnum, StatusEnum, TypeEnum } from './types'
import { DressTypeEnum } from '../list/types'
import { GiftPackageType } from '@/views/gift/packageConfig/config'
import { optionArrayToMap } from '@kiti/utils'
import { t } from '@/plugins/i18n'

export const getTypeOptions = () => [
  { label: t('dressUp.distribution.types.dressUp'), value: TypeEnum.DRESSUP },
  { label: t('dressUp.distribution.types.gift'), value: TypeEnum.GIFT }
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

export const getEffectiveTypeOptions = () => [
  {
    label: t('dressUp.distribution.effectiveType.permanent'),
    value: EffectiveTypeEnum.PERMANENT
  },
  {
    label: t('dressUp.distribution.effectiveType.duration'),
    value: EffectiveTypeEnum.DURATION
  }
]

export const getGiftTypeOptions = () => [
  {
    label: t('gift.packageConfig.list.types.free'),
    value: GiftPackageType.FREE
  },
  {
    label: t('gift.packageConfig.list.types.paid'),
    value: GiftPackageType.PAID
  }
]

export const getStatusOptions = () => [
  {
    label: t('dressUp.distribution.status.granted'),
    value: StatusEnum.GRANTED
  },
  {
    label: t('dressUp.distribution.status.revoked'),
    value: StatusEnum.REVOKED
  }
]

export const getSearchColumns = (type?: TypeEnum): SearchColumns => [
  {
    label: t('dressUp.distribution.type'),
    prop: 'req.type',
    valueType: 'select',
    options: getTypeOptions()
  },
  {
    label: t('dressUp.distribution.itemType'),
    prop: 'req.itemType',
    valueType: 'select',
    options:
      type === TypeEnum.GIFT ? getGiftTypeOptions() : getDressTypeOptions(),
    fieldProps: {
      disabled: type === undefined
    }
  },
  {
    label: t('dressUp.distribution.itemId'),
    prop: 'req.itemId'
  },
  {
    label: t('dressUp.distribution.itemName'),
    prop: 'req.itemNameLike'
  },
  {
    label: t('dressUp.distribution.target'),
    prop: 'req.target'
  },
  {
    label: t('common.status'),
    prop: 'req.status',
    valueType: 'select',
    options: getStatusOptions()
  },
  {
    label: t('common.createTime'),
    prop: 'req.createTimeRange',
    valueType: 'date-picker',
    fieldProps: {
      type: 'daterange',
      valueFormat: 'YYYY-MM-DD HH:mm:ss'
    }
  },
  {
    label: t('common.operator'),
    prop: 'req.createBy'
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
    label: t('dressUp.distribution.id'),
    prop: 'id',
    width: 120
  },
  {
    label: t('dressUp.distribution.type'),
    prop: 'type',
    formatter: row => {
      const typeMap = optionArrayToMap(getTypeOptions())

      return typeMap[row.type] || '-'
    }
  },
  {
    label: t('dressUp.distribution.itemType'),
    prop: 'itemType',
    width: 100,
    formatter: row => {
      const dressTypeMap = optionArrayToMap(getDressTypeOptions())
      const giftTypeMap = optionArrayToMap(getGiftTypeOptions())

      return row.type === TypeEnum.DRESSUP
        ? dressTypeMap[row.itemType] || '-'
        : giftTypeMap[row.itemType] || '-'
    }
  },
  {
    label: t('dressUp.distribution.itemId'),
    prop: 'itemId'
  },
  {
    label: t('dressUp.distribution.itemName'),
    prop: 'itemName',
    minWidth: 120
  },
  {
    label: t('dressUp.distribution.itemContent'),
    prop: 'itemContent',
    minWidth: 120,
    slot: 'content'
  },
  {
    label: t('dressUp.distribution.target'),
    prop: 'target',
    width: 100
  },
  {
    label: t('dressUp.distribution.effectiveType.label'),
    prop: 'effectiveType',
    width: 100,
    formatter: row => {
      const effectiveTypeMap = optionArrayToMap(getEffectiveTypeOptions())

      return effectiveTypeMap[row.effectiveType] || '-'
    }
  },
  {
    label: t('dressUp.distribution.effectiveDays'),
    prop: 'effectiveDays',
    width: 100,
    formatter: row =>
      row.effectiveType === EffectiveTypeEnum.PERMANENT
        ? '-'
        : row.effectiveDays
  },
  {
    label: t('dressUp.distribution.itemNum'),
    prop: 'itemNum'
  },
  {
    label: t('common.status'),
    prop: 'status',
    formatter: row => {
      const statusMap = optionArrayToMap(getStatusOptions())

      return statusMap[row.status] || '-'
    }
  },
  {
    label: t('common.createTime'),
    prop: 'createTime',
    width: 120
  },
  {
    label: t('dressUp.distribution.createBy'),
    prop: 'createBy'
  },
  {
    label: t('common.operate'),
    width: 100,
    slot: 'operation'
  }
]
