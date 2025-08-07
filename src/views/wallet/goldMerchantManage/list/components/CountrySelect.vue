<script setup lang="ts">
import countryData from '@/assets/json/country-tree-select.json'
import { t } from '@/plugins/i18n'

interface Props {
  maxCollapseTags?: number
}

defineOptions({
  name: 'CountrySelect'
})

const props = withDefaults(defineProps<Props>(), {
  maxCollapseTags: 12
})
const modelValue = defineModel<string[]>()

const { maxCollapseTags } = props
</script>

<template>
  <el-tree-select
    v-model="modelValue"
    :data="countryData"
    show-checkbox
    multiple
    filterable
    clearable
    collapse-tags
    collapse-tags-tooltip
    :max-collapse-tags="maxCollapseTags"
    :props="{
      value: 'value',
      label: 'label',
      children: 'children'
    }"
    value-key="value"
    node-key="value"
    :default-expand-all="false"
    :expand-on-click-node="false"
    :check-on-click-node="false"
    :placeholder="t('validator.pleaseSelectCountry')"
    v-bind="$attrs"
  />
</template>
