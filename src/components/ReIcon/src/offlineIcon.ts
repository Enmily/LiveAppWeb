// 这里存放本地图标，在 src/layout/index.vue 文件中加载，避免在首启动加载
import { addIcon } from '@iconify/vue/dist/offline'
import { getSvgInfo } from '@pureadmin/utils'

// https://icon-sets.iconify.design/ep/?keyword=ep
import EpHomeFilled from '~icons/ep/home-filled?raw'

// https://icon-sets.iconify.design/ri/?keyword=ri
import RiGift2Line from '~icons/ri/gift-2-line?raw'
import RiInformationLine from '~icons/ri/information-line?raw'
import RiMessage2Line from '~icons/ri/message-2-line?raw'
import RiSearchLine from '~icons/ri/search-line?raw'
import RiSettings5Line from '~icons/ri/settings-5-line?raw'

const icons = [
  // Element Plus Icon: https://github.com/element-plus/element-plus-icons
  ['ep/home-filled', EpHomeFilled],
  // Remix Icon: https://github.com/Remix-Design/RemixIcon
  ['ri/gift-2-line', RiGift2Line],
  ['ri/information-line', RiInformationLine],
  ['ri/message-2-line', RiMessage2Line],
  ['ri/search-line', RiSearchLine],
  ['ri/settings-5-line', RiSettings5Line]
]

// 本地菜单图标，后端在路由的 icon 中返回对应的图标字符串并且前端在此处使用 addIcon 添加即可渲染菜单图标
icons.forEach(([name, icon]) => {
  addIcon(name as string, getSvgInfo(icon as string))
})
