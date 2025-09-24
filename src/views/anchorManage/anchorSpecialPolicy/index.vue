<script setup lang="ts">
import {
  cancelAnchorSpecialPolicyApi,
  getList,
  queryAnchorSpecialPolicyByAreaCode
} from '@/api/anchorManage/anchorSpecialPolicy'
import { ref, watch } from 'vue'
import { ListFilter } from './types'
import { Plus } from '@element-plus/icons-vue'
import PolicyModal from './components/PolicyModal.vue'
import { getPageConfig } from './pageConfig'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

const filterDefaults = () => ({
  anchorIdNum: null,
  areaCode: null,
  productId: null,
  status: null
})

const rules = {
  anchorIdNum: [{ pattern: /^\d+$/, message: t('validator.onlyNumber') }]
}

const productIdList = ref([])
const searchForm = ref<ListFilter>(filterDefaults())
const policyModalRef = ref<typeof PolicyModal>()
const pageConfig = getPageConfig()

// 监听searchForm.areaCode变化，获取对应的productIdList
watch(
  () => searchForm.value.areaCode,
  async newAreaCode => {
    if (newAreaCode) {
      try {
        const res = await queryAnchorSpecialPolicyByAreaCode({
          areaCode: newAreaCode
        })

        if (res.resultCode === 1) {
          productIdList.value = res.result || []
        } else {
          productIdList.value = []
          message(res.message, { type: 'warning' })
        }
      } catch (error) {
        productIdList.value = []
        message(t('tips.searchFailed'), { type: 'error' })
      }
    } else {
      productIdList.value = []
      searchForm.value.productId = null
    }
  },
  { immediate: false }
)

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

const handleDelete = async row => {
  try {
    const res = await cancelAnchorSpecialPolicyApi({
      id: row.id,
      areaCode: row.areaCode,
      productId: row.productId,
      anchorIdNum: row.anchorIdNum
    })

    if (res.resultCode === 1) {
      message(t('tips.operateSuccess'), { type: 'success' })
      onSearch()
    } else {
      message(res.message, { type: 'warning' })
    }
  } catch (error) {
    console.error(error)
  }
}

const handleAddPolicy = () => {
  policyModalRef.value?.addPolicy()
}

const handleEditPolicy = row => {
  policyModalRef.value?.editPolicy(row)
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
      >
        <template #plus-field-productId>
          <el-select
            v-model="searchForm.productId"
            clearable
            :placeholder="t('anchorSpecialPolicy.pleasePolicy')"
          >
            <el-option
              v-for="item in productIdList"
              :key="item.productId"
              :label="item.productName"
              :value="item.productId"
            />
          </el-select>
        </template>
      </PlusSearch>
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :title="t('menus.anchorSpecialPolicy')"
        :columns="pageConfig.tableColumns"
        @refresh="fetchData"
      >
        <template #buttons>
          <el-button
            type="primary"
            :icon="Plus"
            @click="handleAddPolicy"
          >
            {{ t('buttons.add') }}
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
            <template #operation="{ row }">
              <el-space v-if="row.status === 1">
                <el-button
                  link
                  type="primary"
                  @click="handleEditPolicy(row)"
                >
                  {{ t('buttons.edit') }}
                </el-button>

                <el-popconfirm
                  :title="t('tips.confirmDelete')"
                  placement="top"
                  @confirm="handleDelete(row)"
                >
                  <template #reference>
                    <el-button
                      link
                      type="primary"
                    >
                      {{ t('buttons.cancel') }}
                    </el-button>
                  </template>
                </el-popconfirm>
              </el-space>

              <span v-else>-</span>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>

    <PolicyModal
      ref="policyModalRef"
      :fetchData="fetchData"
    />
  </div>
</template>
