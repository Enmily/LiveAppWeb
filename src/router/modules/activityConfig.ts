import { $t } from '@/plugins/i18n'
const Layout = () => import('@/layout/index.vue')

export default {
  path: '/activityConfig',
  name: 'ActivityConfig',
  component: Layout,
  meta: {
    title: $t('menus.activityConfig'),
    icon: 'ep:bell',
    rank: 2
  },
  children: [
    {
      path: '/activity-config/push-list',
      name: 'PushList',
      component: () => import('@/views/activityConfig/pushList/index.vue'),
      meta: {
        title: $t('menus.pushList'),
        i18nModule: 'pushList',
        showParent: true
      }
    },
    {
      path: '/activity-config/banner/live-room',
      name: 'BannerLiveRoom',
      component: () =>
        import('@/views/activityConfig/banner/liveRoom/index.vue'),
      meta: {
        title: $t('menus.bannerLiveRoom'),
        showParent: true,
        i18nModule: 'banner'
      }
    },
    {
      path: '/activity-config/banner/splash-screen',
      name: 'BannerSplashScreen',
      component: () =>
        import('@/views/activityConfig/banner/splashScreen/index.vue'),
      meta: {
        title: $t('menus.bannerSplashScreen'),
        showParent: true,
        i18nModule: 'banner'
      }
    }
  ]
}
