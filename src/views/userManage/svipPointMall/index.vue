<script setup lang="ts">
import MallItemList from './components/MallItemList.vue'
import MallItemRegionSortView from './components/MallItemRegionSortView.vue'
import type { RegionSortFocusRequest } from './regionSort.types'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'

defineOptions({ name: 'SvipPointMall' })

const activeTab = ref('products')
const regionSortFocus = ref<RegionSortFocusRequest | null>(null)

const handleGoRegionSorting = (payload: RegionSortFocusRequest) => {
  regionSortFocus.value = payload
  activeTab.value = 'regionSorting'
}
</script>

<template>
  <div class="svip-point-mall-page">
    <el-tabs
      v-model="activeTab"
      type="card"
    >
      <el-tab-pane
        :label="t('svipPointMall.main.tabs.products')"
        name="products"
        lazy
      >
        <MallItemList @go-region-sorting="handleGoRegionSorting" />
      </el-tab-pane>

      <el-tab-pane
        :label="t('svipPointMall.main.tabs.regionSorting')"
        name="regionSorting"
        lazy
      >
        <MallItemRegionSortView :focus-request="regionSortFocus" />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<style lang="scss" scoped>
.svip-point-mall-page {
  padding: 20px;
  background-color: #fff;
}
</style>
