<script setup lang="ts">
import type { FormRules } from 'element-plus'
import GameRuleItem from './GameRuleItem.vue'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'

const props = withDefaults(
  defineProps<{
    disabled?: boolean
    type?: string
    rowData?: any
    gameOptions?: Array<{ gameId: string; name: any }>
    deleteLoading?: boolean
  }>(),
  {
    disabled: false,
    type: '',
    rowData: {},
    gameOptions: () => [],
    deleteLoading: false
  }
)

const rules: FormRules = {
  activityDay: [
    { required: true, message: t('validator.required'), trigger: 'blur' }
  ],
  rebateStart: [
    { required: true, message: t('validator.required'), trigger: 'blur' }
  ],
  rebateHours: [
    { required: true, message: t('validator.required'), trigger: 'blur' }
  ]
}

const model = defineModel<any>({
  default: {
    activityDay: undefined,
    rebateStart: undefined,
    rebateHours: undefined,
    calendarGameList: []
  }
})

const emit = defineEmits<{
  remove: []
}>()

const addGame = () => {
  model.value.calendarGameList.push({
    gameId: undefined
  })
}

const removeGame = (index: number) => {
  model.value.calendarGameList.splice(index, 1)
}

const formRef = ref()
const gameRefs = ref<any[]>([])

const validate = async () => {
  let groupValid = true

  try {
    groupValid = await formRef.value?.validate()
  } catch {
    groupValid = false
  }
  let childrenValid = true

  for (const comp of gameRefs.value) {
    const ok = await comp?.validate()

    if (!ok) {
      childrenValid = false
    }
  }
  return groupValid && childrenValid
}

defineExpose({ validate })

const pad2 = (n: number) => String(n).padStart(2, '0')
const formatDate = (d: Date) =>
  `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`

const onlyOnlineDate = (date: Date) => {
  const online = model.value.activityDay

  if (!online) {
    return false
  }
  return formatDate(date) !== online
}

const handleOnlineDateChange = (val: string) => {
  const current = model.value.rebateStart

  if (!current) {
    return
  }
  const hour =
    typeof current === 'string'
      ? current.slice(-2)
      : pad2(new Date(current as any).getHours())

  model.value.rebateStart = `${val} ${hour}`
}
</script>

<template>
  <div class="activity-group">
    <div class="group-header">
      <el-form
        ref="formRef"
        :inline="true"
        :model="model"
        :rules="rules"
        label-position="top"
        label-width="auto"
      >
        <el-form-item
          :label="t('gameActivityConfig.activityOnlineTime')"
          prop="activityDay"
        >
          <el-date-picker
            v-model="model.activityDay"
            :disabled="props.disabled"
            type="date"
            :placeholder="t('gameActivityConfig.pleaseSelect')"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            :start-placeholder="t('common.startTime')"
            @change="handleOnlineDateChange"
          />
        </el-form-item>

        <el-form-item
          :label="t('gameActivityConfig.todayMultiRoomRebateTime')"
          prop="rebateStart"
        >
          <el-date-picker
            v-model="model.rebateStart"
            :disabled="props.disabled"
            type="datetime"
            format="YYYY-MM-DD HH"
            value-format="YYYY-MM-DD HH"
            popper-class="only-hour-popper"
            :disabled-date="onlyOnlineDate"
            :placeholder="t('gameActivityConfig.pleaseSelect')"
          />
        </el-form-item>

        <el-form-item
          :label="t('gameActivityConfig.todayMultiRoomRebateDuration')"
          prop="rebateHours"
        >
          <el-input-number
            v-model="model.rebateHours"
            :disabled="props.disabled"
            :min="1"
            :step="1"
            controls-position="right"
            :placeholder="t('common.pleaseInput')"
          />
        </el-form-item>

        <el-form-item
          v-if="!props.disabled"
          label=" "
        >
          <el-button
            type="primary"
            :disabled="props.disabled"
            @click="addGame"
          >
            {{ t('gameActivityConfig.addGame') }}
          </el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="games">
      <div
        v-for="(g, idx) in model.calendarGameList"
        :key="idx"
        class="game-item"
      >
        <GameRuleItem
          ref="gameRefs"
          v-model="model.calendarGameList[idx]"
          :disabled="props.disabled"
          :type="props.type"
          :game-options="props.gameOptions"
          :row-data="props.rowData"
          :activity-day="model.activityDay"
          @remove="removeGame(idx)"
        />
      </div>
    </div>

    <div
      v-if="!props.disabled"
      class="mt-3 group-footer"
    >
      <el-button
        type="danger"
        :disabled="props.disabled"
        :loading="props.deleteLoading"
        @click="emit('remove')"
      >
        {{ t('gameActivityConfig.removeGroup') }}
      </el-button>
    </div>
  </div>
</template>

<style scoped>
.activity-group {
  padding: 16px;
  background: #fafafa;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
}

.games {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 12px;
}
</style>
<style>
.only-hour-popper .el-time-panel .el-time-spinner__wrapper:nth-child(2),
.only-hour-popper .el-time-panel .el-time-spinner__wrapper:nth-child(3) {
  display: none;
}
</style>
