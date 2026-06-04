<script setup lang="ts">
import { ref } from 'vue'

import { useTable } from '@/hooks/useTable'

import type { BigRWhitelistRecord, BigRWhitelistSearchParams } from './types'
import { getBigRWhitelistList } from '@/api/platform/bigRWhitelist'
import { getPageConfig } from './pageConfig'
import { t } from '@/plugins/i18n'

import BigRWhitelistAddModal from './components/BigRWhitelistAddModal.vue'

const { bigRWhitelistTableColumns } = getPageConfig()

const searchForm = ref<BigRWhitelistSearchParams>({})

const addModalRef = ref<InstanceType<typeof BigRWhitelistAddModal>>()

const {
  tableData,
  loading,
  loadingConfig,
  headerCellStyle,
  onSearch,
  fetchData
} = useTable<BigRWhitelistSearchParams, BigRWhitelistRecord>({
  searchParams: searchForm,
  isPagination: false,
  fetchNonPaginationApi: async () =>
    getBigRWhitelistList() as unknown as Promise<
      ApiBaseResponse<BigRWhitelistRecord[]>
    >,
  immediate: true
})

defineExpose({
  onSearch
})
</script>

<template>
  <div class="big-r-whitelist-page p-5">
    <el-card>
      <PureTableBar
        :title="t('bigRWhitelist.listTitle')"
        :columns="bigRWhitelistTableColumns"
        @refresh="onSearch"
      >
        <template #buttons>
          <CustomButton
            preset="add"
            @click="addModalRef?.open()"
          />
        </template>

        <template #default="{ size, dynamicColumns }">
          <PureTable
            min-height="50vh"
            max-height="68vh"
            align-whole="center"
            row-key="id"
            border
            :header-cell-style="headerCellStyle"
            :size="size"
            :data="tableData"
            :columns="dynamicColumns"
            :loading="loading"
            :loading-config="loadingConfig"
          />
        </template>
      </PureTableBar>
    </el-card>

    <BigRWhitelistAddModal
      ref="addModalRef"
      @ok="fetchData"
    />
  </div>
</template>
