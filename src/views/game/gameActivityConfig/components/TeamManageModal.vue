<script setup lang="ts">
import type { TeamPageListItem, TeamPageListParams } from '../types'
import {
  activityMemberExportApi,
  teamPageListApi
} from '@/api/game/gameActivityConfig'
import { ref, watch } from 'vue'
import type { PaginationProps } from '@pureadmin/table'
import TeamOperationModal from './TeamOperateModal.vue'
import { getActivityAreaOptions } from '../columnsConfig'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

defineOptions({
  name: 'TeamManageModal'
})

const teamOperateModalRef = ref<typeof TeamOperationModal>()
const visible = ref(false)
const pageLoading = ref(false)
const formRef = ref<ElFormInstance>()

type FormModel = {
  teamRegion: string
}

const formData = ref<FormModel>({
  teamRegion: 'TR'
})
const searchParams = ref<TeamPageListParams>({})

const resetForm = () => {
  formRef.value?.resetFields()
}

const close = () => {
  resetForm()
  visible.value = false
  tableData.value = []
}

const handleFormatParams = (
  _params: TeamPageListParams,
  pagination?: PaginationProps
) => {
  const paramsVal = {
    pageNo: pagination?.currentPage,
    pageSize: pagination?.pageSize,
    req: {
      teamRegion: formData.value.teamRegion
    }
  }

  return paramsVal satisfies TeamPageListParams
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
} = useTable<TeamPageListParams, TeamPageListItem>({
  fetchApi: teamPageListApi,
  transformParams: handleFormatParams,
  searchParams,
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
    label: 'whatsApp',
    prop: 'leaderWhatsapp',
    minWidth: 250,
    formatter: (row: TeamPageListItem) => row.leaderWhatsapp || '-'
  },
  {
    label: t('gameActivityConfig.members'),
    prop: 'members',
    minWidth: 250,
    formatter: (row: TeamPageListItem) => row.memberIdNumList?.join('|') || '-'
  }
]

const handleTeamOperation = () => {
  teamOperateModalRef.value.open()
}

const handleExportMenu = async (type: 'export' | 'tpl') => {
  try {
    await activityMemberExportApi({
      forTemplate: type === 'tpl' ? 1 : null,
      teamRegion: formData.value.teamRegion
    })

    message(t('tips.operateSuccess'), { type: 'success' })
  } catch (error) {
    console.error(error)
  }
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
    draggable
    modal-class="team-manage-modal-overlay"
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
          <CustomButton
            scene="toolbar"
            @click="handleExportMenu('export')"
          >
            {{ t('gameActivityConfig.exportMenu') }}
          </CustomButton>

          <CustomButton
            scene="toolbar"
            @click="handleExportMenu('tpl')"
          >
            {{ t('gameActivityConfig.downloadTemplate') }}
          </CustomButton>

          <CustomButton
            scene="toolbar"
            @click="handleTeamOperation"
          >
            {{ t('gameActivityConfig.teamOperation') }}
          </CustomButton>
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
      :team-region="formData.teamRegion"
      @confirm="fetchData"
    />
  </el-dialog>
</template>

<style lang="scss" scoped>
.team-manage-modal-overlay .el-overlay-dialog {
  overflow: hidden;
}

.el-overlay-dialog {
  overflow: hidden;
}
</style>
