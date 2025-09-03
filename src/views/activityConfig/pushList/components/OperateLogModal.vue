<script setup lang="ts">
import dayjs from 'dayjs'
import { message } from '@/utils/message'
import { queryRecordLog } from '@/api/activityConfig/pushList'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

const visible = ref(false)

const queryParam = ref({
  pushOperationId: ''
})

// 包装API函数以适配非分页模式的类型要求
const fetchRecordLogData = async (): Promise<any> => {
  const response = await queryRecordLog(queryParam.value)

  return {
    ...response,
    result: response.result || []
  }
}

const { loading, loadingConfig, headerCellStyle, tableData, fetchData } =
  useTable({
    immediate: false,
    isPagination: false,
    searchParams: queryParam,
    fetchNonPaginationApi: () => fetchRecordLogData(), // 非分页API函数
    onError: err => {
      console.error(err)
      message(err, { type: 'error' })
    }
  })

const columns = [
  {
    label: t('pushList.createTime'),
    prop: 'createTime',
    formatter: (row, column, cellValue) =>
      dayjs(cellValue).format('YYYY-MM-DD HH:mm:ss')
  },
  {
    label: t('common.remark'),
    prop: 'remark'
  },
  {
    label: t('pushList.operator'),
    prop: 'createBy'
  }
]

const open = (params: any) => {
  visible.value = true
  queryParam.value = {
    pushOperationId: params.id
  }
  fetchData()
}

const handleClose = () => {
  visible.value = false
}

defineExpose({ open })
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="t('pushList.operationRecord')"
    width="900px"
  >
    <PureTable
      border
      :header-cell-style="headerCellStyle"
      :columns="columns"
      :data="tableData"
      :loading="loading"
      :loading-config="loadingConfig"
      highlight-current-row
    />

    <template #footer>
      <el-button
        type="info"
        @click="handleClose"
      >
        {{ t('buttons.close') }}
      </el-button>
    </template>
  </el-dialog>
</template>
