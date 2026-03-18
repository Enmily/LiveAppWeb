<script setup lang="ts">
import { BusinessConfigRecord, BusinessConfigSearchParams } from '../types'
import BsnCfgEditModal from './BsnCfgEditModal.vue'
import { getBusinessConfigList } from '@/api/platform/whiteBlackList'
import { getPageConfig } from '../pageConfig'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

const { businessConfigTableColumns } = getPageConfig()
const { tableData, loading, loadingConfig, headerCellStyle, onSearch } =
  useTable<BusinessConfigSearchParams, BusinessConfigRecord>({
    fetchApi: (params: BusinessConfigSearchParams) =>
      getBusinessConfigList(params)
        // 接口没有处理分页，这里将结果包装一下，模拟分页结果以兼容PureTable组件
        .then(res => ({
          ...res.data,
          result: {
            current: 1,
            pageSize: res.result.length,
            total: res.result.length,
            records: res.result
          }
        })),
    immediate: true,
    paginationConfig: {
      disabled: true
    }
  })

const editModalRef = ref<InstanceType<typeof BsnCfgEditModal>>()

// 新增
const handleAdd = () => {
  editModalRef.value?.open()
}

defineExpose({
  onSearch
})
</script>

<template>
  <div class="p-5">
    <el-card>
      <PureTableBar
        min-height="50vh"
        max-height="68vh"
        :title="t('whiteBlackList.businessConfigTitle')"
        :columns="businessConfigTableColumns"
        @refresh="onSearch"
      >
        <template #buttons>
          <el-button
            type="primary"
            @click="handleAdd"
          >
            <template #icon><IconifyIconOnline icon="ep:plus" /></template>
            {{ t('buttons.add') }}
          </el-button>
        </template>

        <template v-slot="{ size, dynamicColumns }">
          <PureTable
            align-whole="center"
            row-key="id"
            border
            :header-cell-style="headerCellStyle"
            :size="size"
            :data="tableData"
            :columns="dynamicColumns"
            :loading="loading"
            :loading-config="loadingConfig"
            label-width="auto"
          >
            <template #operation="{ row }">
              <el-space direction="vertical">
                <el-button
                  link
                  type="primary"
                  @click="editModalRef?.open(row)"
                >
                  {{ t('buttons.edit') }}
                </el-button>
              </el-space>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>

    <!-- 编辑弹窗 -->
    <BsnCfgEditModal
      ref="editModalRef"
      @success="onSearch"
    />
  </div>
</template>
