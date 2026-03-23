<script setup lang="ts">
import { dictSearchParams, getPageConfig } from './pageConfig'
import DictList from './components/DictList.vue'
import { ref } from 'vue'

defineOptions({
  name: 'DictManage'
})

const { searchColumns } = getPageConfig()

const dictListRef = ref<InstanceType<typeof DictList>>()

const handleSearch = () => {
  dictListRef.value?.onSearch()
}
</script>

<template>
  <div class="dict-manage-page">
    <el-card>
      <PlusSearch
        v-model="dictSearchParams"
        :has-unfold="false"
        :columns="searchColumns"
        label-width="auto"
        label-position="right"
        @keydown.enter="handleSearch"
        @search="handleSearch"
        @reset="handleSearch"
      />
    </el-card>

    <el-card class="mt-2">
      <DictList ref="dictListRef" />
    </el-card>
  </div>
</template>

<style scoped lang="scss">
.dict-manage-page {
  padding: 1rem;
}
</style>
