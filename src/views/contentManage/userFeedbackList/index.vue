<script setup lang="ts">
import { FilterType } from './types'
import UserFeedbackModal from './components/UserFeedbackModal.vue'
import { getList } from '@/api/contentMange/userFeedbackList'
import { getPageConfig } from './pageConfig'
import { message } from '@/utils/message'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

defineOptions({
  name: 'UserFeedbackList'
})

const filterDefaults = () => ({
  feedbackType: null,
  handleFlag: null,
  time: null,
  content: null
})

const searchForm = ref<FilterType>(filterDefaults())
const UserFeedbackModalRef = ref<typeof UserFeedbackModal>()
const { searchColumns, tableColumns } = getPageConfig()

const handleFormatParams = (params, pagination) => {
  const paramsVal = {
    ...params,
    pageNo: pagination.currentPage,
    pageSize: pagination.pageSize
  }

  if (params?.time) {
    paramsVal.startTime = params.time[0]
    paramsVal.endTime = params.time[1]
  }

  delete paramsVal.time
  return paramsVal
}

const {
  loading,
  loadingConfig,
  headerCellStyle,
  pagination,
  tableData,
  refreshKeepPage,
  onPageCurrentChange,
  onPageSizeChange,
  onSearch
} = useTable({
  searchParams: searchForm,
  fetchApi: getList,
  transformParams: handleFormatParams,
  onError: err => {
    console.error(err)
    message(t('tips.searchFailed'), { type: 'error' })
  }
})

const handleReset = () => {
  searchForm.value = filterDefaults()
  onSearch()
}

const handleEdit = row => {
  UserFeedbackModalRef.value.editFeedback(row)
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
        :title="t('menus.userFeedbackList')"
        :columns="tableColumns"
        @refresh="refreshKeepPage"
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
            <template #imgUrlSlot="{ row }">
              <div v-if="row.imgUrl">
                <el-image
                  v-for="(img, imgIndex) in row.imgUrl.split(',')"
                  :key="imgIndex"
                  :preview-src-list="row.imgUrl.split(',')"
                  :initial-index="+imgIndex"
                  show-progress
                  :preview-teleported="true"
                  fit="cover"
                  :teleported="true"
                  style="
                    width: 48px;
                    height: 48px;
                    margin-top: 5px;
                    margin-right: 5px;
                    cursor: pointer;
                    border: 1px solid #dcdfe6;
                    border-radius: 4px;
                  "
                  :src="img.trim()"
                />
              </div>

              <div v-else>-</div>
            </template>

            <template #operation="{ row }">
              <CustomButton
                scene="operation"
                type="primary"
                @click="handleEdit(row)"
              >
                {{ t('userFeedbackList.handle') }}
              </CustomButton>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>

    <UserFeedbackModal
      ref="UserFeedbackModalRef"
      :fetchData="refreshKeepPage"
    />
  </div>
</template>
