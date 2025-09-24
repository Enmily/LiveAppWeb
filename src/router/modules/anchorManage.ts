import { $t } from '@/plugins/i18n'

const Layout = () => import('@/layout/index.vue')

export default {
  path: '/anchor',
  name: 'Anchor',
  component: Layout,
  meta: {
    title: $t('menus.anchorManage'),
    icon: 'ep:avatar',
    rank: 3
  },
  children: [
    {
      path: '/anchor/list',
      name: 'AnchorList',
      component: () => import('@/views/anchorManage/anchorList/index.vue'),
      meta: {
        title: $t('menus.anchorList'),
        i18nModule: 'anchorList'
      }
    },
    // {
    //   path: '/anchor/anchor-view-simple-list',
    //   name: 'AnchorViewSimpleList',
    //   component: () =>
    //     import('@/views/anchorManage/anchorViewSimpleList/index.vue'),
    //   meta: {
    //     title: $t('menus.anchorViewSimpleList'),
    //     i18nModule: 'anchorViewSimpleList'
    //   }
    // },
    // {
    //   path: '/anchor/ultimate-view-list',
    //   name: 'UltimateViewList',
    //   component: () =>
    //     import('@/views/anchorManage/ultimateViewList/index.vue'),
    //   meta: {
    //     title: $t('menus.anchorSigningLevel'),
    //     showParent: true,
    //     i18nModule: 'ultimateViewList'
    //   }
    // },
    // {
    //   path: '/anchor/anchor-operation-log',
    //   name: 'AnchorOperationLog',
    //   component: () =>
    //     import('@/views/anchorManage/anchorOperationLog/index.vue'),
    //   meta: {
    //     title: $t('menus.anchorOperationLog'),
    //     i18nModule: 'anchorOperationLog'
    //   }
    // },
    {
      path: '/anchor/pk-list',
      name: 'PkList',
      component: () => import('@/views/anchorManage/pkList/index.vue'),
      meta: {
        title: $t('menus.anchorPkList'),
        showParent: true,
        i18nModule: 'pkList'
      }
    },
    {
      path: '/anchor/anchor-special-policy',
      name: 'AnchorSpecialPolicy',
      component: () =>
        import('@/views/anchorManage/anchorSpecialPolicy/index.vue'),
      meta: {
        title: $t('menus.anchorSpecialPolicy'),
        showParent: true,
        i18nModule: 'anchorSpecialPolicy'
      }
    }
  ]
} satisfies RouteConfigsTable
