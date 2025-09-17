<script setup lang="ts">
import { COUNTRY_OPTIONS } from '@/constants/common'
import { computed } from 'vue'

defineOptions({
  name: 'CountryCascader'
})

const props = withDefaults(
  defineProps<{
    label?: string
    prop?: string
    itemClass?: string
    itemStyle?: string
    maxTags?: number
    required?: boolean
    valueList?: string[]
    placeholder?: string
    options?: any[] // 新增：支持外部传入选项
  }>(),
  {
    label: '上线国家',
    prop: '',
    itemClass: '',
    itemStyle: '',
    maxTags: 3,
    required: false,
    // valueList
    placeholder: '请选择上线国家',
    options: undefined // 默认为 undefined，表示使用内部默认选项
  }
)

// 使用计算属性，根据是否传入外部选项决定使用哪个数据源
// 拷贝一份，避免多个地方同时使用一个源
const countryOptions = computed(() => {
  if (props.options) {
    // 如果外部传入了选项，使用外部选项
    return props.options.map(x => ({ ...x }))
  }
  // 否则使用默认选项
  return COUNTRY_OPTIONS.map(x => ({ ...x }))
})
const countries = defineModel<string[][]>()
const emit = defineEmits(['change'])

/** 处理国家选择变化，支持 ALL 互斥逻辑和禁用 */
const handleCountryChange = (val: string[][]) => {
  const flatSet = new Set(val.flat(2))
  const hasAll = flatSet.has('ALL')
  let result = [...flatSet].filter(item => item !== 'ME')

  const handleAll = (item: any, flag: boolean) => {
    if (flag) {
      countries.value = [['ALL']]
      result = ['ALL'] // 设置返回值
    }

    if (item.value !== 'ALL') {
      item.disabled = flag
    }
  }

  // 使用计算属性的值
  countryOptions.value.forEach(item => handleAll(item, hasAll))

  emit('change', result)
}

defineExpose({
  handleCountryChange
})
</script>

<template>
  <el-form-item
    :label="label"
    :prop="prop"
    :required="required || false"
  >
    <el-cascader
      v-model="countries"
      :placeholder="placeholder"
      :class="itemClass"
      :style="itemStyle"
      filterable
      clearable
      collapse-tags
      collapse-tags-tooltip
      :max-collapse-tags="maxTags"
      :show-all-levels="false"
      :props="{ multiple: true }"
      :options="countryOptions"
      @change="handleCountryChange"
    />
  </el-form-item>
</template>
