<script setup lang="ts">
import { COUNTRY_OPTIONS } from '@/constants/common'

defineOptions({
  name: 'CountryCascader'
})

withDefaults(
  defineProps<{
    label?: string
    prop?: string
    itemClass?: string
    itemStyle?: string
    maxTags?: number
    required?: boolean
    valueList?: string[]
    placeholder?: string
  }>(),
  {
    label: '上线国家',
    prop: '',
    itemClass: '',
    itemStyle: '',
    maxTags: 3,
    required: false,
    // valueList
    placeholder: '请选择上线国家'
  }
)
const countries = defineModel<string[][]>()
const emit = defineEmits(['change'])

/** 处理国家选择变化，支持 ALL 互斥逻辑和禁用 */
const handleCountryChange = (val: string[][]) => {
  const flatSet = new Set(val.flat(2))
  const hasAll = flatSet.has('ALL')
  const handleAll = (item: any, flag: boolean) => {
    if (flag) {
      countries.value = [['ALL']]
    }
    if (item.value !== 'ALL') {
      item.disabled = flag
    }
  }

  COUNTRY_OPTIONS.forEach(item => handleAll(item, hasAll))

  emit(
    'change',
    [...flatSet].filter(item => item !== 'ME')
  )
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
      clearable
      collapse-tags
      collapse-tags-tooltip
      :max-collapse-tags="maxTags"
      :show-all-levels="false"
      :props="{ multiple: true }"
      :options="COUNTRY_OPTIONS"
      @change="handleCountryChange"
    />
  </el-form-item>
</template>
