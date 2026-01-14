<script setup lang="ts">
import {
  FilterParams,
  GiftPackageConfig
} from '@/views/gift/packageConfig/type'
import {
  GiftPackageStatus,
  buildColumns,
  buildSearchColumns
} from '@/views/gift/packageConfig/config'
import { getList } from '@/api/gift/packageConfig'

import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

defineOptions({ name: 'DistributionListModal' })

const emit = defineEmits<{ confirm: [selectedRows: GiftPackageConfig[]] }>()

const filterDefaults = (): FilterParams => ({
  id: undefined,
  type: undefined,
  status: undefined
})
const filter = ref<FilterParams>(filterDefaults())

// 组件实例
const packageGiftListModalRef = ref()
const open = () => {
  packageGiftListModalRef.value?.open()
}

const { locale } = useI18n()
const tableColumns = computed<TableColumnList>(() => {
  // 依赖当前语言，使列在切换语言时重建
  void locale.value
  return [
    {
      type: 'selection',
      align: 'left',
      selectable: row => row.status === GiftPackageStatus.ON
    },
    ...buildColumns().slice(0, -1)
  ]
})

const searchColumns = computed(() => {
  void locale.value
  return buildSearchColumns()
})

// 选择礼物包裹后，填充到对应行的物品ID、物品类型、物品名称、预览图
const handleSelectPackageGift = (selectedRows: GiftPackageConfig[]) => {
  emit('confirm', selectedRows)
}

defineExpose({ open })
</script>

<template>
  <ListModal
    ref="packageGiftListModalRef"
    row-key="id"
    :title="$t('dressUp.distribution.packageGiftList.title')"
    search-label-width="auto"
    :multi-selectable="true"
    :search-columns="searchColumns"
    :table-columns="tableColumns"
    :search-params="filter as any"
    :fetch-api="getList"
    @confirm="handleSelectPackageGift"
  >
    <template #icon="{ row }">
      <el-image
        v-if="row.icon"
        :src="row.icon"
        :preview-src-list="[row.icon]"
        preview-teleported
        fit="contain"
        class="w-[60px] h-[60px] rounded"
      />

      <span v-else>-</span>
    </template>
  </ListModal>
</template>
