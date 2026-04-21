<script setup lang="ts">
import { Attrs, CustomButtonPreset, getPresetAttrs } from './preset'
import { ButtonProps } from 'element-plus'
import { computed } from 'vue'

/**
 * 统一风格按钮组件，用于统一按钮样式
 */
const props = withDefaults(
  defineProps<
    {
      /**
       * 预设按钮
       * 传入预设按钮后，样式/图标/文案由预设决定，内部插槽将失效；
       * 其余 ButtonProps（如 loading、disabled、size 等）仍可透传覆盖
       */
      preset?: CustomButtonPreset
      /**
       *  按钮使用场景
       */
      scene?:
        | 'default' // 默认
        | 'operation' // 表格操作
        | 'search' // 搜索栏
        | 'suffix' // 字段尾部编辑
        | 'footer' // 弹窗/抽屉底部
        | 'dropdown' // 下拉菜单
        | 'toolbar' // 工具栏
        | 'inline' // 内联
    } & ButtonProps
  >(),
  {
    scene: 'default'
  }
)

const cpuAttrs = computed<Attrs>(() => {
  const { preset, scene, ...buttonProps } = props

  // 过滤掉值为 undefined 的透传字段，仅保留调用方显式传入的属性
  const userProps = Object.fromEntries(
    Object.entries(buttonProps).filter(([, v]) => v !== undefined)
  ) as Partial<ButtonProps>

  if (preset) {
    const presetAttrs = getPresetAttrs(preset)

    // 预设属性优先级高于透传属性，确保统一风格不被外部覆盖
    return {
      ...presetAttrs,
      props: { ...userProps, ...presetAttrs.props } as ButtonProps
    }
  }

  const p = { ...userProps } as ButtonProps

  // 场景决定的字段同样优先于透传属性
  if (['operation', 'dropdown', 'inline'].includes(scene)) {
    p.link = true
  }
  if (['panel'].includes(scene)) {
    p.text = true
  }
  return { props: p }
})
</script>

<template>
  <el-button v-bind="cpuAttrs.props">
    <slot v-if="!props.preset" />

    <!-- 预设按钮 -->
    <template v-else>
      <el-icon
        v-if="cpuAttrs.icon"
        class="el-icon--left"
      >
        <IconifyIconOnline :icon="cpuAttrs.icon" />
      </el-icon>
      {{ cpuAttrs.text }}
    </template>
  </el-button>
</template>
