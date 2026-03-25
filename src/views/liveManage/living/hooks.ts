import { REGIONS, REGION_OTHER_OPTION } from '@/constants/common'
import { PkStatusEnum } from './types'
import { optionArrayToMap } from '@kiti/utils'
import { t } from '@/plugins/i18n'

export const useLiving = () => {
  const pkStatusOptions = [
    { label: t('live.pkNotStart'), value: PkStatusEnum.NotStart },
    { label: t('live.pkPreparing'), value: PkStatusEnum.Preparing },
    { label: t('live.pkIn'), value: PkStatusEnum.InPk },
    { label: t('live.pkSuccess'), value: PkStatusEnum.Success },
    { label: t('live.pkFail'), value: PkStatusEnum.Fail },
    { label: t('live.pkDraw'), value: PkStatusEnum.Draw }
  ]

  const regionOptions = [...REGIONS, REGION_OTHER_OPTION]
  const pkStatusMap = optionArrayToMap(pkStatusOptions)
  const regionMap = optionArrayToMap(regionOptions)

  const searchColumns: SearchColumns = [
    {
      label: t('live.roomName'),
      prop: 'name'
    },
    {
      label: t('common.userId'),
      prop: 'idNum'
    },
    {
      label: t('live.realName'),
      prop: 'realName'
    },
    {
      label: t('common.mobile'),
      prop: 'mobile'
    },
    {
      label: t('live.pkStatus'),
      prop: 'pkStatus',
      valueType: 'select',
      options: pkStatusOptions
    },
    {
      label: t('live.region'),
      prop: 'regionCode',
      valueType: 'select',
      options: regionOptions
    }
  ]

  const tableColumns: TableColumnList = [
    {
      type: 'index',
      label: '#',
      width: 60,
      fixed: 'left'
    },
    {
      label: t('live.region'),
      prop: 'regionCode',
      width: 90,
      formatter: row => regionMap[row.regionCode] || '-'
    },
    {
      label: t('live.roomId'),
      prop: 'id',
      minWidth: 120
    },
    {
      label: t('common.userId'),
      prop: 'idNum',
      minWidth: 120
    },
    {
      label: t('common.longUserId'),
      prop: 'userId',
      minWidth: 140
    },
    {
      label: t('live.realName'),
      prop: 'realName',
      minWidth: 120
    },
    {
      label: t('common.mobile'),
      prop: 'mobile',
      minWidth: 120
    },
    {
      label: t('common.userNickname'),
      prop: 'name',
      minWidth: 120
    },
    {
      label: t('live.cover'),
      prop: 'image',
      slot: 'image',
      width: 90
    },
    {
      label: t('live.recordVideo'),
      prop: 'recordVideo',
      slot: 'recordVideo',
      minWidth: 140
    },
    {
      label: t('live.watchTotal'),
      prop: 'totalNumber',
      minWidth: 110
    },
    {
      label: t('live.liveStatus'),
      prop: 'directStatus',
      minWidth: 90,
      formatter: row =>
        row.directStatus === 0 ? t('live.liveOn') : t('live.liveOff')
    },
    {
      label: t('live.pkStatus'),
      prop: 'pkStatus',
      minWidth: 90,
      formatter: row => pkStatusMap[row.pkStatus] || '-'
    },
    {
      label: t('live.duration'),
      prop: 'closeTime',
      minWidth: 100
    },
    {
      label: t('live.likeCount'),
      prop: 'likedNum',
      minWidth: 100
    },
    {
      label: t('live.giftCount'),
      prop: 'giftNum',
      minWidth: 100
    },
    {
      label: t('live.startTime'),
      prop: 'createTime',
      minWidth: 160
    },
    {
      label: t('live.endTime'),
      prop: 'updateTime',
      minWidth: 160
    },
    {
      label: t('common.operate'),
      prop: 'operation',
      slot: 'operation',
      fixed: 'right',
      minWidth: 200
    }
  ]

  return {
    searchColumns,
    tableColumns
  }
}
