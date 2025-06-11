import { type CSSProperties, computed } from 'vue'
import { isAllEmpty, useGlobal } from '@pureadmin/utils'
import { remainingPaths, router } from '@/router'
import Avatar from '@/assets/user.jpg'
import ExitFullscreen from '~icons/ri/fullscreen-exit-fill'
import Fullscreen from '~icons/ri/fullscreen-fill'
import { emitter } from '@/utils/mitt'
import { getConfig } from '@/config'
import { getTopMenu } from '@/router/utils'
import type { routeMetaType } from '../types'
import { storeToRefs } from 'pinia'
import { t } from '@/plugins/i18n'
import { useAppStoreHook } from '@/store/modules/app'
import { useEpThemeStoreHook } from '@/store/modules/epTheme'
import { useFullscreen } from '@vueuse/core'
import { usePermissionStoreHook } from '@/store/modules/permission'
import { useRouter } from 'vue-router'
import { useUserStoreHook } from '@/store/modules/user'

const errorInfo =
  'The current routing configuration is incorrect, please check the configuration'

export function useNav() {
  const pureApp = useAppStoreHook()
  const routers = useRouter().options.routes
  const { isFullscreen, toggle } = useFullscreen()
  const { wholeMenus } = storeToRefs(usePermissionStoreHook())
  /** 平台`layout`中所有`el-tooltip`的`effect`配置，默认`light` */
  const tooltipEffect = getConfig()?.TooltipEffect ?? 'light'

  const getDivStyle = computed(
    (): CSSProperties => ({
      width: '100%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      overflow: 'hidden'
    })
  )

  /** 头像（如果头像为空则使用 src/assets/user.jpg ） */
  const userAvatar = computed(() =>
    isAllEmpty(useUserStoreHook()?.avatar) ? Avatar : useUserStoreHook()?.avatar
  )

  /** 昵称（如果昵称为空则显示用户名） */
  const username = computed(() =>
    isAllEmpty(useUserStoreHook()?.nickname)
      ? useUserStoreHook()?.username
      : useUserStoreHook()?.nickname
  )

  /** 设置国际化选中后的样式 */
  const getDropdownItemStyle = computed(() => (locale, t) => ({
    background: locale === t ? useEpThemeStoreHook().epThemeColor : '',
    color: locale === t ? '#f4f4f5' : '#000'
  }))

  const getDropdownItemClass = computed(
    () => (locale, t) => (locale === t ? '' : 'dark:hover:text-primary!')
  )

  const avatarsStyle = computed(() =>
    username.value ? { marginRight: '10px' } : ''
  )

  const isCollapse = computed(() => !pureApp.getSidebarStatus)

  const device = computed(() => pureApp.getDevice)

  const { $storage, $config } = useGlobal<GlobalPropertiesApi>()
  const layout = computed(() => $storage?.layout?.layout)
  // app.title
  const title = computed(() => t($config.Title))

  /** 动态title */
  function changeTitle(meta: routeMetaType) {
    const Title = getConfig().Title

    if (Title) {
      document.title = `${t(meta.title)} | ${t(Title)}`
    } else {
      document.title = t(meta.title)
    }
  }

  /** 退出登录 */
  function logout() {
    useUserStoreHook().logOut()
  }

  function backTopMenu() {
    router.push(getTopMenu()?.path)
  }

  function onPanel() {
    emitter.emit('openPanel')
  }

  function toggleSideBar() {
    pureApp.toggleSideBar()
  }

  function handleResize(menuRef) {
    menuRef?.handleResize()
  }

  function resolvePath(route) {
    if (!route.children) {
      return console.error(errorInfo)
    }
    const httpReg = /^http(s?):\/\//
    const routeChildPath = route.children[0]?.path

    if (httpReg.test(routeChildPath)) {
      return route.path + '/' + routeChildPath
    }
    return routeChildPath
  }

  function menuSelect(indexPath: string) {
    if (wholeMenus.value.length === 0 || isRemaining(indexPath)) {
      return
    }
    emitter.emit('changLayoutRoute', indexPath)
  }

  /** 判断路径是否参与菜单 */
  function isRemaining(path: string) {
    return remainingPaths.includes(path)
  }

  /** 获取`logo` */
  function getLogo() {
    return new URL('/kiti.svg', import.meta.url).href
  }

  return {
    title,
    device,
    layout,
    logout,
    routers,
    $storage,
    isFullscreen,
    Fullscreen,
    ExitFullscreen,
    toggle,
    backTopMenu,
    onPanel,
    getDivStyle,
    changeTitle,
    toggleSideBar,
    menuSelect,
    handleResize,
    resolvePath,
    getLogo,
    isCollapse,
    pureApp,
    username,
    userAvatar,
    avatarsStyle,
    tooltipEffect,
    getDropdownItemStyle,
    getDropdownItemClass
  }
}
