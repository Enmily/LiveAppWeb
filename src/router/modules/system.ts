import { $t } from '@/plugins/i18n'

export default {
  path: '/system',
  name: 'System',
  redirect: '/system/user',
  meta: {
    icon: 'ri/user-settings-line',
    title: $t('menus.system'),
    rank: 99
  },
  children: [
    {
      path: '/system/user',
      name: 'SystemUser',
      component: () => import('@/views/system/user/index.vue'),
      meta: {
        icon: 'ri/admin-line',
        title: $t('menus.user'),
        roles: ['sysadmin', 'admin', 'developer']
      }
    },
    {
      path: '/system/role',
      name: 'SystemRole',
      component: () => import('@/views/system/role/index.vue'),
      meta: {
        icon: 'ri/admin-fill',
        title: $t('menus.role'),
        roles: ['sysadmin', 'admin', 'developer']
      }
    },
    {
      path: '/system/menu',
      name: 'SystemMenu',
      component: () => import('@/views/system/menu/index.vue'),
      meta: {
        icon: 'ri/menu-line',
        title: $t('menus.menu'),
        roles: ['sysadmin', 'admin', 'developer']
      }
    },
    {
      path: '/system/log',
      name: 'SystemLog',
      component: () => import('@/views/system/log/index.vue'),
      meta: {
        icon: 'ri/book-shelf-fill',
        title: $t('menus.log'),
        roles: ['sysadmin', 'admin', 'developer']
      }
    },
    {
      path: '/system/dict-manage',
      name: 'SystemDictManage',
      component: () => import('@/views/system/dictManage/index.vue'),
      meta: {
        icon: 'ri:book-2-line',
        title: $t('menus.dictManage'),
        roles: ['sysadmin', 'admin', 'developer']
      }
    }
  ]
} satisfies RouteConfigsTable
