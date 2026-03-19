import type { OptionsType } from '@/components/ReSegmented'
import { t } from '@/plugins/i18n'

enum MenuTypeEnum {
  MENU = 0,
  INNER = 1
}

const menuTypeOptions: OptionsType[] = [
  {
    label: t('system.menu.typeMenu'),
    value: MenuTypeEnum.MENU
  },
  {
    label: t('system.menu.typeInner'),
    value: MenuTypeEnum.INNER
  }
]

const showLinkOptions: OptionsType[] = [
  {
    label: t('system.menu.show'),
    tip: t('system.menu.showLinkTip'),
    value: true
  },
  {
    label: t('system.menu.hide'),
    tip: t('system.menu.hideLinkTip'),
    value: false
  }
]

const showParentOptions: OptionsType[] = [
  {
    label: t('system.menu.show'),
    tip: t('system.menu.showParentTip'),
    value: true
  },
  {
    label: t('system.menu.hide'),
    tip: t('system.menu.hideParentTip'),
    value: false
  }
]

export { menuTypeOptions, showLinkOptions, showParentOptions, MenuTypeEnum }
