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
    }
  ]
} satisfies RouteConfigsTable
