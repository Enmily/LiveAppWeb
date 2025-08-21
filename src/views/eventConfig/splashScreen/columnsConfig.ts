import {
  EffectiveRegionEnum,
  SplashScreenJumpTypeEnum,
  type SplashScreenListItem,
  SplashScreenStatusEnum
} from './types'
import { ElTag } from 'element-plus'
import { h } from 'vue'
import { optionArrayToMap } from '@/utils/common'
import { t } from '@/plugins/i18n'

// 状态选项
export const statusOptions = () => [
  {
    label: t('status.disabled'),
    value: SplashScreenStatusEnum.DISABLED
  },
  {
    label: t('status.enabled'),
    value: SplashScreenStatusEnum.ENABLED
  }
]

// 生效区域选项
export const regionOptions = () => [
  {
    label: t('eventConfig.splashScreen.region.all'),
    value: EffectiveRegionEnum.ALL
  },
  {
    label: t('eventConfig.splashScreen.region.ar'),
    value: EffectiveRegionEnum.AR
  },
  {
    label: t('eventConfig.splashScreen.region.tr'),
    value: EffectiveRegionEnum.TR
  },
  {
    label: t('eventConfig.splashScreen.region.other'),
    value: EffectiveRegionEnum.OTHER
  }
]

// 跳转类型选项
export const jumpTypeOptions = () => [
  {
    label: t('eventConfig.splashScreen.jumpTypeValue.starBattle'),
    value: SplashScreenJumpTypeEnum.STAR_BATTLE
  },
  {
    label: t('eventConfig.splashScreen.jumpTypeValue.bannedList'),
    value: SplashScreenJumpTypeEnum.BANNED_LIST
  },
  {
    label: t('eventConfig.splashScreen.jumpTypeValue.fraudAlert'),
    value: SplashScreenJumpTypeEnum.FRAUD_ALERT
  },
  {
    label: t('eventConfig.splashScreen.jumpTypeValue.imageTextDetail'),
    value: SplashScreenJumpTypeEnum.IMAGE_TEXT_DETAIL
  },
  {
    label: t('eventConfig.splashScreen.jumpTypeValue.streamerRoom'),
    value: SplashScreenJumpTypeEnum.STREAMER_ROOM
  },
  {
    label: t('eventConfig.splashScreen.jumpTypeValue.liveWeeklyPoints'),
    value: SplashScreenJumpTypeEnum.LIVE_WEEKLY_POINTS
  },
  {
    label: t('eventConfig.splashScreen.jumpTypeValue.wealthRanking'),
    value: SplashScreenJumpTypeEnum.WEALTH_RANKING
  },
  {
    label: t('eventConfig.splashScreen.jumpTypeValue.liveDailyRanking'),
    value: SplashScreenJumpTypeEnum.LIVE_DAILY_RANKING
  },
  {
    label: t('eventConfig.splashScreen.jumpTypeValue.svipBenefits'),
    value: SplashScreenJumpTypeEnum.SVIP_BENEFITS
  },
  {
    label: t('eventConfig.splashScreen.jumpTypeValue.liveBroadcastAgreement'),
    value: SplashScreenJumpTypeEnum.LIVE_BROADCAST_AGREEMENT
  },
  {
    label: t('eventConfig.splashScreen.jumpTypeValue.gameWeeklyRanking'),
    value: SplashScreenJumpTypeEnum.GAME_WEEKLY_RANKING
  },
  {
    label: t('eventConfig.splashScreen.jumpTypeValue.gameDailyRanking'),
    value: SplashScreenJumpTypeEnum.GAME_DAILY_RANKING
  },
  {
    label: t('eventConfig.splashScreen.jumpTypeValue.liveGiftWeekly'),
    value: SplashScreenJumpTypeEnum.LIVE_GIFT_WEEKLY
  },
  {
    label: t('eventConfig.splashScreen.jumpTypeValue.liveGiftDaily'),
    value: SplashScreenJumpTypeEnum.LIVE_GIFT_DAILY
  },
  {
    label: t('eventConfig.splashScreen.jumpTypeValue.ramadanGiftWeekly'),
    value: SplashScreenJumpTypeEnum.RAMADAN_GIFT_WEEKLY
  },
  {
    label: t('eventConfig.splashScreen.jumpTypeValue.rechargeWeekly'),
    value: SplashScreenJumpTypeEnum.RECHARGE_WEEKLY
  },
  {
    label: t('eventConfig.splashScreen.jumpTypeValue.actionBanner'),
    value: SplashScreenJumpTypeEnum.ACTION_BANNER
  }
]

export const getSearchColumns = (): SearchColumns => [
  {
    label: t('common.title'),
    prop: 'title'
  },
  {
    label: t('eventConfig.splashScreen.effectiveRegion'),
    prop: 'lang',
    valueType: 'select',
    options: regionOptions()
  }
  /** 暂时注释，后续让服务端支持 */
  // {
  //   label: t('eventConfig.splashScreen.jumpType'),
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

export const getTableColumns = (): TableColumnList => [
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
    label: t('eventConfig.splashScreen.effectiveRegion'),
    prop: 'lang',
    width: 100,
    formatter: (row: SplashScreenListItem) => {
      const regionMap = optionArrayToMap(regionOptions())

      return regionMap[row.lang] || '-'
    }
  },
  {
    label: t('eventConfig.splashScreen.jumpType'),
    prop: 'linkType',
    minWidth: 120,
    formatter: (row: SplashScreenListItem) => {
      const typeMap = optionArrayToMap(jumpTypeOptions())

      return typeMap[row.linkType] || '-'
    }
  },
  {
    label: t('eventConfig.splashScreen.jumpAddress'),
    prop: 'link',
    minWidth: 180
  },
  {
    label: t('eventConfig.splashScreen.image'),
    prop: 'imgUrl',
    width: 100,
    slot: 'image'
  },
  {
    label: t('common.status'),
    prop: 'status',
    width: 100,
    cellRenderer: ({ row }) => {
      const statusMap = optionArrayToMap(statusOptions())
      const status = statusMap[row.useFlag]

      return h(
        ElTag,
        {
          type:
            row.useFlag === SplashScreenStatusEnum.ENABLED
              ? 'success'
              : 'danger'
        },
        {
          default: () => status
        }
      )
    }
  },
  {
    label: t('eventConfig.splashScreen.isFullScreen'),
    prop: 'isFullScreen',
    width: 100,
    formatter: (row: SplashScreenListItem) =>
      row.isFullScreen ? t('common.yes') : t('common.no')
  },
  {
    label: t('eventConfig.splashScreen.isInnerBrowser'),
    prop: 'isInnerBrowser',
    width: 90,
    formatter: (row: SplashScreenListItem) =>
      row.isInnerBrowser ? t('common.yes') : t('common.no')
  },
  {
    label: t('eventConfig.splashScreen.sort'),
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
