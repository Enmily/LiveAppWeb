import { ElImage, ElLink, ElTag } from 'element-plus'
import { type GameListItem, GameServiceProviderEnum, GameStatus } from './types'
import { h } from 'vue'
import { optionArrayToMap } from '@kiti/utils'
import { t } from '@/plugins/i18n'

export const getSearchColumns = (): SearchColumns => [
  {
    label: t('game.list.gameName'),
    prop: 'gameName',
    fieldProps: {
      placeholder: t('game.list.placeholder.gameName')
    }
  },
  {
    label: t('game.list.serviceProvider'),
    prop: 'gameType',
    valueType: 'select',
    options: getServiceProviderOptions()
  },
  {
    label: t('game.list.status'),
    prop: 'status',
    valueType: 'select',
    options: getStatusOptions()
  },
  {
    label: t('game.list.gameType'),
    prop: 'type',
    valueType: 'select',
    options: getGameTypeListOptions()
  },
  {
    label: t('common.country'),
    prop: 'countryCodeList',
    hasLabel: false
  }
]

export const getServiceProviderOptions = () => [
  {
    label: t('game.list.serviceProviders.baishun'),
    value: GameServiceProviderEnum.BAISHUN
  },
  {
    label: t('game.list.serviceProviders.reyou'),
    value: GameServiceProviderEnum.REYOU
  }
]

export const getStatusOptions = () => [
  { label: t('game.list.online'), value: GameStatus.ON },
  { label: t('game.list.offline'), value: GameStatus.OFF }
]

export const getGameTypeListOptions = () => [
  {
    label: t('game.list.multiRoomGame'),
    value: 2
  },
  {
    label: t('game.list.normalGame'),
    value: 1
  }
]

export const getTableColumns = (): TableColumnList => [
  {
    label: '#',
    type: 'index',
    width: 60,
    fixed: 'left'
  },
  {
    label: t('game.list.gameName'),
    prop: 'name',
    minWidth: 150
  },
  {
    label: t('game.list.gameId'),
    prop: 'gameId',
    minWidth: 120
  },
  {
    label: t('game.list.serviceProvider'),
    prop: 'gameType',
    width: 100,
    formatter: (row: GameListItem) => {
      const gameTypeMap = optionArrayToMap(getServiceProviderOptions())

      return gameTypeMap[row.gameType]
    }
  },
  {
    label: t('game.list.gameType'),
    prop: 'type',
    width: 100,
    formatter: (row: GameListItem) => {
      const gameTypeMap = optionArrayToMap(getGameTypeListOptions())

      return gameTypeMap[row.type]
    }
  },
  {
    label: t('game.list.country'),
    prop: 'countryList',
    width: 300,
    formatter: row =>
      row.countryList?.flatMap((c: { country: any }) => c?.country).join(',') ||
      '-'
  },
  {
    label: t('game.list.previewUrl'),
    prop: 'previewUrl',
    minWidth: 200,
    cellRenderer: data => {
      const row = data.row as GameListItem

      if (!row?.previewUrl) {
        return '-'
      }

      return h(
        ElLink,
        {
          href: row.previewUrl,
          target: '_blank',
          type: 'primary',
          underline: 'always'
        },
        () => t('common.preview')
      )
    }
  },
  {
    label: t('game.list.bgUrl'),
    prop: 'bgUrl',
    minWidth: 100,
    cellRenderer: data => {
      const row = data.row as GameListItem

      if (!row?.bgUrl) {
        return '-'
      }

      return h(
        'div',
        { style: { display: 'flex', justifyContent: 'center' } },
        h(ElImage, {
          src: row.bgUrl,
          style: { width: '60px', height: '45px' },
          previewSrcList: [row.bgUrl],
          previewTeleported: true,
          fit: 'cover'
        })
      )
    }
  },
  {
    label: t('game.list.supportSeven'),
    prop: 'supportSeven',
    width: 80,
    formatter: (row: GameListItem) =>
      row.supportSeven === 1 ? t('common.yes') : t('common.no')
  },
  {
    label: t('game.list.supportFull'),
    prop: 'supportFull',
    width: 80,
    formatter: (row: GameListItem) =>
      row.supportFull === 1 ? t('common.yes') : t('common.no')
  },
  {
    label: t('game.list.canImmersive'),
    prop: 'canImmersive',
    width: 100,
    formatter: (row: GameListItem) =>
      row.canImmersive ? t('common.yes') : t('common.no')
  },
  {
    label: t('game.list.isZip'),
    prop: 'isZip',
    width: 80,
    formatter: (row: GameListItem) =>
      row.isZip === 1 ? t('common.yes') : t('common.no')
  },
  {
    label: t('game.list.zipActive'),
    prop: 'zipActive',
    width: 80,
    formatter: (row: GameListItem) =>
      row.zipActive === 1 ? t('status.enabled') : t('status.disabled')
  },
  {
    label: t('game.list.status'),
    prop: 'status',
    width: 80,
    formatter: (row: GameListItem) => {
      const statusMap = optionArrayToMap(getStatusOptions())
      const status = statusMap[row.status]

      return h(
        ElTag,
        { type: row.status === GameStatus.ON ? 'success' : 'danger' },
        { default: () => status }
      )
    }
  },
  {
    label: t('field.sorting'),
    prop: 'sort',
    width: 80
  },
  {
    label: t('common.operate'),
    slot: 'operation',
    minWidth: 100,
    fixed: 'right'
  }
]
