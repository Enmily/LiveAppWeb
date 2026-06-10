import { $t } from '@/plugins/i18n'

const Layout = () => import('@/layout/index.vue')

export default {
  path: '/user',
  name: 'User',
  component: Layout,
  meta: {
    title: $t('menus.userManage'),
    icon: 'ep:user',
    rank: 3
  },
  children: [
    {
      path: '/user/list',
      name: 'UserList',
      component: () => import('@/views/user/list/index.vue'),
      meta: {
        title: $t('menus.userList')
      }
    },
    {
      path: '/user/levelConfig',
      name: 'LevelConfig',
      component: () => import('@/views/user/levelConfig/index.vue'),
      meta: {
        title: $t('menus.levelConfig'),
        i18nModule: 'levelConfig'
      }
    },
    {
      path: '/user/invite-binding-unbind-record',
      name: 'InviteBindingUnbindRecord',
      component: () =>
        import('@/views/userManage/inviteBindingUnbindRecord/index.vue'),
      meta: {
        title: $t('menus.inviteBindingUnbindRecord'),
        i18nModule: 'inviteBindingUnbindRecord'
      }
    },
    {
      path: '/user/vip-manage',
      name: 'VipManage',
      component: () => import('@/views/userManage/vipManage/index.vue'),
      meta: {
        title: $t('menus.svipManage'),
        i18nModule: 'vipManage'
      }
    },
    {
      path: '/user/equipment-list',
      name: 'EquipmentList',
      component: () => import('@/views/userManage/equipmentList/index.vue'),
      meta: {
        title: $t('menus.equipmentList'),
        i18nModule: 'equipmentList'
      }
    },
    {
      path: '/user/svip-point-mall',
      name: 'SvipPointMall',
      component: () => import('@/views/userManage/svipPointMall/index.vue'),
      meta: {
        title: $t('menus.svipPointMall'),
        i18nModule: 'svipPointMall'
      }
    },
    {
      path: '/user/svip-point-log',
      name: 'SvipPointLog',
      component: () => import('@/views/userManage/svipPointLog/index.vue'),
      meta: {
        title: $t('menus.svipPointLog'),
        i18nModule: 'svipPointLog'
      }
    },
    {
      path: '/user/svip-exchange-order',
      name: 'SvipExchangeOrder',
      component: () => import('@/views/userManage/svipExchangeOrder/index.vue'),
      meta: {
        title: $t('menus.svipExchangeOrder'),
        i18nModule: 'svipExchangeOrder'
      }
    },
    {
      path: '/user/world-cup-reward-record',
      name: 'WorldCupRewardRecord',
      component: () =>
        import('@/views/userManage/worldCupRewardRecord/index.vue'),
      meta: {
        title: $t('menus.worldCupRewardRecord'),
        i18nModule: 'worldCupRewardRecord'
      }
    },
    {
      path: '/user/svip-level-config',
      name: 'SvipLevelConfig',
      component: () => import('@/views/userManage/svipLevelConfig/index.vue'),
      meta: {
        title: $t('menus.svipLevelConfig'),
        i18nModule: 'svipLevelConfig'
      }
    }
  ]
} satisfies RouteConfigsTable
