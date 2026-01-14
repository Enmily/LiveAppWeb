import { GameCoinTypeEnum } from './types'
import { getGameList } from '@/api/game/list'
import { optionArrayToMap } from '@kiti/utils'
import { t } from '@/plugins/i18n'

const getCoinType = () => [
  {
    label: t('game.gameCoinRecord.coinTypeOptions.available'),
    value: 0
  },
  {
    label: t('game.gameCoinRecord.coinTypeOptions.frozen'),
    value: 1
  }
]

const getTypeOptions = () => [
  {
    label: t('game.gameCoinRecord.typeOptions.adminChange'),
    value: GameCoinTypeEnum.ADMIN_CHANGE
  },
  {
    label: t('game.gameCoinRecord.typeOptions.bet'),
    value: GameCoinTypeEnum.GAME_BET
  },
  {
    label: t('game.gameCoinRecord.typeOptions.expire'),
    value: GameCoinTypeEnum.EXPIRE
  },
  {
    label: t('game.gameCoinRecord.typeOptions.reward'),
    value: GameCoinTypeEnum.PAYOUT
  },
  {
    label: t('game.gameCoinRecord.typeOptions.activity'),
    value: GameCoinTypeEnum.ACTIVITY
  },
  {
    label: t('game.gameCoinRecord.typeOptions.unfreeze'),
    value: GameCoinTypeEnum.UNFREEZE
  }
]

const getGameOptions = async () => {
  try {
    const res = await getGameList({ pageNo: 1, pageSize: -1 })

    return res.result.records.map(item => ({
      value: item.name,
      label: item.name
    }))
  } catch (error) {
    console.error('获取游戏列表失败', error)
    return []
  }
}

const getSignOptions = () => [
  {
    value: 1,
    label: t('game.gameCoinRecord.signOptions.income')
  },
  {
    value: 2,
    label: t('game.gameCoinRecord.signOptions.outcome')
  }
]

// 搜索列配置
export const getSearchColumns = (): SearchColumns => [
  {
    prop: 'userId',
    label: t('game.gameCoinRecord.search.userId')
  },
  {
    prop: 'gameName',
    label: t('game.gameCoinRecord.search.gameName'),
    valueType: 'select',
    options: getGameOptions
  },
  {
    prop: 'gameRoundId',
    label: t('game.gameCoinRecord.search.orderId')
  },
  {
    prop: 'typeList',
    label: t('game.gameCoinRecord.search.type'),
    valueType: 'select',
    fieldProps: {
      multiple: true,
      collapseTags: true,
      collapseTagsTooltip: true,
      maxCollapseTags: 2
    },
    options: getTypeOptions()
  },
  {
    prop: 'sign',
    label: t('game.gameCoinRecord.search.sign'),
    valueType: 'select',
    options: getSignOptions()
  },
  {
    prop: 'isLock',
    label: t('game.gameCoinRecord.coinType'),
    valueType: 'select',
    options: getCoinType()
  },
  {
    prop: 'timeRange',
    label: t('game.gameCoinRecord.search.startTime'),
    valueType: 'date-picker',
    fieldProps: {
      type: 'daterange',
      format: 'YYYY-MM-DD HH:mm:ss',
      valueFormat: 'YYYY-MM-DD HH:mm:ss'
    }
  }
]

// 表格列配置
export const getTableColumns = (): TableColumnList => [
  {
    type: 'index',
    label: '#',
    fixed: 'left',
    width: 80
  },
  {
    label: t('game.gameCoinRecord.table.userId'),
    prop: 'userId',
    fixed: 'left',
    minWidth: 120
  },
  {
    label: t('game.gameCoinRecord.table.userName'),
    prop: 'userName',
    minWidth: 120
  },
  {
    label: t('game.gameCoinRecord.table.title'),
    prop: 'title',
    minWidth: 150
  },
  {
    label: t('game.gameCoinRecord.table.gameName'),
    prop: 'gameName',
    minWidth: 150
  },
  {
    label: t('game.gameCoinRecord.table.orderId'),
    prop: 'gameRoundId',
    minWidth: 150
  },
  {
    label: t('game.gameCoinRecord.table.type'),
    prop: 'type',
    minWidth: 100,
    formatter: row => {
      const typeMap = optionArrayToMap(getTypeOptions())

      return typeMap[row.type] || '-'
    }
  },
  {
    label: t('game.gameCoinRecord.coinType'),
    prop: 'isLock',
    minWidth: 100,
    formatter: row => {
      const coinTypeMap = optionArrayToMap(getCoinType())

      return coinTypeMap[row.isLock] || '-'
    }
  },
  {
    label: t('game.gameCoinRecord.table.amount'),
    prop: 'amount',
    minWidth: 120
  },
  {
    label: t('game.gameCoinRecord.table.availableBalance'),
    prop: 'availableBalance',
    minWidth: 110
  },
  {
    label: t('game.gameCoinRecord.table.frozenBalance'),
    prop: 'lockBalance',
    minWidth: 110
  },
  {
    label: t('game.gameCoinRecord.table.balance'),
    prop: 'balance',
    minWidth: 120
  },
  {
    label: t('game.gameCoinRecord.table.subType'),
    prop: 'sign',
    minWidth: 100,
    formatter: row => {
      const signMap = optionArrayToMap(getSignOptions())

      return signMap[row.sign] || '-'
    }
  },
  {
    label: t('game.gameCoinRecord.table.dateTime'),
    prop: 'dateTime',
    minWidth: 150
  }
]
