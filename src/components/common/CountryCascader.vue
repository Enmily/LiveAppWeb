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
    disabledCountries?: string[] // 新增：禁止选择的国家列表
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
    options: undefined, // 默认为 undefined，表示使用内部默认选项
    disabledCountries: () => [] // 默认为空数组
  }
)

// 使用计算属性，根据是否传入外部选项决定使用哪个数据源
// 拷贝一份，避免多个地方同时使用一个源
const countryOptions = computed(() => {
  let options = []

  if (props.options) {
    // 如果外部传入了选项，使用外部选项
    options = props.options.map(x => ({ ...x }))
  } else {
    // 否则使用默认选项
    options = COUNTRY_OPTIONS.map(x => ({ ...x }))
  }

  // 处理禁用国家
  if (props.disabledCountries && props.disabledCountries.length > 0) {
    const disabledSet = new Set(props.disabledCountries)

    const disableOptions = (items: any[]) => {
      items.forEach(item => {
        if (disabledSet.has(item.value)) {
          item.disabled = true
        } else {
          // 如果不在禁用列表中，确保启用
          item.disabled = false
        }
        if (item.children) {
          disableOptions(item.children)
        }
      })
    }

    disableOptions(options)
  } else {
    // 如果没有禁用国家，确保所有选项都启用
    const enableAllOptions = (items: any[]) => {
      items.forEach(item => {
        item.disabled = false
        if (item.children) {
          enableAllOptions(item.children)
        }
      })
    }

    enableAllOptions(options)
  }

  return options
})
const countries = defineModel<string[][]>()
const emit = defineEmits(['change'])

/** 自定义过滤逻辑：按节点 label 文本包含匹配 */
const filterMethod = (node: any, keyword: string) => {
  if (!keyword) {
    return true
  }
  const label = node.label || ''

  return label.toLowerCase().includes(keyword.toLowerCase())
}

/** 处理国家选择变化，支持 ALL 互斥逻辑和禁用 */
const handleCountryChange = (val: string[][]) => {
  const flatSet = new Set(val.flat(2))
  const hasAll = flatSet.has('ALL')
  let result = [...flatSet].filter(item => !['RUS', 'ME'].includes(item))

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
      :filter-method="filterMethod"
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
