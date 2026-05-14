<script setup lang="ts">
import { computed } from 'vue'
import { formatNumberWithCommas } from '@kiti/utils'

/**
 * 带千分位显示的数字输入框
 * - 外显使用 `,` 作为千分位分隔符
 * - `v-model` 绑定值仍为纯数字（或 null），与 `el-input-number` 保持一致，父组件无需关心格式化
 * - 由于 Element Plus 的 `el-input-number` 不支持 `formatter/parser`，这里基于 `el-input` 重新实现
 * - 不提供步进按钮（`controls-position`），金额类输入一般由用户直接键入
 */
interface Props {
  modelValue?: number | null
  min?: number
  max?: number
  disabled?: boolean
  placeholder?: string
  /** 是否允许小数。默认 false（仅整数） */
  allowDecimal?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: null,
  min: undefined,
  max: undefined,
  disabled: false,
  placeholder: undefined,
  allowDecimal: false
})

const emit = defineEmits<{
  'update:modelValue': [value: number | null]
  blur: [event: FocusEvent]
  focus: [event: FocusEvent]
}>()

const clampToRange = (num: number): number => {
  if (typeof props.max === 'number' && num > props.max) {
    return props.max
  }

  if (typeof props.min === 'number' && num < props.min) {
    return props.min
  }
  return num
}

const innerValue = computed<string>({
  get: () =>
    props.modelValue === null || props.modelValue === undefined
      ? ''
      : String(props.modelValue),
  set: (raw: string) => {
    const clean = (raw ?? '').replace(/,/g, '').trim()

    if (clean === '' || clean === '-') {
      emit('update:modelValue', null)
      return
    }

    const parsed = props.allowDecimal ? Number(clean) : parseInt(clean, 10)

    if (Number.isNaN(parsed)) {
      emit('update:modelValue', null)
      return
    }

    emit('update:modelValue', clampToRange(parsed))
  }
})

const formatter = (value: string) => formatNumberWithCommas(value ?? '')

// parser 在用户输入时清洗字符：仅保留数字（必要时保留负号 / 小数点）
const parser = (value: string) => {
  if (!value) {
    return ''
  }
  const allowNegative = typeof props.min !== 'number' || props.min < 0
  const pattern = props.allowDecimal
    ? allowNegative
      ? /[^\d.-]/g
      : /[^\d.]/g
    : allowNegative
      ? /[^\d-]/g
      : /[^\d]/g

  return value.replace(pattern, '')
}
</script>

<template>
  <el-input
    v-model="innerValue"
    :disabled="disabled"
    :placeholder="placeholder"
    :formatter="formatter"
    :parser="parser"
    @blur="(e: FocusEvent) => emit('blur', e)"
    @focus="(e: FocusEvent) => emit('focus', e)"
  />
</template>
