<script setup lang="ts">
import { getList, referrerEquipmentApi } from '@/api/userManage/equipmentList'
import { EquipmentListFilter } from './types'
import { getPageConfig } from './pageConfig'
import { message } from '@/utils/message'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

defineOptions({
  name: 'EquipmentList'
})

const filterDefaults = () => ({
  nickname: '',
  idNum: null,
  loginClient: '',
  digitalUnionDeviceId: '',
  clientStatus: ''
})

const rules = {
  idNum: [{ pattern: /^\d+$/, message: t('validator.onlyNumber') }]
}

const searchForm = ref<EquipmentListFilter>(filterDefaults())
const pageConfig = getPageConfig()

const {
  loading,
  loadingConfig,
  headerCellStyle,
  pagination,
  tableData,
  fetchData,
  onPageCurrentChange,
  onPageSizeChange,
  onSearch
} = useTable({
  searchParams: searchForm,
  fetchApi: getList,
  onError: err => {
    console.error(err)
    message(t('tips.searchFailed'), { type: 'error' })
  }
})

const handleReset = () => {
  searchForm.value = filterDefaults()
  onSearch()
}

const handleUser = async (record, type) => {
  try {
    const res = await referrerEquipmentApi({
      clientStatus: type,
      loginClient: record.loginClient,
      idNum: record.idNum
    })

    if (res.success) {
      message(t('tips.operateSuccess'), { type: 'success' })
      fetchData()
    }
  } catch (error) {
    console.error(error)
  }
}
</script>

<template>
  <div>
    <el-card>
      <PlusSearch
        v-model="searchForm"
        :rules="rules"
        need-validate
        :hasUnfold="false"
        :columns="pageConfig.searchColumns"
        label-width="auto"
        label-position="right"
        :has-error-tip="false"
        @search="onSearch"
        @reset="handleReset"
      />
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :title="t('menus.equipmentList')"
        :columns="pageConfig.tableColumns"
        @refresh="fetchData"
      >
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
            <template #avatar="{ row }">
              <el-avatar
                shape="square"
                :src="row.avatar"
              />
            </template>

            <template #operation="{ row }">
              <el-button
                v-if="row.clientStatus === 0"
                link
                type="primary"
                @click="handleUser(row, 1)"
              >
                {{ t('equipmentList.ban') }}
              </el-button>

              <el-button
                v-if="row.clientStatus === 1"
                link
                type="primary"
                @click="handleUser(row, 0)"
              >
                {{ t('equipmentList.unban') }}
              </el-button>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>
  </div>
</template>
