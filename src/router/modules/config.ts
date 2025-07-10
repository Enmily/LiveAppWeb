import { $t } from '@/plugins/i18n'

export default {
  path: '/config',
  name: 'Config',
  redirect: '/config/app',
  meta: {
    icon: 'ri/settings-5-line',
    title: $t('menus.systemConfig'),
    rank: 11
  },
  children: [
    {
      path: '/config/app',
      name: 'ConfigApp',
      component: () => import('@/views/config/app/index.vue'),
      meta: {
        title: $t('menus.appConfig')
      }
    }
  ]
} satisfies RouteConfigsTable
