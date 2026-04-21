<script setup lang="ts">
import { CascaderComponentProps, Tag } from 'element-plus'
import { computed, ref, watch } from 'vue'
import { COUNTRY_OPTIONS } from '@/constants/common'
import { cloneDeep } from '@pureadmin/utils'
import { t } from '@/plugins/i18n'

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
    filterable?: boolean
    showCheckedStrategy?:
      | CascaderComponentProps['showCheckedStrategy']
      // 在原组件上的增强策略，与“parent”不同的是：
      // 只有当某一级的子节点（包括禁用的子节点）都被选中时，才会直接显示该级的标签文本
      // 而“parent”的策略是：当某一级所有**可选的**子节点被选中时，会显示该级的标签文本
      | 'parent-when-all-selected'
    showSelectAllButton?: boolean
  }>(),
  {
    prop: '',
    itemClass: '',
    itemStyle: '',
    maxTags: 3,
    required: false,
    // valueList
    placeholder: '请选择上线国家',
    options: undefined, // 默认为 undefined，表示使用内部默认选项
    disabledCountries: () => [], // 默认为空数组
    filterable: true,
    showSelectAllButton: false
  }
)

// 使用计算属性，根据是否传入外部选项决定使用哪个数据源
// 拷贝一份，避免多个地方同时使用一个源
const countryOptions = computed(() => {
  let options = []

  if (props.options) {
    // 如果外部传入了选项，使用外部选项
    options = cloneDeep(props.options)
  } else {
    // 否则使用默认选项
    options = cloneDeep(COUNTRY_OPTIONS)
  }

  // 处理禁用国家
  if (props.disabledCountries && props.disabledCountries.length > 0) {
    const disabledSet = new Set(
      // 禁用时，过滤掉已经选中的国家，避免选中的无法取消勾选
      props.disabledCountries.filter(
        item => !countryGroups.value.find(g => g?.includes(item))
      )
    )

    const disableOptions = (items: any[]) => {
      items.forEach(item => {
        if (
          disabledSet.has(item.value) &&
          !countryGroups.value.find(g => g?.includes(item.value))
        ) {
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
const countryGroups = defineModel<string[][]>()
const emit = defineEmits(['change'])

const isSelectAll = ref(false)

const leafCount = computed(() => {
  let count = 0
  const visit = (items: any[]) => {
    items.forEach(item => {
      if (!item.disabled && !item.children) {
        count++
      }
      if (item.children) {
        visit(item.children)
      }
    })
  }

  visit(countryOptions.value)
  return count
})

watch(
  () => countryGroups.value,
  v => {
    if (v.length === 0) {
      isSelectAll.value = false
    } else if (v.length === leafCount.value) {
      isSelectAll.value = true
    }
  }
)

// 选择全部
const handleSelectAll = (val: boolean) => {
  const res = []
  const list = []
  const visit = (items: any[], path: string[]) => {
    items.forEach(item => {
      if (!item.disabled && !item.children) {
        res.push([...path, item.value])
        list.push(item.value)
      }
      if (item.children) {
        visit(item.children, [...path, item.value])
      }
    })
  }

  if (val) {
    visit(countryOptions.value, [])
  }
  countryGroups.value = res
  emit('change', list)
}

/**
 * 如果选择了ALL，删掉其它选项，只保留ALL
 */
// watch(
//   () => countryGroups.value,
//   cs => {
//     if (cs?.find(c => c?.find(cc => cc === 'ALL'))) {
//       if (props.showSelectAllButton) {
//         isSelectAll.value = true
//       }
//     }
//   },
//   {
//     immediate: true,
//     once: true
//   }
// )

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
      countryGroups.value = [['ALL']]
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

/**
 * 解析标签文本
 * 只有当某一级的子节点（包括禁用的子节点）都被选中时，才会直接显示该级的标签文本
 * 例如：
 * --------------------------------
 * A
 *  -> A1 (启用) ✅
 *  -> A2 (启用) ✅
 *  -> A3 (启用) ✅
 * 回显标签为：A
 * --------------------------------
 * A
 *  -> A1 (启用) ✅
 *  -> A2 (禁用)
 *  -> A3 (启用) ✅
 * 回显标签为：A1
 * --------------------------------
 * @param tags 标签数组
 * @returns 标签文本
 */
const useParentWhenAllSelected = (tags: Tag[]) => {
  const groups = new Map<string, number>()
  const nodeMap = new Map<string, Tag['node']>()

  tags.forEach(({ node: { parent } }) => {
    if (parent) {
      const g = (groups.get(parent.value + '') || 0) + 1

      nodeMap.set(parent.value + '', parent)
      groups.set(parent.value + '', g)
    } else {
      const g = (groups.get('root') || 0) + 1

      groups.set('root', g)
    }
  })
  if (groups.size === 1) {
    const { value: group } = groups.entries().next()
    const parent = nodeMap.get(group[0])

    if (group[0] !== 'root' && parent?.children?.length === group[1]) {
      return parent.label
    }
  }
  return tags[0].text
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
      v-model="countryGroups"
      :placeholder="placeholder"
      :class="itemClass"
      :style="itemStyle"
      :filterable="filterable"
      :filter-method="filterMethod"
      clearable
      collapse-tags
      collapse-tags-tooltip
      :max-collapse-tags="maxTags"
      :show-all-levels="false"
      :props="{ multiple: true }"
      :options="countryOptions"
      :show-checked-strategy="
        ['parent', 'child'].includes(showCheckedStrategy)
          ? (showCheckedStrategy as CascaderComponentProps['showCheckedStrategy'])
          : undefined
      "
      @change="handleCountryChange"
    >
      <template #tag="{ data }">
        <el-tag
          v-if="data.length > 0"
          type="info"
        >
          {{ useParentWhenAllSelected(data) }}
        </el-tag>
      </template>

      <template
        v-if="showSelectAllButton"
        #header
      >
        <div class="ml-2.5">
          <el-checkbox
            v-model="isSelectAll"
            :disabled="disabledCountries.length === countryOptions.length"
            :indeterminate="isSelectAll && countryGroups.length !== leafCount"
            @change="handleSelectAll"
          >
            {{ t('buttons.selectAll') }}
          </el-checkbox>
        </div>
      </template>
    </el-cascader>
  </el-form-item>
</template>
