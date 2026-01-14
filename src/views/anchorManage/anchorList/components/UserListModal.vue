<script setup lang="ts">
import { getListData } from '@/api/userList'
import { message } from '@/utils/message'
import { optionArrayToMap } from '@kiti/utils'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

const visible = ref(false)
const currentRow = ref(null)
const filterDefaults = () => ({
  nickname: '',
  idNum: '',
  sex: ''
})

const queryParam = ref(filterDefaults())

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
  immediate: false,
  searchParams: queryParam,
  fetchApi: getListData,
  onError: err => {
    console.error(err)
    message(t('anchorList.getUserListFailed'), { type: 'error' })
  }
})

const rules = {
  idNum: [{ pattern: /^\d+$/, message: t('validator.onlyNumber') }]
}

const props = defineProps<{
  handleSelectUser: (params) => void
}>()

const sexOptions = [
  {
    label: t('common.male'),
    value: 1
  },
  {
    label: t('common.female'),
    value: 0
  }
]

const searchColumns: SearchColumns = [
  {
    label: t('common.userNickname'),
    prop: 'nickname'
  },
  {
    label: t('common.memberID'),
    prop: 'idNum'
  },
  {
    label: t('common.sex'),
    prop: 'sex',
    valueType: 'select',
    options: sexOptions
  }
]

const columns = [
  {
    type: 'index',
    label: '#',
    width: 60,
    fixed: 'left'
  },
  {
    label: t('common.memberID'),
    prop: 'idNum'
  },
  {
    label: t('common.userNickname'),
    prop: 'nickname'
  },
  {
    label: t('common.sex'),
    prop: 'sex',
    formatter: (row, column, cellValue) =>
      optionArrayToMap(sexOptions)[cellValue]
  },
  {
    label: t('common.avatar'),
    prop: 'avatar',
    slot: 'avatar',
    width: 80
  },
  {
    label: t('common.birthday'),
    prop: 'birthday'
  },
  {
    label: t('common.gold'),
    prop: 'gold'
  },
  {
    label: t('common.credits'),
    prop: 'goldBean'
  }
]

const onCurrentChange = row => {
  currentRow.value = row
}

const searchReset = () => {
  queryParam.value = filterDefaults()
  onSearch()
}

const open = () => {
  visible.value = true
  fetchData()
}

const handleOk = () => {
  if (!currentRow.value) {
    message(t('common.selectUser'), { type: 'warning' })
    return
  }
  props.handleSelectUser(currentRow.value)
  visible.value = false
}

const handleClose = () => {
  currentRow.value = null
  visible.value = false
}

defineExpose({ open })
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="t('menus.userList')"
    width="1200px"
  >
    <el-card>
      <PlusSearch
        v-model="queryParam"
        :rules="rules"
        :columns="searchColumns"
        :show-number="5"
        label-width="auto"
        label-position="right"
        @keydown.enter="onSearch"
        @search="onSearch"
        @reset="searchReset"
      />
    </el-card>

    <el-card class="mt-2">
      <PureTable
        border
        :header-cell-style="headerCellStyle"
        :columns="columns"
        :data="tableData"
        :pagination="pagination"
        :loading="loading"
        :loading-config="loadingConfig"
        highlight-current-row
        @current-change="onCurrentChange"
        @page-current-change="onPageCurrentChange"
        @page-size-change="onPageSizeChange"
      >
        <template #avatar="{ row }">
          <el-image
            style="width: 50px; height: 50px"
            :src="row.avatar"
            fit="cover"
          />
        </template>
      </PureTable>
    </el-card>

    <template #footer>
      <el-button
        type="info"
        @click="handleClose"
      >
        {{ t('buttons.close') }}
      </el-button>

      <el-button
        type="primary"
        @click="handleOk"
      >
        {{ t('buttons.confirm') }}
      </el-button>
    </template>
  </el-dialog>
</template>
