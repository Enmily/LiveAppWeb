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
       * 传入预设按钮后，其它配置、插槽将失效将失效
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
        | 'panel' // 面板
        | 'inline' // 内联
    } & ButtonProps
  >(),
  {
    scene: 'default'
  }
)

const cpuAttrs = computed<Attrs>(() => {
  const p = { ...props }

  if (props.preset) {
    return getPresetAttrs(props.preset)
  }

  if (['operation', 'dropdown', 'inline'].includes(props.scene)) {
    p.link = true
  }
  if (['panel'].includes(props.scene)) {
    p.text = true
  }
  return { props: p, slot: null }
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
