<script setup lang="ts">
import {
  type GameConfigMemberOperation,
  type GameConfigTeamLeaderOperation,
  type TeamLeaderDetail,
  TeamLeaderStatus
} from '../types'
import { computed, h, onBeforeUnmount, ref, watch } from 'vue'
import {
  memberOperationsApi,
  teamLeaderDetailApi,
  teamLeaderOperationsApi
} from '@/api/game/gameActivityConfig'
import { ElMessageBox } from 'element-plus'
import type { FormRules } from 'element-plus'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

defineOptions({
  name: 'GameConfigModal'
})

const emits = defineEmits<{
  confirm: []
}>()

const props = defineProps<{
  teamRegion: string
}>()

const visible = ref(false)
const loading = ref(false)
const pageLoading = ref(false)
const detailLoading = ref(false)
const type = ref<'team' | 'member'>('team')
const formRef = ref<ElFormInstance>()
const leaderDetail = ref<TeamLeaderDetail | null>(null)
const remainingSeconds = ref(0)

let countdownTimer: ReturnType<typeof setInterval> | null = null
let fetchLeaderDetailPromise: Promise<void> | null = null

type FormModel = {
  id?: number
  operationType: string
  teamLeaderNumId: string
  memberIdNums: string
  teamLeaderNumIds: string
  teamNameForAdd: string
}

const formData = ref<FormModel>({
  operationType: '',
  teamLeaderNumId: '',
  memberIdNums: '',
  teamLeaderNumIds: '',
  teamNameForAdd: ''
})

const operateType = [
  {
    label: t('gameActivityConfig.add'),
    value: 'add'
  },
  {
    label: t('gameActivityConfig.delete'),
    value: 'delete'
  }
]

const rules: FormRules = {
  time: [{ required: true, message: t('validator.required'), trigger: 'blur' }]
}

const isTeamDelete = computed(
  () => type.value === 'team' && formData.value.operationType === 'delete'
)

const showLeaderDetailPanel = computed(
  () => isTeamDelete.value && (!!leaderDetail.value || detailLoading.value)
)

const countdownText = computed(() => {
  const seconds = remainingSeconds.value
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60

  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
})

const statusDisplay = computed(() => {
  if (!leaderDetail.value) {
    return ''
  }

  const { status } = leaderDetail.value

  if (remainingSeconds.value > 0) {
    return t('gameActivityConfig.teamStatusPendingDissolve', {
      countdown: countdownText.value
    })
  }

  if (status === TeamLeaderStatus.PendingDissolve) {
    return t('gameActivityConfig.teamStatusPendingDissolveLabel')
  }

  if (status === TeamLeaderStatus.Normal) {
    return t('gameActivityConfig.teamStatusNormal')
  }

  return status
})

const clearCountdown = () => {
  if (countdownTimer) {
    clearInterval(countdownTimer)
    countdownTimer = null
  }
  remainingSeconds.value = 0
}

const clearLeaderDetail = () => {
  leaderDetail.value = null
  clearCountdown()
}

const startCountdown = (seconds: number) => {
  clearCountdown()
  remainingSeconds.value = Math.max(0, seconds)
  if (remainingSeconds.value <= 0) {
    return
  }

  countdownTimer = setInterval(() => {
    if (remainingSeconds.value > 0) {
      remainingSeconds.value--
    } else {
      clearCountdown()
    }
  }, 1000)
}

const loadLeaderDetail = async (numId: number) => {
  detailLoading.value = true
  try {
    const res = await teamLeaderDetailApi({ teamLeaderNumId: numId })

    if (res.resultCode === 1 && res.result) {
      leaderDetail.value = res.result
      startCountdown(res.result.dissolveRemainingSeconds ?? 0)
    } else {
      clearLeaderDetail()
      message(res.message || t('gameActivityConfig.teamLeaderIdError'), {
        type: 'warning'
      })
    }
  } catch (error) {
    console.error(error)
    clearLeaderDetail()
    message(t('gameActivityConfig.loadFailed'), { type: 'error' })
  } finally {
    detailLoading.value = false
  }
}

const fetchLeaderDetail = async () => {
  if (!isTeamDelete.value) {
    return
  }

  const id = formData.value.teamLeaderNumIds.trim()

  if (!id) {
    clearLeaderDetail()
    return
  }

  if (/[,，\s]/.test(id)) {
    clearLeaderDetail()
    message(t('gameActivityConfig.onlyOneTeamLeaderIdAllowed'), {
      type: 'warning'
    })
    return
  }

  const numId = Number(id)

  if (!Number.isInteger(numId) || numId <= 0) {
    clearLeaderDetail()
    return
  }

  if (fetchLeaderDetailPromise) {
    await fetchLeaderDetailPromise
    return
  }

  fetchLeaderDetailPromise = loadLeaderDetail(numId).finally(() => {
    fetchLeaderDetailPromise = null
  })
  await fetchLeaderDetailPromise
}

const resetForm = () => {
  formRef.value?.resetFields()
}

const open = async () => {
  visible.value = true
  clearLeaderDetail()
  formData.value = {
    operationType: '',
    teamLeaderNumId: '',
    memberIdNums: '',
    teamLeaderNumIds: '',
    teamNameForAdd: ''
  }
}

const close = () => {
  resetForm()
  clearLeaderDetail()
  formData.value = {
    operationType: '',
    teamLeaderNumId: '',
    memberIdNums: '',
    teamLeaderNumIds: '',
    teamNameForAdd: ''
  }
  type.value = 'team'
  visible.value = false
}

const handleConfirm = async () => {
  try {
    await formRef.value.validate()
  } catch (e) {
    console.error('表单校验失败:', e)
    return
  }

  if (formData.value.operationType === 'delete') {
    if (isTeamDelete.value && !leaderDetail.value) {
      const id = formData.value.teamLeaderNumIds.trim()

      if (!id) {
        message(t('gameActivityConfig.pleaseInputFamilyLeaderId'), {
          type: 'warning'
        })
        return
      }

      await fetchLeaderDetail()
      // 首次点击仅加载并展示家族详情，再次点击才进入删除确认
      return
    }

    try {
      await ElMessageBox.confirm(
        h('div', null, [
          h(
            'p',
            null,
            type.value === 'team'
              ? t('gameActivityConfig.confirmDeleteTeam')
              : t('gameActivityConfig.confirmDeleteMember')
          ),
          type.value === 'team'
            ? [
                h(
                  'p',
                  null,
                  t('gameActivityConfig.familyLeaderIdConfirm', {
                    teamLeaderNumId: formData.value.teamLeaderNumIds
                  })
                ),
                leaderDetail.value
                  ? h(
                      'p',
                      null,
                      t('gameActivityConfig.familyNameConfirm', {
                        teamName: leaderDetail.value.teamName
                      })
                    )
                  : null
              ]
            : [
                h(
                  'p',
                  null,
                  t('gameActivityConfig.teamLeaderNumId', {
                    teamLeaderNumId: formData.value.teamLeaderNumId
                  })
                ),
                h(
                  'p',
                  null,
                  t('gameActivityConfig.memberIdNums', {
                    memberIdNums: formData.value.memberIdNums
                  })
                )
              ]
        ]),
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
  }

  try {
    loading.value = true
    let res: BaseResponse

    if (type.value === 'team') {
      const payload: GameConfigTeamLeaderOperation = {
        operationType: formData.value.operationType,
        teamLeaderNumIds: formatData(formData.value.teamLeaderNumIds),
        regionForAdd: props.teamRegion
      }

      if (formData.value.operationType === 'add') {
        payload.teamNameForAdd = formData.value.teamNameForAdd
      }

      res = await teamLeaderOperationsApi(payload)
    } else {
      const payload: GameConfigMemberOperation = {
        operationType: formData.value.operationType,
        teamLeaderNumId: formData.value.teamLeaderNumId,
        memberIdNums: formatData(formData.value.memberIdNums)
      }

      res = await memberOperationsApi(payload)
    }

    if (res.resultCode === 1) {
      message(res.message, { type: 'success' })
      close()
      emits('confirm')
    } else {
      message(res.message, { type: 'warning' })
    }
  } catch (error) {
    console.error(error)
    message(t('tips.operateFailed'), {
      type: 'error'
    })
  } finally {
    loading.value = false
  }
}

const formatData = (value: string) =>
  value.replace(/\s+/g, ',').replace(/,+/g, ',')

watch(
  () => formData.value.operationType,
  () => {
    clearLeaderDetail()
  }
)

watch(
  () => formData.value.teamLeaderNumIds,
  () => {
    if (isTeamDelete.value) {
      clearLeaderDetail()
    }
  }
)

watch(type, () => {
  clearLeaderDetail()
})

onBeforeUnmount(() => {
  clearCountdown()
})

defineExpose({
  open,
  close
})
</script>

<template>
  <el-dialog
    v-model="visible"
    width="720px"
    :title="t('gameActivityConfig.operation')"
    draggable
    :close-on-click-modal="false"
    @closed="close"
  >
    <el-radio-group
      v-model="type"
      class="mb-2"
    >
      <el-radio-button
        :label="t('gameActivityConfig.teamOperation')"
        value="team"
      />

      <el-radio-button
        :label="t('gameActivityConfig.memberOperation')"
        value="member"
      />
    </el-radio-group>

    <el-form
      ref="formRef"
      v-loading="pageLoading"
      :model="formData"
      :rules="rules"
      label-position="right"
      label-width="auto"
    >
      <el-form-item
        :label="t('gameActivityConfig.operationType')"
        prop="operationType"
      >
        <el-select v-model="formData.operationType">
          <el-option
            v-for="item in operateType"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>

      <el-alert
        v-if="isTeamDelete"
        class="mb-4"
        type="warning"
        :closable="false"
        show-icon
        :title="t('gameActivityConfig.teamDeleteImmediateTip')"
      />

      <el-form-item
        v-if="type === 'team' && formData.operationType === 'add'"
        :label="t('gameActivityConfig.captainId')"
        prop="teamLeaderNumIds"
      >
        <el-input
          v-model="formData.teamLeaderNumIds"
          :placeholder="t('gameActivityConfig.teamOperationTips')"
        />
      </el-form-item>

      <el-form-item
        v-if="isTeamDelete"
        :label="t('gameActivityConfig.familyLeaderId')"
        prop="teamLeaderNumIds"
      >
        <el-input
          v-model="formData.teamLeaderNumIds"
          :placeholder="t('gameActivityConfig.pleaseInputFamilyLeaderId')"
          @blur="fetchLeaderDetail"
        />
      </el-form-item>

      <el-form-item
        v-if="type === 'team' && formData.operationType === 'add'"
        :label="t('gameActivityConfig.teamName')"
        prop="teamNameForAdd"
      >
        <el-input
          v-model="formData.teamNameForAdd"
          :placeholder="t('common.pleaseInput')"
        />
      </el-form-item>

      <div
        v-if="showLeaderDetailPanel"
        v-loading="detailLoading"
        element-loading-text="Loading..."
        element-loading-background="rgba(240, 240, 240, 0.5)"
        class="leader-detail-panel"
      >
        <div class="leader-detail-panel__title">
          {{ t('gameActivityConfig.familyDetail') }}
        </div>

        <el-descriptions
          v-if="leaderDetail"
          :column="2"
          border
          label-width="120px"
        >
          <el-descriptions-item
            :label="t('gameActivityConfig.familyLeaderName')"
          >
            {{ leaderDetail.leaderName }}
          </el-descriptions-item>

          <el-descriptions-item :label="t('gameActivityConfig.mobile')">
            {{ leaderDetail.leaderMobile || '' }}
          </el-descriptions-item>

          <el-descriptions-item :label="t('gameActivityConfig.familyName')">
            {{ leaderDetail.teamName }}
          </el-descriptions-item>

          <el-descriptions-item :label="t('gameActivityConfig.familyId')">
            {{ leaderDetail.teamId }}
          </el-descriptions-item>

          <el-descriptions-item :label="t('gameActivityConfig.region')">
            {{ leaderDetail.teamRegion }}
          </el-descriptions-item>

          <el-descriptions-item :label="t('gameActivityConfig.level')">
            {{ leaderDetail.teamLevel }}
          </el-descriptions-item>

          <el-descriptions-item :label="t('gameActivityConfig.memberCount')">
            {{ leaderDetail.memberCount }}
          </el-descriptions-item>

          <el-descriptions-item :label="t('gameActivityConfig.createTime')">
            {{ leaderDetail.createTime }}
          </el-descriptions-item>

          <el-descriptions-item
            :label="t('gameActivityConfig.status')"
            :span="2"
          >
            {{ statusDisplay }}
          </el-descriptions-item>

          <el-descriptions-item
            :label="t('gameActivityConfig.treasuryGoldAmount')"
          >
            {{ leaderDetail.treasuryGoldAmount }}
          </el-descriptions-item>

          <el-descriptions-item
            :label="t('gameActivityConfig.treasuryGameCoinAmount')"
          >
            {{ leaderDetail.treasuryGameCoinAmount }}
          </el-descriptions-item>
        </el-descriptions>
      </div>

      <el-form-item
        v-if="type === 'member'"
        :label="t('gameActivityConfig.captainId')"
        prop="teamLeaderNumId"
      >
        <el-input
          v-model="formData.teamLeaderNumId"
          :placeholder="t('gameActivityConfig.teamOperationTips')"
        />
      </el-form-item>

      <el-form-item
        v-if="type === 'member'"
        :label="t('gameActivityConfig.memberId')"
        prop="memberIdNums"
      >
        <el-input
          v-model="formData.memberIdNums"
          type="textarea"
          :placeholder="t('gameActivityConfig.pleaseInputMemberIdNums')"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <CustomButton
        preset="close"
        @click="close"
      />

      <CustomButton
        preset="confirm"
        :loading="loading"
        @click="handleConfirm"
      />
    </template>
  </el-dialog>
</template>

<style scoped>
.leader-detail-panel {
  position: relative;
  min-height: 160px;
  padding: 12px;
  margin-bottom: 16px;
  background: var(--el-fill-color-light);
  border-radius: 4px;
}

.leader-detail-panel__title {
  margin-bottom: 12px;
  font-size: 14px;
  font-weight: 600;
}
</style>
