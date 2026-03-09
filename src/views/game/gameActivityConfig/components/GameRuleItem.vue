<script setup lang="ts">
import {
  activityDeleteInfoApi,
  activityRankRewardExportApi
} from '@/api/game/gameActivityConfig'
import { formatToken, getToken } from '@/utils/auth'
import { ref, watch } from 'vue'

import type { CascaderOption, FormRules } from 'element-plus'
import { GameSlotType, IGameTree } from '../types'
import { ElMessageBox } from 'element-plus'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

const model = defineModel<any>({
  default: {
    gameId: undefined,
    slotType: undefined, // gameId是否为多选，1=单游戏，2=游戏组
    rankingStart: undefined,
    rankingEnd: undefined,
    gameSortConfig: undefined,
    rankRewards: []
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
    gameOptions?: IGameTree[]
  }>(),
  {
    disabled: false,
    type: '',
    rowData: {},
    gameOptions: () => []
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
  emit('remove')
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
    model.value.rankRewards = rankRewardPreviewTable.value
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
  }
]

const handleRushTimeChange = (val: any) => {
  if (Array.isArray(val) && val.length >= 2) {
    model.value.rankingStart = val[0]
    model.value.rankingEnd = val[1]
  } else {
    model.value.rankingStart = undefined
    model.value.rankingEnd = undefined
  }
}

watch(
  () => model.value.rankRewards,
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

/**
 * 第一层单选，第三层多选
 * 第三层的游戏id有可能和第一层的一样，因此不能通过emitPath为false直接取具体值，需要判断选中val的长度来判断选中第几层
 * @param val 选中的游戏id数组
 */
const handleGameIdChange = (val: string[][]) => {
  const firstId = val?.[val.length - 1]?.[0]

  if (val?.length && val?.[val.length - 1]?.length === 1) {
    // 选中第一层
    model.value.gameId = [[firstId]]
    model.value.slotType = GameSlotType.Single
  } else {
    model.value.gameId = val.filter(item => item.length > 1)
    model.value.slotType = GameSlotType.Group
  }
}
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
        <el-cascader
          v-model="model.gameId"
          :options="props.gameOptions as unknown as CascaderOption[]"
          :show-all-levels="false"
          :collapse-tags="true"
          popper-class="game-cascader-popper"
          :props="{
            // 指定显示用的字段
            label: 'name',
            // 指定选项的唯一标识字段
            value: 'id',
            // 指定子节点数组的字段名
            children: 'children',
            multiple: true
          }"
          @change="handleGameIdChange"
        />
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
          arrow-control
          :show-confirm="false"
          :start-placeholder="t('common.startTime')"
          :end-placeholder="t('common.endTime')"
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

<style lang="scss">
/* 隐藏 level 为 1 的节点的多选框 */
.game-cascader-popper {
  .el-cascader-panel {
    .el-cascader-menu:first-of-type {
      .el-checkbox {
        display: none;
      }
    }
  }
}
</style>
