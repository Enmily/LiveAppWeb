<script setup lang="ts">
import {
  activityDeleteInfoApi,
  activityRankRewardExportApi
} from '@/api/game/gameActivityConfig'
import { formatToken, getToken } from '@/utils/auth'
import { ref, watch } from 'vue'
import { ElMessageBox } from 'element-plus'
import type { FormRules } from 'element-plus'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

const model = defineModel<any>({
  default: {
    gameId: undefined,
    rankingStart: undefined,
    rankingEnd: undefined,
    gameSortConfig: undefined,
    calendarGameRewards: []
  }
})

const rankRewardUploadRef = ref()
const rankRewardLoading = ref(false)
const rankRewardPreviewTable = ref([])
const formRef = ref()
const deleteLoading = ref(false)

const props = withDefaults(
  defineProps<{
    disabled?: boolean
    type?: string
    rowData?: any
    gameOptions?: Array<{ gameId: string; name: string }>
    activityDay?: string
  }>(),
  {
    disabled: false,
    type: '',
    rowData: {},
    gameOptions: () => [],
    activityDay: undefined
  }
)

const rules: FormRules = {
  gameId: [
    { required: true, message: t('validator.required'), trigger: 'blur' }
  ],
  rushTime: [
    { required: true, message: t('validator.required'), trigger: 'blur' }
  ],
  gameSortConfig: [
    {
      required: true,
      validator: (_rule, _value, callback) => {
        if (!rankRewardPreviewTable.value.length) {
          callback(new Error(t('gameActivityConfig.pleaseUploadFile')))
        } else {
          callback()
        }
      },
      trigger: 'change'
    }
  ]
}

const emit = defineEmits<{
  remove: []
}>()

const handleRemove = async () => {
  if (model.value?.id && props.rowData?.id) {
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

    deleteLoading.value = true
    try {
      const res = await activityDeleteInfoApi({
        activityId: props.rowData.id,
        deleteType: 'calendarGame',
        calendarGameId: model.value.id
      })

      if (res.resultCode === 1) {
        message(res.message || '删除成功', { type: 'success' })
        emit('remove')
      } else {
        message(res.message, { type: 'warning' })
      }
    } catch (error) {
      message(t('tips.operateFailed'), { type: 'error' })
    } finally {
      deleteLoading.value = false
    }
  } else {
    emit('remove')
  }
}

const handleRankRewardExport = async type => {
  try {
    await activityRankRewardExportApi({
      calendarGameId: type === 'detail' ? (model.value?.id ?? -1) : -1
    })
  } catch (error) {}
}

const handleRankRewardUploadBefore = () => {
  rankRewardLoading.value = true
  return true
}

const handleRankRewardUploadSuccess = response => {
  rankRewardLoading.value = false
  rankRewardUploadRef.value?.clearFiles()
  if (response.resultCode === 1) {
    message('文件上传成功', { type: 'success' })
    rankRewardPreviewTable.value = response.result || []
    model.value.calendarGameRewards = rankRewardPreviewTable.value
    formRef.value?.validateField('gameSortConfig')
  } else {
    message(response.message, { type: 'error' })
  }
}

const validate = async () => {
  try {
    await formRef.value?.validate()
    return true
  } catch (e) {
    return false
  }
}

defineExpose({ validate })

const handleRankRewardUploadError = error => {
  rankRewardLoading.value = false
  rankRewardUploadRef.value?.clearFiles()
  message(error.message, { type: 'error' })
}

const tokenHeader = ref({
  Authorization: formatToken(getToken().token || '')
})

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

const toHourString = v => {
  if (!v) {
    return undefined
  }
  if (typeof v === 'string') {
    const m = v.match(/(\d{2})$/)

    return m ? m[1] : v
  }
  const d = new Date(v)
  const h = d.getHours()

  return String(h).padStart(2, '0')
}

const pad2 = (n: number) => String(n).padStart(2, '0')
const formatDate = (d: Date) =>
  `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
const toDateString = v => {
  if (!v) {
    return undefined
  }
  if (typeof v === 'string') {
    return v.slice(0, 10)
  }
  return formatDate(new Date(v))
}

const calendarRange = ref<[Date | null, Date | null]>([null, null])
const onlyOnlineDateRange = (date: Date) => {
  const online = props.activityDay
  const [start] = calendarRange.value

  if (!online) {
    return false
  }
  if (!start) {
    return formatDate(date) !== online
  }
  return false
}

const handleCalendarChange = (val: any) => {
  if (Array.isArray(val)) {
    calendarRange.value = val as any
  } else {
    calendarRange.value = [null, null]
  }
}

const handleRushTimeChange = (val: any) => {
  if (Array.isArray(val) && val.length >= 2) {
    const startHour = toHourString(val[0])
    const endHour = toHourString(val[1])
    const endDay = toDateString(val[1])

    model.value.rankingStart = props.activityDay
      ? `${props.activityDay} ${startHour}`
      : undefined
    model.value.rankingEnd = endDay ? `${endDay} ${endHour}` : undefined
  } else {
    model.value.rankingStart = undefined
    model.value.rankingEnd = undefined
  }
}

watch(
  () => model.value.calendarGameRewards,
  val => {
    rankRewardPreviewTable.value = val || []
  },
  { immediate: true }
)

watch(
  () => model.value.rushTime,
  val => {
    handleRushTimeChange(val)
  },
  { immediate: true }
)

watch(
  () => props.activityDay,
  () => {
    // 重新拼接当前小时与新的日期
    handleRushTimeChange(model.value.rushTime)
  }
)
</script>

<template>
  <div class="game-rule-item">
    <el-form
      ref="formRef"
      :inline="true"
      label-position="top"
      :model="model"
      :rules="rules"
      label-width="auto"
    >
      <el-form-item
        prop="gameId"
        :label="t('gameActivityConfig.gameName')"
      >
        <el-select
          v-model="model.gameId"
          :disabled="props.disabled"
          style="width: 220px"
        >
          <el-option
            v-for="opt in props.gameOptions"
            :key="opt.gameId"
            :label="opt.name"
            :value="opt.gameId"
          />
        </el-select>
      </el-form-item>

      <el-form-item
        :label="t('gameActivityConfig.rushTime')"
        prop="rushTime"
      >
        <el-date-picker
          v-model="model.rushTime"
          :disabled="props.disabled"
          type="datetimerange"
          format="YYYY-MM-DD HH"
          value-format="YYYY-MM-DD HH"
          popper-class="only-hour-popper"
          unlink-panels
          :disabled-date="onlyOnlineDateRange"
          :start-placeholder="t('common.startTime')"
          :end-placeholder="t('common.endTime')"
          @calendar-change="handleCalendarChange"
          @change="handleRushTimeChange"
        />
      </el-form-item>

      <el-form-item
        :label="t('gameActivityConfig.gameSortConfig')"
        prop="gameSortConfig"
        class="required-field"
        label-position="left"
        style="display: flex"
      >
        <el-space>
          <el-upload
            v-if="props.type === 'add' || props.type === 'edit'"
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
            v-if="props.type === 'detail' || props.type === 'edit'"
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
          max-height="35vh"
          size="small"
          :data="rankRewardPreviewTable"
          :columns="rankRewardTableColumns"
        />
      </el-form-item>

      <div class="ops">
        <el-button
          v-if="!props.disabled"
          type="danger"
          :loading="deleteLoading"
          @click="handleRemove"
        >
          {{ t('gameActivityConfig.deleteGame') }}
        </el-button>
      </div>
    </el-form>
  </div>
</template>

<style scoped>
.game-rule-item {
  padding: 8px;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
}

.ops {
  text-align: right;
}
</style>
<style>
.only-hour-popper .el-time-panel .el-time-spinner__wrapper:nth-child(2),
.only-hour-popper .el-time-panel .el-time-spinner__wrapper:nth-child(3),
.only-hour-popper
  .el-time-range-picker__content
  .el-time-spinner__wrapper:nth-child(2),
.only-hour-popper
  .el-time-range-picker__content
  .el-time-spinner__wrapper:nth-child(3) {
  display: none;
}
</style>
