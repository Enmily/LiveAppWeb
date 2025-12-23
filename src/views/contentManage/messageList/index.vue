<script setup lang="ts">
import { deleteMessage, queryList } from '@/api/contentManage/messageList'
import { ListFilter } from './types'
import MessageModal from './components/MessageModal.vue'
import { getPageConfig } from './pageConfig'
import { message } from '@/utils/message'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

defineOptions({
  name: 'MessageList'
})

const filterDefaults = () => ({
  title: '',
  content: '',
  messageType: null,
  status: null
})

const { searchColumns, tableColumns } = getPageConfig()
const modalForm = ref<typeof MessageModal>()
const isEdit = ref(false)
const searchForm = ref<ListFilter>(filterDefaults())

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
  paginationConfig: {
    pageSize: 20,
    pageSizes: [20, 30, 50, 100]
  },
  fetchApi: queryList,
  onError: err => {
    message(t('tips.searchFailed'), { type: 'error' })
  }
})

const handleReset = () => {
  searchForm.value = filterDefaults()
  onSearch()
}

const handleDelete = async id => {
  try {
    const res = await deleteMessage({ id })

    if (res.success) {
      message(res.message, { type: 'success' })
      onSearch()
    } else {
      message(res.message, { type: 'warning' })
    }
  } catch (error) {
    message(t('tips.operateFailed'), { type: 'error' })
  }
}

const handleEdit = row => {
  isEdit.value = true
  modalForm.value.handleEdit(row)
}

const handleAdd = () => {
  isEdit.value = false
  modalForm.value.handleAdd()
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
        :title="t('menus.messageList')"
        :columns="tableColumns"
        @refresh="onSearch"
      >
        <template #buttons>
          <el-button
            type="primary"
            @click="handleAdd"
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
            :size="size"
            :data="tableData"
            :columns="dynamicColumns"
            :pagination="pagination"
            :loading="loading"
            :loading-config="loadingConfig"
            @page-current-change="onPageCurrentChange"
            @page-size-change="onPageSizeChange"
          >
            <template #operation="{ row }">
              <template v-if="row.status === 0">
                <el-button-group>
                  <el-button
                    link
                    type="primary"
                    @click="handleEdit(row)"
                  >
                    {{ t('buttons.edit') }}
                  </el-button>

                  <el-popconfirm
                    :title="t('messageList.tips.confirmAbort')"
                    placement="top"
                    @confirm="handleDelete(row.id)"
                  >
                    <template #reference>
                      <el-button
                        type="danger"
                        link
                      >
                        {{ t('messageList.buttons.abort') }}
                      </el-button>
                    </template>
                  </el-popconfirm>
                </el-button-group>
              </template>

              <template v-else>-</template>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>

    <MessageModal
      ref="modalForm"
      :isEdit="isEdit"
      :handlePageList="onSearch"
    />
  </div>
</template>
