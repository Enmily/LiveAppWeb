<script setup lang="ts">
import type { GameConfigAddFormData, GameConfigEditFormData } from '../types'
import {
  activityDetailApi,
  activityMemberExportApi,
  activityRankRewardExportApi,
  editActivityApi,
  saveActivityApi
} from '@/api/game/gameActivityConfig'
import { computed, ref } from 'vue'
import { formatToken, getToken } from '@/utils/auth'
import type { FormRules } from 'element-plus'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

defineOptions({
  name: 'GameConfigModal'
})

const emits = defineEmits<{
  confirm: []
  cancel: []
}>()

const visible = ref(false)
const loading = ref(false)
const pageLoading = ref(false)
const type = ref<'add' | 'edit' | 'view'>('add')
const formRef = ref<ElFormInstance>()
const uploadLoading = ref(false)
const rankRewardLoading = ref(false)
const previewTable = ref([])
const originPreviewTable = ref([])
const rankRewardPreviewTable = ref([])
const uploadRef = ref()
const rankRewardUploadRef = ref()

type FormModel = {
  id?: number
  time?: [string | Date, string | Date]
  region: string
  status?: string
}

const formData = ref<FormModel>({
  id: null,
  region: 'TR',
  status: 'normal'
})

const rules: FormRules = {
  time: [{ required: true, message: t('validator.required'), trigger: 'blur' }]
}

const activityAreaOptions = [
  {
    label: t('gameActivityConfig.tr'),
    value: 'TR'
  },
  {
    label: t('gameActivityConfig.me'),
    value: 'AR'
  }
]

const resetForm = () => {
  previewTable.value = []
  rankRewardPreviewTable.value = []
  originPreviewTable.value = []
  formRef.value?.resetFields()
}

const open = async (modalType: 'add' | 'edit' | 'view', row?) => {
  visible.value = true
  type.value = modalType
  if (modalType === 'add') {
    previewTable.value = []
    originPreviewTable.value = []
    rankRewardPreviewTable.value = []
    formData.value = {
      id: null,
      time: null,
      region: 'TR',
      status: 'normal'
    }
  }
  if (modalType === 'view' || modalType === 'edit') {
    pageLoading.value = true
    try {
      const res = await activityDetailApi({ activityId: row.id })

      if (res.resultCode === 1) {
        const response = res.result

        previewTable.value = groupMembersByLeader(response.teamsInfo || [])
        rankRewardPreviewTable.value = response.rankRewardInfo || []
        originPreviewTable.value = response.teamsInfo || []
        formData.value = {
          id: response.id,
          time: [response.activityStartDate, response.activityEndDate],
          region: response.region,
          status: response.status
        }
      }
    } catch (error) {
      //
    } finally {
      pageLoading.value = false
    }
  }
}

const close = () => {
  resetForm()
  formData.value = {
    id: undefined,
    time: undefined,
    region: 'TR',
    status: 'normal'
  }
  visible.value = false
}

const handleConfirm = async () => {
  try {
    await formRef.value.validate()
  } catch (e) {
    console.error('表单校验失败:', e)
    return
  }

  if (originPreviewTable.value.length === 0) {
    message(t('gameActivityConfig.activityParticipationTeamInfoRequired'), {
      type: 'warning'
    })
    return
  }

  if (rankRewardPreviewTable.value.length === 0) {
    message(t('gameActivityConfig.rankRewardInfoRequired'), {
      type: 'warning'
    })
    return
  }

  try {
    loading.value = true
    const baseData = {
      teamsInfo: originPreviewTable.value,
      rankRewardInfo: rankRewardPreviewTable.value,
      activityStartDate: formData.value.time[0],
      activityEndDate: formData.value.time[1],
      region: formData.value.region,
      status: formData.value.status
    }

    const res =
      type.value === 'add'
        ? await saveActivityApi(baseData as GameConfigAddFormData)
        : await editActivityApi({
            ...(baseData as GameConfigEditFormData),
            id: formData.value.id
          } as GameConfigEditFormData)

    if (res.resultCode === 1) {
      message(res.message, { type: 'success' })
      close()
      emits('confirm')
    } else {
      message(res.message, { type: 'warning' })
    }
  } catch (error) {
    message(t('tips.operateFailed'), {
      type: 'error'
    })
  } finally {
    loading.value = false
  }
}

const handleCancel = () => {
  close()
  emits('cancel')
}

const modalTitle = computed(() => {
  if (type.value === 'add') {
    return t('buttons.add')
  }
  if (type.value === 'edit') {
    return t('buttons.edit')
  }
  return t('gameActivityConfig.view')
})

const handleExportMenu = async type => {
  try {
    const res = await activityMemberExportApi({
      activityId: type === 'detail' ? formData.value.id : -1
    })
  } catch (error) {}
}

const handleRankRewardExport = async type => {
  try {
    const res = await activityRankRewardExportApi({
      activityId: type === 'detail' ? formData.value.id : -1
    })
  } catch (error) {}
}

const handleUploadBefore = () => {
  uploadLoading.value = true
  return true
}

const handleRankRewardUploadBefore = () => {
  rankRewardLoading.value = true
  return true
}

// 将扁平成员列表处理为按队长编号分组的预览表数据
// 仅保留 roleType === 'member' 的记录，并按 teamLeaderNumId 分组，成员值为 memberIdNum 列表（逗号分隔）
const groupMembersByLeader = data => {
  if (!Array.isArray(data)) {
    return []
  }
  const map = new Map()

  for (const item of data) {
    if (
      item &&
      item.roleType === 'member' &&
      item.teamLeaderNumId !== null &&
      item.memberIdNum !== null
    ) {
      const key = item.teamLeaderNumId
      const arr = map.get(key) || []

      arr.push(item.memberIdNum)
      map.set(key, arr)
    }
  }
  return Array.from(map.entries()).map(([teamLeaderNumId, members]) => ({
    id: teamLeaderNumId,
    teamLeaderNumId,
    members: members.join(', ')
  }))
}

const handleUploadSuccess = response => {
  uploadLoading.value = false
  uploadRef.value?.clearFiles()
  if (response.resultCode === 1) {
    message('文件上传成功', { type: 'success' })
    // 将上传返回的成员列表转为预览表数据
    previewTable.value = groupMembersByLeader(response.result || [])
    originPreviewTable.value = response.result
  } else {
    message(response.message, { type: 'error' })
  }
}

const handleRankRewardUploadSuccess = response => {
  rankRewardLoading.value = false
  rankRewardUploadRef.value?.clearFiles()
  if (response.resultCode === 1) {
    message('文件上传成功', { type: 'success' })
    rankRewardPreviewTable.value = response.result || []
  } else {
    message(response.message, { type: 'error' })
  }
}

const handleUploadError = error => {
  uploadLoading.value = false
  uploadRef.value?.clearFiles()
  message(error.message, { type: 'error' })
}

const handleRankRewardUploadError = error => {
  rankRewardLoading.value = false
  rankRewardUploadRef.value?.clearFiles()
  message(error.message, { type: 'error' })
}

const tokenHeader = ref({
  Authorization: formatToken(getToken().token || '')
})

const tableColumns = [
  {
    label: t('gameActivityConfig.captain'),
    prop: 'teamLeaderNumId',
    minWidth: 150
  },
  {
    label: t('gameActivityConfig.members'),
    prop: 'members',
    minWidth: 150
  }
]

const rankRewardTableColumns = [
  {
    label: t('gameActivityConfig.topOrder'),
    prop: 'topOrder',
    minWidth: 150
  },
  {
    label: t('gameActivityConfig.topAmount'),
    prop: 'topAmount',
    minWidth: 150
  },
  {
    label: t('gameActivityConfig.topRebateRate'),
    prop: 'topRebateRate',
    minWidth: 150
  }
]

defineExpose({
  open,
  close
})
</script>

<template>
  <el-dialog
    v-model="visible"
    width="700px"
    :title="modalTitle"
    :close-on-click-modal="false"
    @closed="close"
  >
    <el-form
      ref="formRef"
      v-loading="pageLoading"
      :model="formData"
      :rules="rules"
      label-position="right"
      label-width="auto"
    >
      <el-form-item
        v-if="formData.id"
        :label="t('gameActivityConfig.activityPeriod')"
        prop="name"
      >
        <el-input
          v-model="formData.id"
          disabled
        />
      </el-form-item>

      <el-form-item
        :label="t('gameActivityConfig.activityOnlineTime')"
        prop="time"
      >
        <el-date-picker
          v-model="formData.time"
          :disabled="type === 'view'"
          type="daterange"
          format="YYYY-MM-DD"
          value-format="YYYY-MM-DD"
          :start-placeholder="t('common.startTime')"
          :end-placeholder="t('common.endTime')"
        />
      </el-form-item>

      <el-form-item
        :label="t('gameActivityConfig.activityArea')"
        prop="region"
      >
        <el-select
          v-model="formData.region"
          style="width: 100%"
          :disabled="type === 'view'"
        >
          <el-option
            v-for="option in activityAreaOptions"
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
            v-if="type === 'add' || type === 'edit'"
            ref="uploadRef"
            accept=".xlsx, .xls"
            action="/kiti-newadmin/api/goldRushActivityInfo/parseActivityMemberExcel"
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

          <el-button
            v-if="formData.id"
            @click="handleExportMenu('detail')"
          >
            {{ t('gameActivityConfig.exportMenu') }}
          </el-button>

          <el-button @click="handleExportMenu('tpl')">
            {{ t('gameActivityConfig.downloadTemplate') }}
          </el-button>
        </el-space>

        <PureTable
          v-if="previewTable.length"
          class="mt-2"
          border
          row-key="id"
          align-whole="center"
          max-height="50vh"
          :data="previewTable"
          :columns="tableColumns"
        />
      </el-form-item>

      <el-form-item
        :label="t('gameActivityConfig.gameSortConfig')"
        prop="gameSortConfig"
        class="required-field"
      >
        <el-space>
          <el-upload
            v-if="type === 'add' || type === 'edit'"
            ref="rankRewardUploadRef"
            accept=".xlsx, .xls"
            action="/kiti-newadmin/api/goldRushActivityInfo/parseActivityRankReward"
            :headers="tokenHeader"
            :limit="1"
            :before-upload="handleRankRewardUploadBefore"
            :on-success="handleRankRewardUploadSuccess"
            :on-error="handleRankRewardUploadError"
            :show-file-list="false"
          >
            <template #trigger>
              <el-button
                type="primary"
                :loading="rankRewardLoading"
              >
                {{ t('gameActivityConfig.assignMenu') }}
              </el-button>
            </template>
          </el-upload>

          <el-button
            v-if="formData.id"
            @click="handleRankRewardExport('detail')"
          >
            {{ t('gameActivityConfig.exportMenu') }}
          </el-button>

          <el-button @click="handleRankRewardExport('tpl')">
            {{ t('gameActivityConfig.downloadTemplate') }}
          </el-button>
        </el-space>

        <PureTable
          v-if="rankRewardPreviewTable.length"
          class="mt-2"
          border
          row-key="id"
          align-whole="center"
          max-height="50vh"
          :data="rankRewardPreviewTable"
          :columns="rankRewardTableColumns"
        />
      </el-form-item>

      <el-form-item
        :label="t('common.status')"
        prop="status"
      >
        <el-switch
          v-model="formData.status"
          :disabled="type === 'view'"
          active-value="normal"
          inactive-value="removed"
          :active-text="t('common.yes')"
          :inactive-text="t('common.no')"
          inline-prompt
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button
        type="info"
        @click="handleCancel"
      >
        {{ t('buttons.cancel') }}
      </el-button>

      <el-button
        v-if="type === 'edit' || type === 'add'"
        type="primary"
        :loading="loading"
        @click="handleConfirm"
      >
        {{ t('buttons.confirm') }}
      </el-button>
    </template>
  </el-dialog>
</template>

<style scoped>
.required-field :deep(.el-form-item__label)::before {
  margin-right: 4px;
  color: #f56c6c;
  content: '*';
}
</style>
