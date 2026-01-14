<script setup lang="ts">
import { Download, Plus } from '@element-plus/icons-vue'
import BeautyLicenseModal from './components/BeautyLicenseModal.vue'
import { ListFilter } from './types'
import { getList } from '@/api/liveManage/beautyLicenseList'
import { getPageConfig } from './pageConfig'
import { message } from '@/utils/message'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

defineOptions({
  name: 'BeautyLicenseList'
})

const filterDefaults = () => ({
  name: null,
  enabled: null
})

const searchForm = ref<ListFilter>(filterDefaults())
const beautyLicenseModalRef = ref<typeof BeautyLicenseModal>()
const { searchColumns, tableColumns } = getPageConfig()

const {
  loading,
  loadingConfig,
  headerCellStyle,
  pagination,
  tableData,
  onPageCurrentChange,
  onPageSizeChange,
  onSearch
} = useTable({
  searchParams: searchForm,
  fetchApi: getList,
  onError: err => {
    console.error(err)
    message(t('beautyLicenseList.getListFail'), { type: 'error' })
  }
})

const handleReset = () => {
  searchForm.value = filterDefaults()
  onSearch()
}

const handleAddLicense = () => {
  beautyLicenseModalRef.value.addLicense()
}

const handleEditLicense = row => {
  beautyLicenseModalRef.value.editLicense(row)
}

const handleDownloadLicense = row => {
  window.open(row.fileUrl)
}
</script>

<template>
  <div>
    <el-card>
      <PlusSearch
        v-model="searchForm"
        :has-unfold="false"
        :columns="searchColumns"
        label-width="auto"
        label-position="right"
        @keydown.enter="onSearch"
        @search="onSearch"
        @reset="handleReset"
      />
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :title="t('menus.beautyLicenseList')"
        :columns="tableColumns"
        @refresh="onSearch"
      >
        <template #buttons>
          <el-button
            type="primary"
            :icon="Plus"
            @click="handleAddLicense"
          >
            {{ t('beautyLicenseList.addLicense') }}
          </el-button>
        </template>

        <template #default="{ size, dynamicColumns }">
          <PureTable
            border
            :header-cell-style="headerCellStyle"
            row-key="id"
            align-whole="center"
            :data="tableData"
            :size="size"
            :columns="dynamicColumns"
            :pagination="pagination"
            :loading="loading"
            :loading-config="loadingConfig"
            @page-current-change="onPageCurrentChange"
            @page-size-change="onPageSizeChange"
          >
            <template #fileUrl="{ row }">
              <el-button
                v-if="row.fileUrl"
                type="primary"
                link
                :icon="Download"
                @click="handleDownloadLicense(row)"
              >
                {{ t('beautyLicenseList.downloadLicense') }}
              </el-button>

              <span v-else>-</span>
            </template>

            <template #operation="{ row }">
              <el-space>
                <el-button
                  link
                  type="primary"
                  @click="handleEditLicense(row)"
                >
                  {{ t('buttons.edit') }}
                </el-button>
              </el-space>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>

    <BeautyLicenseModal
      ref="beautyLicenseModalRef"
      :fetchData="onSearch"
    />
  </div>
</template>
