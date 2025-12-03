<script setup lang="ts">
import {
  activityMemberExportApi,
  teamPageListApi
} from '@/api/game/gameActivityConfig'
import { formatToken, getToken } from '@/utils/auth'
import { ref, watch } from 'vue'
import TeamOperationModal from './TeamOperateModal.vue'
import { getActivityAreaOptions } from '../columnsConfig'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

defineOptions({
  name: 'TeamManageModal'
})

const emits = defineEmits<{
  confirm: []
  cancel: []
}>()

const teamOperateModalRef = ref<typeof TeamOperationModal>()
const uploadLoading = ref(false)
const visible = ref(false)
const pageLoading = ref(false)
const formRef = ref<ElFormInstance>()
const uploadRef = ref()

type FormModel = {
  teamRegion: string
}

const formData = ref<FormModel>({
  teamRegion: 'TR'
})

const resetForm = () => {
  formRef.value?.resetFields()
}

const close = () => {
  resetForm()
  visible.value = false
  tableData.value = []
}

const handleFormatParams = (params, pagination?) => {
  const paramsVal = {
    pageNo: pagination.currentPage,
    pageSize: pagination.pageSize,
    req: {
      ...params
    }
  }

  return paramsVal
}

const {
  fetchData,
  pagination,
  tableData,
  loading,
  loadingConfig,
  headerCellStyle,
  onPageCurrentChange,
  onPageSizeChange,
  onSearch
} = useTable({
  fetchApi: teamPageListApi,
  transformParams: handleFormatParams,
  searchParams: formData,
  immediate: false
})

const tableColumns = [
  {
    label: t('gameActivityConfig.teamName'),
    prop: 'teamName',
    width: 100
  },
  {
    label: t('gameActivityConfig.captain'),
    prop: 'teamLeaderNumId',
    width: 100
  },
  {
    label: t('gameActivityConfig.members'),
    prop: 'members',
    minWidth: 250,
    formatter: (row: any) => row.memberIdNumList?.join('|') || '-'
  }
]

const handleTeamOperation = () => {
  teamOperateModalRef.value.open()
}

const handleUploadBefore = () => {
  uploadLoading.value = true
  return true
}

const tokenHeader = ref({
  Authorization: formatToken(getToken().token || '')
})

const handleUploadSuccess = response => {
  uploadLoading.value = false
  uploadRef.value?.clearFiles()
  if (response.resultCode === 1) {
    message('文件上传成功', { type: 'success' })
    fetchData()
  } else {
    message(response.message, { type: 'error' })
  }
}

const handleUploadError = error => {
  uploadLoading.value = false
  uploadRef.value?.clearFiles()
  message(error.message, { type: 'error' })
}

const handleExportMenu = async (type: 'export' | 'tpl') => {
  try {
    await activityMemberExportApi({
      forTemplate: type === 'tpl' ? 1 : null,
      teamRegion: formData.value.teamRegion
    })

    message(t('tips.operateSuccess'), { type: 'success' })
  } catch (error) {}
}

const open = async () => {
  visible.value = true
  formData.value = {
    teamRegion: 'TR'
  }
}

defineExpose({
  open,
  close
})

watch(
  () => visible.value,
  v => {
    if (v) {
      onSearch()
    } else {
      tableData.value = []
    }
  }
)
</script>

<template>
  <el-dialog
    v-model="visible"
    width="900px"
    :title="t('gameActivityConfig.teamManage')"
    :close-on-click-modal="false"
    @closed="close"
  >
    <el-form
      ref="formRef"
      v-loading="pageLoading"
      :model="formData"
      label-position="right"
      label-width="auto"
    >
      <el-form-item
        :label="t('gameActivityConfig.activityArea')"
        prop="teamRegion"
      >
        <el-select
          v-model="formData.teamRegion"
          style="width: 100%"
          @change="onSearch"
        >
          <el-option
            v-for="option in getActivityAreaOptions()"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item
        :label="t('gameActivityConfig.activityParticipationTeamInfo')"
        prop="teamInfo"
        class="required-field"
      >
        <el-space>
          <el-upload
            ref="uploadRef"
            accept=".xlsx, .xls"
            action="/kiti-newadmin/api/teamManage/teamsImport"
            :data="formData"
            :headers="tokenHeader"
            :limit="1"
            :before-upload="handleUploadBefore"
            :on-success="handleUploadSuccess"
            :on-error="handleUploadError"
            :show-file-list="false"
          >
            <template #trigger>
              <el-button
                type="primary"
                :loading="uploadLoading"
              >
                {{ t('gameActivityConfig.assignMenu') }}
              </el-button>
            </template>
          </el-upload>

          <el-button @click="handleExportMenu('export')">
            {{ t('gameActivityConfig.exportMenu') }}
          </el-button>

          <el-button @click="handleExportMenu('tpl')">
            {{ t('gameActivityConfig.downloadTemplate') }}
          </el-button>
          <!--
          <el-button @click="handleTeamOperation">
            {{ t('gameActivityConfig.teamOperation') }}
          </el-button> -->
        </el-space>

        <PureTable
          class="mt-2"
          border
          row-key="id"
          align-whole="center"
          max-height="50vh"
          :data="tableData"
          :loading="loading"
          :loading-config="loadingConfig"
          :header-cell-style="headerCellStyle"
          :pagination="pagination"
          :columns="tableColumns"
          @page-current-change="onPageCurrentChange"
          @page-size-change="onPageSizeChange"
        />
      </el-form-item>
    </el-form>

    <TeamOperationModal
      ref="teamOperateModalRef"
      @confirm="fetchData"
    />
  </el-dialog>
</template>
