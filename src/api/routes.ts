import type { MenuTreeItem } from '@/views/system/types'
import { getMenuList } from '@/api/system'
import { handleTree } from '@/utils/tree'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'
import { useUserStoreHook } from '@/store/modules/user'

export const getAsyncRoutes = () =>
  getMenuList()
    .then(res => {
      const routes = []
      const menuList: MenuTreeItem[] = handleTree(res.result)
      const formatRoute = (route: MenuTreeItem) => {
        if (route.menuType === 1) {
          return route.auths
        }

        const {
          path,
          name,
          component,
          redirect,
          icon,
          title,
          menuRank: rank,
          i18nModule,
          showParent,
          showLink,
          dashboardId
        } = route
        const routeItem = {
          path,
          name,
          ...(component ? { component } : {}),
          ...(redirect ? { redirect } : {}),
          meta: {
            icon,
            title,
            rank,
            ...(i18nModule ? { i18nModule } : {}),
            ...(showParent !== undefined ? { showParent } : {}),
            ...(showLink !== undefined ? { showLink } : {}),
            ...(typeof dashboardId === 'string' ? { dashboardId } : {}),
            auths: [],
            keepAlive: true
          },
          children: []
        }

        if (route.children?.length) {
          route.children.forEach(item => {
            const child = formatRoute(item)

            if (typeof child === 'string') {
              routeItem.meta.auths.push(child)
            } else {
              routeItem.children.push(child)
            }
          })
        }

        if (!routeItem.children.length) {
          delete routeItem.children
        }
        if (!routeItem.meta.auths.length) {
          delete routeItem.meta.auths
        }

        return routeItem
      }

      for (const menu of menuList) {
        routes.push(formatRoute(menu))
      }

      return {
        success: true,
        data: routes
      }
    })
    .catch(err => {
      console.error(err)
      message(t('tips.getRoutesError'), { type: 'error' })
      useUserStoreHook().logOut()
      return {
        success: false,
        data: []
      }
    })
