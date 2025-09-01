import type { OptionsType } from '@/components/ReSegmented'

enum MenuTypeEnum {
  MENU = 0,
  INNER = 1
}

const menuTypeOptions: OptionsType[] = [
  {
    label: '菜单',
    value: MenuTypeEnum.MENU
  },
  {
    label: '页面内',
    value: MenuTypeEnum.INNER
  }
]

const showLinkOptions: OptionsType[] = [
  {
    label: '显示',
    tip: '会在菜单中显示',
    value: true
  },
  {
    label: '隐藏',
    tip: '不会在菜单中显示',
    value: false
  }
]

const showParentOptions: OptionsType[] = [
  {
    label: '显示',
    tip: '会显示父级菜单',
    value: true
  },
  {
    label: '隐藏',
    tip: '不会显示父级菜单',
    value: false
  }
]

export { menuTypeOptions, showLinkOptions, showParentOptions, MenuTypeEnum }
