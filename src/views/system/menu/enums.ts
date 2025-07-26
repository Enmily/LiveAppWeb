import type { OptionsType } from '@/components/ReSegmented'

const menuTypeOptions: OptionsType[] = [
  {
    label: '菜单',
    value: 0
  },
  /* {
    label: 'iframe',
    value: 1
  },
  {
    label: '外链',
    value: 2
  }, */
  {
    label: '页面内',
    value: 1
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

export { menuTypeOptions, showLinkOptions, showParentOptions }
