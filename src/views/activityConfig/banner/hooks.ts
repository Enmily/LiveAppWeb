import {
  EffectiveRegionEnum,
  JumpTypeEnum,
  type ListItem,
  StatusEnum
} from './types'
import { ElTag } from 'element-plus'
import { h } from 'vue'
import { optionArrayToMap } from '@kiti/utils'
import { t } from '@/plugins/i18n'

export function useBanner() {
  /** 状态选项 */
  const statusOptions = [
    {
      label: t('status.disabled'),
      value: StatusEnum.DISABLED
    },
    {
      label: t('status.enabled'),
      value: StatusEnum.ENABLED
    }
  ]

  /** 生效区域选项 */
  const regionOptions = [
    {
      label: t('banner.region.all'),
      value: EffectiveRegionEnum.ALL
    },
    {
      label: t('banner.region.ar'),
      value: EffectiveRegionEnum.AR
    },
    {
      label: t('banner.region.tr'),
      value: EffectiveRegionEnum.TR
    },
    {
      label: t('banner.region.ru'),
      value: EffectiveRegionEnum.RU
    },
    {
      label: t('banner.region.other'),
      value: EffectiveRegionEnum.OTHER
    }
  ]

  /** 跳转类型选项 */
  const jumpTypeOptions = [
    {
      label: t('banner.jumpTypeValue.starBattle'),
      value: JumpTypeEnum.STAR_BATTLE
    },
    {
      label: t('banner.jumpTypeValue.bannedList'),
      value: JumpTypeEnum.BANNED_LIST
    },
    {
      label: t('banner.jumpTypeValue.fraudAlert'),
      value: JumpTypeEnum.FRAUD_ALERT
    },
    {
      label: t('banner.jumpTypeValue.imageTextDetail'),
      value: JumpTypeEnum.IMAGE_TEXT_DETAIL
    },
    {
      label: t('banner.jumpTypeValue.streamerRoom'),
      value: JumpTypeEnum.STREAMER_ROOM
    },
    {
      label: t('banner.jumpTypeValue.liveWeeklyPoints'),
      value: JumpTypeEnum.LIVE_WEEKLY_POINTS
    },
    {
      label: t('banner.jumpTypeValue.wealthRanking'),
      value: JumpTypeEnum.WEALTH_RANKING
    },
    {
      label: t('banner.jumpTypeValue.liveDailyRanking'),
      value: JumpTypeEnum.LIVE_DAILY_RANKING
    },
    {
      label: t('banner.jumpTypeValue.svipBenefits'),
      value: JumpTypeEnum.SVIP_BENEFITS
    },
    {
      label: t('banner.jumpTypeValue.liveBroadcastAgreement'),
      value: JumpTypeEnum.LIVE_BROADCAST_AGREEMENT
    },
    {
      label: t('banner.jumpTypeValue.gameWeeklyRanking'),
      value: JumpTypeEnum.GAME_WEEKLY_RANKING
    },
    {
      label: t('banner.jumpTypeValue.gameDailyRanking'),
      value: JumpTypeEnum.GAME_DAILY_RANKING
    },
    {
      label: t('banner.jumpTypeValue.liveGiftWeekly'),
      value: JumpTypeEnum.LIVE_GIFT_WEEKLY
    },
    {
      label: t('banner.jumpTypeValue.liveGiftDaily'),
      value: JumpTypeEnum.LIVE_GIFT_DAILY
    },
    {
      label: t('banner.jumpTypeValue.ramadanGiftWeekly'),
      value: JumpTypeEnum.RAMADAN_GIFT_WEEKLY
    },
    {
      label: t('banner.jumpTypeValue.rechargeWeekly'),
      value: JumpTypeEnum.RECHARGE_WEEKLY
    },
    {
      label: t('banner.jumpTypeValue.actionBanner'),
      value: JumpTypeEnum.ACTION_BANNER
    },
    {
      label: t('banner.jumpTypeValue.personalAction'),
      value: JumpTypeEnum.PERSONAL_ACTION
    }
  ]

  const searchColumns: SearchColumns = [
    {
      label: t('common.title'),
      prop: 'title'
    },
    {
      label: t('banner.effectiveRegion'),
      prop: 'lang',
      valueType: 'select',
      options: regionOptions
    }
    /** 暂时注释，后续让服务端支持 */
    // {
    //   label: t('banner.jumpType'),
    //   prop: 'linkType',
    //   valueType: 'select',
    //   options: jumpTypeOptions()
    // },
    // {
    //   label: t('common.status'),
    //   prop: 'status',
    //   valueType: 'select',
    //   options: statusOptions()
    // }
  ]

  const tableColumns: TableColumnList = [
    {
      type: 'index',
      label: '#',
      width: 60,
      fixed: 'left'
    },
    {
      label: t('common.title'),
      prop: 'title',
      minWidth: 150,
      fixed: 'left'
    },
    {
      label: t('banner.effectiveRegion'),
      prop: 'lang',
      width: 100,
      formatter: (row: ListItem) => {
        const regionMap = optionArrayToMap(regionOptions)

        return regionMap[row.lang] || '-'
      }
    },
    {
      label: t('banner.jumpType'),
      prop: 'linkType',
      minWidth: 120,
      formatter: (row: ListItem) => {
        const typeMap = optionArrayToMap(jumpTypeOptions)

        return typeMap[row.linkType] || '-'
      }
    },
    {
      label: t('banner.jumpAddress'),
      prop: 'link',
      minWidth: 180
    },
    {
      label: t('banner.image'),
      prop: 'imgUrl',
      width: 100,
      slot: 'image'
    },
    {
      label: t('common.status'),
      prop: 'status',
      width: 100,
      cellRenderer: ({ row }) => {
        const statusMap = optionArrayToMap(statusOptions)
        const status = statusMap[row.useFlag]

        return h(
          ElTag,
          {
            type: row.useFlag === StatusEnum.ENABLED ? 'success' : 'danger'
          },
          {
            default: () => status
          }
        )
      }
    },
    {
      label: t('banner.isFullScreen'),
      prop: 'isFullScreen',
      width: 100,
      formatter: (row: ListItem) =>
        row.isFullScreen ? t('common.yes') : t('common.no')
    },
    {
      label: t('banner.isInnerBrowser'),
      prop: 'isInnerBrowser',
      width: 90,
      formatter: (row: ListItem) =>
        row.isInnerBrowser ? t('common.yes') : t('common.no')
    },
    {
      label: t('banner.sort'),
      prop: 'sort',
      width: 80
    },
    {
      label: t('common.createTime'),
      prop: 'createTime',
      width: 160
    },
    {
      label: t('common.operate'),
      fixed: 'right',
      width: 100,
      slot: 'operation'
    }
  ]

  return {
    statusOptions,
    regionOptions,
    jumpTypeOptions,
    searchColumns,
    tableColumns
  }
}
