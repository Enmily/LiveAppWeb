import { computed, ref } from 'vue'
import type { RoleObj } from '../types'
// import dayjs from 'dayjs'
import { t } from '@/plugins/i18n'
import { useConstants } from '../constants'

export function useUser() {
  const colProps = {
    sm: 12,
    md: 8,
    lg: 6
  }
  const { getRoles, regionMap } = useConstants()
  // const { STATUS_OPTIONS, getRoles, regionMap } = useConstants()
  const roleObj = ref<RoleObj>({})

  getRoles().then(res => {
    roleObj.value = res
  })

  const searchColumns = computed<SearchColumns>(() => [
    /* {
      label: '企微用户名',
      prop: 'weComUsername',
      valueType: 'input'
    }, */
    {
      label: t('field.username'),
      prop: 'username',
      valueType: 'input'
    },
    {
      label: t('field.role'),
      prop: 'roles',
      valueType: 'select',
      options: roleObj.value.roleOptions
    }
    // {
    //   label: t('common.status'),
    //   prop: 'status',
    //   valueType: 'select',
    //   options: STATUS_OPTIONS
    // }
  ])
  const tableColumns = computed<TableColumnList>(() => [
    {
      type: 'selection',
      fixed: 'left',
      reserveSelection: true // 数据刷新后保留选项
    },
    /* {
      label: '企微用户名',
      prop: 'weComUsername',
      minWidth: 120,
      formatter: ({ weComUsername }) => weComUsername || '-'
    }, */
    {
      label: t('field.username'),
      prop: 'username',
      headerAlign: 'center',
      align: 'left',
      minWidth: 100,
      slot: 'username'
    },
    {
      label: t('common.userNickname'),
      prop: 'nickname',
      minWidth: 100
    },
    // {
    //   label: '性别',
    //   prop: 'sex',
    //   minWidth: 90,
    //   slot: 'sex'
    // },
    {
      label: t('field.role'),
      prop: 'roles',
      minWidth: 150,
      slot: 'roles'
    },
    // {
    //   label: t('common.regions'),
    //   prop: 'regions',
    //   minWidth: 150,
    //   slot: 'regions'
    // },
    // {
    //   label: t('common.status'),
    //   prop: 'status',
    //   minWidth: 90,
    //   slot: 'status'
    // },
    // {
    //   label: '创建时间',
    //   prop: 'createTime',
    //   minWidth: 110,
    //   formatter: ({ createTime }) =>
    //     createTime ? dayjs(createTime).format('YYYY-MM-DD HH:mm:ss') : '-'
    // },
    // {
    //   label: '上次登录时间',
    //   prop: 'loginDate',
    //   minWidth: 110,
    //   formatter: ({ loginDate }) =>
    //     loginDate ? dayjs(loginDate).format('YYYY-MM-DD HH:mm:ss') : '-'
    // },
    {
      label: t('common.operate'),
      fixed: 'right',
      width: 220,
      slot: 'operation'
    }
  ])

  return {
    colProps,
    searchColumns,
    tableColumns,
    roleObj,
    regionMap
  }
}
