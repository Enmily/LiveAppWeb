import { $t } from '@/plugins/i18n'
import { http } from '@/utils/http'
import { message } from '@/utils/message'
import { useUserStoreHook } from '@/store/modules/user'

type PermissionResult = {
  success: string
  message: string
  code: number
  timestamp: number
  /** `allAuth` 所有权限; `auth` 当前用户权限; `menu` 当前用户菜单 */
  result: {
    allAuth: any[]
    auth: any[]
    menu: any[]
  }
}
// 后台路由封装参考
/*
const permissionRouter = {
  path: '/permission',
  name: 'Permission',
  meta: {
    title: 'menus.permission',
    icon: 'ep:lollipop',
    showLink: false,
    rank: 10
  },
  children: [
    {
      path: '/permission/button',
      component: 'permission/button/perms',
      name: 'PermissionButton',
      meta: {
        title: 'menus.permissionButton',
        roles: ['admin', 'common'],
        auths: [
          'permission:btn:add',
          'permission:btn:edit',
          'permission:btn:delete'
        ]
      }
    }
  ]
} */

export const getAsyncRoutes = (token: string) =>
  // http.request<Result>('get', '/get-async-routes')
  http
    .request<PermissionResult>(
      'get',
      '/zhongben-admin/sys/permission/getUserPermissionByToken',
      {
        params: { token, _t: Date.parse(new Date().toString()) / 1000 }
      }
    )
    .then(res => {
      const permissionRoutes = []
      const menuList = res.result.menu
      const targetRoutes = ['/platform,/gift/GiftList'] // 目标路由(父子路由逗号拼接)
      const routeMap = {
        '/gift/GiftList': {
          path: '/gift',
          name: 'Gift',
          redirect: '/gift/config',
          meta: {
            icon: 'ri/gift-2-line',
            title: $t('menus.gift'),
            rank: 10
          },
          children: [
            {
              path: '/gift/config',
              name: 'GiftConfig',
              // component: () => import('@/views/gift/config/index.vue'),
              component: 'gift/config/index',
              meta: {
                title: $t('menus.giftConfig')
              }
            },
            {
              path: '/gift/lucky-gift-list',
              name: 'LuckyGiftList',
              component: 'gift/luckyGiftList/index',
              meta: {
                title: $t('menus.giftLuckyGiftList'),
                showParent: true
              }
            }
          ]
        }
      }

      for (const route of targetRoutes) {
        const [parent, child] = route.split(',')
        const parentRoute = menuList.find(i => i.path === parent)

        if (parentRoute) {
          const childRoute = parentRoute.children.find(i => i.path === child)

          if (childRoute) {
            permissionRoutes.push(routeMap[child])
          }
        }
      }

      return {
        success: true,
        data: permissionRoutes
      }
    })
    .catch(() => {
      message('获取路由权限失败，请重新登录', { type: 'error' })
      useUserStoreHook().logOut()
      return {
        success: false,
        data: []
      }
    })
