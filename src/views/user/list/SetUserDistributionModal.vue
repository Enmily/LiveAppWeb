<script setup lang="ts">
import { editInviteRecord, getListData } from '@/api/UserList'
import { inject, reactive, ref } from 'vue'
import type { ElTable } from 'element-plus'
import { UserListTableRow } from '@/types/user'
import { message } from '@/utils/message'

const visible = ref(false)
const confirmLoading = ref(false)
const recordUp = ref<UserListTableRow>()
const dataSource = ref([])
const tableRef = ref<InstanceType<typeof ElTable>>()

const queryParam = reactive({
  idNum: '',
  nickname: '',
  realName: '',
  mobile: '',
  notId: ''
})

const searchColumns: PlusColumnsType = [
  {
    label: '会员 ID',
    prop: 'idNum',
    width: 100,
    align: 'center'
  },
  {
    label: '用户昵称',
    prop: 'nickname',
    width: 150,
    align: 'center'
  },
  {
    label: '用户姓名',
    prop: 'realName',
    width: 80,
    align: 'center'
  },
  {
    label: '手机号',
    prop: 'mobile',
    width: 110,
    align: 'center'
  }
]

const columns = [
  {
    label: '会员 ID',
    prop: 'idNum',
    align: 'center'
  },
  {
    label: '用户昵称',
    prop: 'nickname',
    align: 'center'
  },
  {
    label: '用户姓名',
    prop: 'realName',
    align: 'center'
  },
  {
    label: '手机号',
    prop: 'mobile',
    minWidth: 110,
    align: 'center'
  },
  {
    label: '注册城市',
    prop: 'registerCity',
    minWidth: 100,
    align: 'center'
  }
]

const pagination = reactive({
  currentPage: 1,
  pageSize: 20,
  total: 0,
  pageSizes: [20, 40, 60]
})
const currentRow = ref()
const loading = ref(false)

const loadData = () => {
  loading.value = true
  const params = {
    ...queryParam,
    pageNo: pagination.currentPage,
    pageSize: pagination.pageSize
  }

  getListData(params)
    .then(res => {
      if (res.success) {
        dataSource.value = res.result.records || []
        pagination.total = res.result.total || 0
      }
    })
    .finally(() => {
      loading.value = false
    })
}

const searchQuery = () => {
  if (recordUp.value) {
    queryParam.notId = recordUp.value.id
  }
  pagination.currentPage = 1
  loadData()
}

const searchReset = () => {
  queryParam.idNum = ''
  queryParam.nickname = ''
  queryParam.realName = ''
  queryParam.mobile = ''
  queryParam.notId = ''
  loadData()
}

const open = record => {
  recordUp.value = record
  visible.value = true
  searchQuery()
}

const handleFetchData: () => Promise<void> = inject('fetchData')

const handleOk = () => {
  if (!currentRow.value) {
    message('请选择上级用户！', { type: 'warning' })
    return
  }
  if (recordUp.value && currentRow.value.id === recordUp.value.id) {
    message('自己不能是自己的上级！', { type: 'warning' })
    return
  }
  confirmLoading.value = true
  const formData = {
    inviteIdNum: recordUp.value?.inviteIdNum || '',
    idNum: recordUp.value?.idNum || '',
    userId: currentRow.value.id
  }

  return editInviteRecord(formData)
    .then(async res => {
      if (res.success) {
        message('设置成功', { type: 'success' })
        visible.value = false
        await handleFetchData()
      } else {
        message('设置失败', { type: 'warning' })
      }
    })
    .finally(() => {
      confirmLoading.value = false
    })
}

const onPageChange = page => {
  pagination.currentPage = page
  loadData()
}

const handleCurrentChange = val => {
  currentRow.value = val
}

defineExpose({ open })
</script>

<template>
  <el-dialog
    v-model="visible"
    title="修改上级"
    :width="1000"
  >
    <el-card style="margin-bottom: 20px">
      <PlusSearch
        v-model="queryParam"
        :columns="searchColumns"
        :show-number="5"
        label-width="100"
        label-position="right"
        @search="searchQuery"
        @reset="searchReset"
      />
    </el-card>
    <el-card>
      <PureTable
        ref="tableRef"
        border
        :columns="columns"
        :data="dataSource"
        :pagination="pagination"
        :loading="loading"
        highlight-current-row
        @page-current-change="onPageChange"
        @current-change="handleCurrentChange"
      />
    </el-card>
    <template #footer>
      <el-button
        type="info"
        @click="visible = false"
      >
        关闭
      </el-button>
      <el-button
        type="primary"
        :loading="confirmLoading"
        @click="handleOk"
      >
        确定
      </el-button>
    </template>
  </el-dialog>
</template>
