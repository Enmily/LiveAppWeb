<script setup lang="ts">
import type {
  GameConfigMemberOperation,
  GameConfigTeamLeaderOperation,
  TeamLeaderDetail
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
  if (leaderDetail.value.status === '待解散' && remainingSeconds.value > 0) {
    return `待解散（剩余 ${countdownText.value}）`
  }
  return leaderDetail.value.status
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
    message('仅支持输入1个家族长ID', { type: 'warning' })
    return
  }

  const numId = Number(id)

  if (!Number.isInteger(numId) || numId <= 0) {
    clearLeaderDetail()
    return
  }

  detailLoading.value = true
  try {
    const res = await teamLeaderDetailApi({ teamLeaderNumId: numId })

    if (res.resultCode === 1 && res.result) {
      leaderDetail.value = res.result
      startCountdown(res.result.dissolveRemainingSeconds ?? 0)
    } else {
      clearLeaderDetail()
      message(res.message || '家族长ID错误', { type: 'warning' })
    }
  } catch (error) {
    console.error(error)
    clearLeaderDetail()
  } finally {
    detailLoading.value = false
  }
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

  if (isTeamDelete.value && !leaderDetail.value) {
    message('请先输入正确的家族长ID并加载详情', { type: 'warning' })
    return
  }

  if (formData.value.operationType === 'delete') {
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
                h('p', null, `家族长ID：${formData.value.teamLeaderNumIds}`),
                leaderDetail.value
                  ? h('p', null, `家族名称：${leaderDetail.value.teamName}`)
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
    title="操作"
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
        title="运营后台删除为立即解散，不受72小时冷静期限制。"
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
        label="家族长ID"
        prop="teamLeaderNumIds"
      >
        <el-input
          v-model="formData.teamLeaderNumIds"
          placeholder="请输入家族长短ID，仅支持1个"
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
        v-if="isTeamDelete && leaderDetail"
        v-loading="detailLoading"
        class="leader-detail-panel"
      >
        <div class="leader-detail-panel__title">家族详情</div>

        <el-descriptions
          :column="2"
          border
          label-width="120px"
        >
          <el-descriptions-item label="家族长名称">
            {{ leaderDetail.leaderName }}
          </el-descriptions-item>

          <el-descriptions-item label="手机号">
            {{ leaderDetail.leaderMobile || '' }}
          </el-descriptions-item>

          <el-descriptions-item label="家族名称">
            {{ leaderDetail.teamName }}
          </el-descriptions-item>

          <el-descriptions-item label="家族ID">
            {{ leaderDetail.teamId }}
          </el-descriptions-item>

          <el-descriptions-item label="区域">
            {{ leaderDetail.teamRegion }}
          </el-descriptions-item>

          <el-descriptions-item label="等级">
            {{ leaderDetail.teamLevel }}
          </el-descriptions-item>

          <el-descriptions-item label="人数">
            {{ leaderDetail.memberCount }}
          </el-descriptions-item>

          <el-descriptions-item label="创建时间">
            {{ leaderDetail.createTime }}
          </el-descriptions-item>

          <el-descriptions-item
            label="状态"
            :span="2"
          >
            {{ statusDisplay }}
          </el-descriptions-item>

          <el-descriptions-item label="金库金币额">
            {{ leaderDetail.treasuryGoldAmount }}
          </el-descriptions-item>

          <el-descriptions-item label="金库游戏币额">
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
