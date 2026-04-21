import type { ButtonProps } from 'element-plus'
import { t } from '@/plugins/i18n'

/** 预设按钮类型 */
export type CustomButtonPreset =
  | 'add' // 工具栏新增
  | 'edit' // 表格编辑
  | 'delete' // 表格删除
  | 'confirm' // 弹窗/抽屉底部确认
  | 'close' // 弹窗/抽屉底部关闭
  | 'import' // 工具栏导入
  | 'export' // 工具栏导出

/** 按钮属性 */
export type Attrs = { props: ButtonProps; icon?: string; text?: string }

/** 获取预设按钮属性 */
export const getPresetAttrs = (preset: CustomButtonPreset) => {
  const PRESET_PROPS: Record<CustomButtonPreset, Attrs> = {
    add: {
      props: {
        type: 'success'
      },
      icon: 'ep:plus',
      text: t('buttons.add')
    },
    import: {
      props: {
        type: 'primary',
        plain: true
      },
      icon: 'ep:upload',
      text: t('buttons.import')
    },
    export: {
      props: {
        type: 'primary',
        plain: true
      },
      icon: 'ep:download',
      text: t('buttons.export')
    },
    confirm: {
      props: {
        type: 'primary'
      },
      text: t('buttons.confirm')
    },
    close: {
      props: {
        type: 'default'
      },
      text: t('buttons.close')
    },
    edit: {
      props: {
        link: true,
        type: 'primary'
      },
      text: t('buttons.edit')
    },
    delete: {
      props: {
        link: true,
        type: 'danger'
      },
      text: t('buttons.delete')
    }
  }

  return PRESET_PROPS[preset]
}
