<script setup lang="ts">
import { onBeforeMount, onMounted, ref } from 'vue'
import type { TabPaneName } from 'element-plus'

import { loadI18nModule, t } from '@/plugins/i18n'
import FilterList from './filter/components/FilterList.vue'
import OperationLogList from './operationLog/components/OperationLogList.vue'
import WhitelistList from './whitelist/components/WhitelistList.vue'

defineOptions({
  name: 'WhiteListCenter'
})

const filterListRef = ref<InstanceType<typeof FilterList>>()
const whitelistListRef = ref<InstanceType<typeof WhitelistList>>()
const operationLogListRef = ref<InstanceType<typeof OperationLogList>>()

const activeTab = ref('filter')
const i18nReady = ref(false)

onBeforeMount(async () => {
  await loadI18nModule('whiteListCenter')
  i18nReady.value = true
})

const handleTabChange = (name: TabPaneName) => {
  if (name === 'filter') {
    filterListRef.value?.onSearch()
  } else if (name === 'whitelist') {
    whitelistListRef.value?.onSearch()
  } else if (name === 'operationLog') {
    operationLogListRef.value?.onSearch()
  }
}

onMounted(() => {
  handleTabChange(activeTab.value)
})
</script>

<template>
  <div
    v-if="i18nReady"
    class="white-list-center-page"
  >
    <el-tabs
      v-model="activeTab"
      class="w-full"
      @tab-change="handleTabChange"
    >
      <el-tab-pane
        :label="t('whiteListCenter.tab.filter')"
        name="filter"
      />

      <el-tab-pane
        :label="t('whiteListCenter.tab.whitelist')"
        name="whitelist"
      />

      <el-tab-pane
        :label="t('whiteListCenter.tab.operationLog')"
        name="operationLog"
      />
    </el-tabs>

    <FilterList
      v-show="activeTab === 'filter'"
      ref="filterListRef"
    />

    <WhitelistList
      v-show="activeTab === 'whitelist'"
      ref="whitelistListRef"
    />

    <OperationLogList
      v-show="activeTab === 'operationLog'"
      ref="operationLogListRef"
    />
  </div>
</template>
