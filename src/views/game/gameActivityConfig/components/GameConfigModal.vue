<script setup lang="ts">
import type { GameConfigAddFormData, GameConfigEditFormData } from '../types'
import {
  activityDeleteInfoApi,
  activityDetailApi,
  editActivityApi,
  saveActivityApi,
  specifiedGameOptionsApi
} from '@/api/game/gameActivityConfig'
import { computed, onMounted, ref } from 'vue'
import ActivityGroupSection from './ActivityGroupSection.vue'
import { ElMessageBox } from 'element-plus'
import type { FormRules } from 'element-plus'
import { getActivityAreaOptions } from '../columnsConfig'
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
const rowData = ref()
const activityGroups = ref<any[]>([])
const groupRefs = ref<any[]>([])
const groupDeleteLoading = ref<boolean[]>([])

type FormModel = {
  id?: number
  region: string
  status?: string
}

const formData = ref<FormModel>({
  id: null,
  region: 'TR',
  status: 'normal'
})

const rules: FormRules = {
  region: [
    { required: true, message: t('validator.required'), trigger: 'blur' }
  ]
}

const addActivityGroup = () => {
  activityGroups.value.push({ calendarGameList: [] })
  groupDeleteLoading.value.push(false)
}

const removeActivityGroup = async (index: number) => {
  const group = activityGroups.value[index]

  if (group?.id && formData.value.id) {
    try {
      await ElMessageBox.confirm(
        t('gameActivityConfig.deleteTips'),
        t('gameActivityConfig.tips'),
        {
          confirmButtonText: t('buttons.confirm'),
          cancelButtonText: t('buttons.cancel'),
          type: 'warning'
        }
      )
    } catch {
      return
    }

    groupDeleteLoading.value[index] = true
    try {
      const res = await activityDeleteInfoApi({
        activityId: formData.value.id,
        deleteType: 'calendar',
        calendarId: group.id
      })

      if (res.resultCode === 1) {
        message(res.message || '删除成功', { type: 'success' })
        activityGroups.value.splice(index, 1)
        groupDeleteLoading.value.splice(index, 1)
      } else {
        message(res.message, { type: 'warning' })
      }
    } catch (error) {
      message(t('tips.operateFailed'), { type: 'error' })
    } finally {
      groupDeleteLoading.value[index] = false
    }
  } else {
    activityGroups.value.splice(index, 1)
    groupDeleteLoading.value.splice(index, 1)
  }
}

const resetForm = () => {
  activityGroups.value = []
  groupRefs.value = []
  groupDeleteLoading.value = []
  formRef.value?.resetFields()
}

const open = async (modalType: 'add' | 'edit' | 'view', row?) => {
  visible.value = true
  type.value = modalType
  if (modalType === 'add') {
    activityGroups.value = []
    groupRefs.value = []
    formData.value = {
      id: null,
      region: 'TR',
      status: 'normal'
    }
  }
  if (modalType === 'view' || modalType === 'edit') {
    pageLoading.value = true
    rowData.value = row
    try {
      const res = await activityDetailApi({ activityId: row.id })

      if (res.resultCode === 1) {
        const response = res.result

        const serverGroups = response.calendarList || []

        activityGroups.value = serverGroups.map(item => ({
          ...item,
          activityDay: item.activityDay || undefined,
          rebateStart: item.rebateStart || undefined,
          rebateHours: item.rebateHours || undefined,
          calendarGameList: (item.calendarGameList || []).map(gameItem => ({
            ...gameItem,
            gameId: gameItem.gameId,
            rushTime: [gameItem.rankingStart, gameItem.rankingEnd],
            calendarGameRewards: gameItem.calendarGameRewards || []
          }))
        }))

        groupDeleteLoading.value = serverGroups.map(() => false)

        formData.value = {
          id: response.id,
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

  for (const comp of groupRefs.value) {
    const ok = await comp?.validate()

    if (ok === false) {
      message('表单校验失败，请检查必填项后重新提交', { type: 'warning' })
      return
    }
  }

  try {
    loading.value = true
    const normalizeHourString = (v?: string) =>
      v && /^\d{4}-\d{2}-\d{2} \d{2}$/.test(v) ? `${v}:00:00` : v

    const calendarList = activityGroups.value.map(group => ({
      ...group,
      activityDay: group.activityDay,
      rebateStart: normalizeHourString(group.rebateStart),
      rebateHours: group.rebateHours,
      calendarGameList: (group.calendarGameList || []).map(g => ({
        ...g,
        gameId: g.gameId,
        rankingStart: normalizeHourString(
          Array.isArray(g.rushTime) ? g.rushTime[0] : g.rankingStart
        ),
        rankingEnd: normalizeHourString(
          Array.isArray(g.rushTime) ? g.rushTime[1] : g.rankingEnd
        ),
        gameSortConfig: g.gameSortConfig,
        calendarGameRewards: g.calendarGameRewards
      }))
    }))

    const baseData = {
      region: formData.value.region,
      status: formData.value.status
    }

    const res =
      type.value === 'add'
        ? await saveActivityApi(baseData as GameConfigAddFormData)
        : await editActivityApi({
            ...(baseData as GameConfigEditFormData),
            id: formData.value.id,
            calendarList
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

const specifiedGameOptions = ref([])

const getGameList = async () => {
  const res = await specifiedGameOptionsApi()

  if (res.resultCode === 1) {
    specifiedGameOptions.value = res.result || []
  }
}

onMounted(() => {
  getGameList()
})

defineExpose({
  open,
  close
})
</script>

<template>
  <el-dialog
    v-model="visible"
    width="950px"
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
        :label="t('gameActivityConfig.activityArea')"
        prop="region"
      >
        <el-select
          v-model="formData.region"
          style="width: 100%"
          :disabled="type === 'view'"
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
        v-if="type === 'edit'"
        label=" "
      >
        <el-button
          type="primary"
          @click="addActivityGroup"
        >
          {{ t('buttons.add') }}
        </el-button>
      </el-form-item>

      <template v-if="type === 'edit' || type === 'view'">
        <div
          v-for="(group, idx) in activityGroups"
          :key="idx"
          class="mt-2"
        >
          <ActivityGroupSection
            ref="groupRefs"
            v-model="activityGroups[idx]"
            :disabled="type === 'view'"
            :type="type"
            :row-data="rowData"
            :game-options="specifiedGameOptions"
            :delete-loading="groupDeleteLoading[idx]"
            @remove="removeActivityGroup(idx)"
          />
        </div>
      </template>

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
