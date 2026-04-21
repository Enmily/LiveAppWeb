import { $t } from '@/plugins/i18n'

export default {
  path: '/live',
  name: 'Live',
  meta: {
    icon: 'ep:film',
    title: $t('menus.liveManage'),
    rank: 12
  },
  children: [
    {
      path: '/live/beauty',
      name: 'Beauty',
      meta: {
        title: $t('menus.liveBeauty')
      },
      children: [
        {
          path: '/live/beauty/beauty-license-list',
          name: 'BeautyLicenseList',
          component: () =>
            import('@/views/liveManage/beauty/beautyLicenseList/index.vue'),
          meta: {
            title: $t('menus.beautyLicenseList'),
            showParent: true,
            i18nModule: 'beautyLicenseList'
          }
        },
        {
          path: '/live/beauty/beauty-list',
          name: 'BeautyList',
          component: () =>
            import('@/views/liveManage/beauty/beautyList/index.vue'),
          meta: {
            title: $t('menus.beautyList'),
            showParent: true,
            i18nModule: 'beautyList'
          }
        }
      ]
    },
    {
      path: '/live/living',
      name: 'Living',
      component: () => import('@/views/liveManage/living/index.vue'),
      meta: {
        title: $t('menus.living')
      }
    }
  ]
} satisfies RouteConfigsTable
