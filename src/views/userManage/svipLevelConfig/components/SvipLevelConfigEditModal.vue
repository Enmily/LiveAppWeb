<script setup lang="ts">
import type {
  SvipLevel,
  SvipLevelConfigEditRow,
  SvipLevelConfigExactRecord,
  SvipLevelConfigRecord,
  SvipLevelConfigViewRecord
} from '../types'
import {
  buildSvipLevelConfigEditRows,
  buildSvipLevelConfigUpsertItems,
  createEmptyEditRows,
  findInvalidThresholdLevels,
  findMissingThresholdLevels,
  formatThresholdAmount,
  isValidDraftThreshold
} from '../utils'
import { getLevelLabel, getRegionLabel } from '../pageConfig'
import {
  getSvipLevelConfigExactList,
  getSvipLevelConfigNextEffectiveMonth,
  getSvipLevelConfigPage,
  upsertNextMonthSvipLevelConfig
} from '@/api/userManage/svipLevelConfig'

import { computed, ref } from 'vue'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

const visible = defineModel<boolean>({ default: false })

const emit = defineEmits<{
  ok: []
  cancel: []
}>()

const regionCode = ref('')
const nextEffectiveMonth = ref('')
const rows = ref<SvipLevelConfigEditRow[]>(createEmptyEditRows())
const loading = ref(false)
const confirmLoading = ref(false)
let activeLoadToken = 0
let activeSaveToken = 0

const title = computed(() => t('svipLevelConfig.editModal.title'))
const regionLabel = computed(() =>
  t('svipLevelConfig.editModal.regionLabel', {
    region: getRegionLabel(regionCode.value)
  })
)
const nextEffectiveMonthLabel = computed(() =>
  nextEffectiveMonth.value
    ? t('svipLevelConfig.editModal.nextEffectiveMonth', {
        month: nextEffectiveMonth.value
      })
    : ''
)

const invalidLevels = computed<Set<SvipLevel>>(() =>
  findInvalidThresholdLevels(rows.value)
)
const missingLevels = computed(() => findMissingThresholdLevels(rows.value))
const missingLevelLabels = computed(() =>
  missingLevels.value.map(level => getLevelLabel(level)).join(' / ')
)
const hasInvalidOrder = computed(() => invalidLevels.value.size > 0)
const hasMissingThreshold = computed(() => missingLevels.value.length > 0)

const resetState = () => {
  activeLoadToken += 1
  activeSaveToken += 1
  visible.value = false
  regionCode.value = ''
  nextEffectiveMonth.value = ''
  rows.value = createEmptyEditRows()
  loading.value = false
  confirmLoading.value = false
}

const loadData = async () => {
  const loadToken = ++activeLoadToken

  loading.value = true
  try {
    const [pageRes, nextMonthRes] = await Promise.all([
      getSvipLevelConfigPage({
        regionCode: regionCode.value,
        current: 1,
        size: 100
      }),
      getSvipLevelConfigNextEffectiveMonth()
    ])

    const currentRecords = (pageRes.result?.records ??
      []) as SvipLevelConfigRecord[]
    const resolvedNextEffectiveMonth = nextMonthRes.result ?? ''

    if (loadToken !== activeLoadToken || !visible.value) {
      return
    }

    let nextMonthRecords: SvipLevelConfigExactRecord[] = []

    if (resolvedNextEffectiveMonth) {
      const exactListRes = await getSvipLevelConfigExactList({
        regionCode: regionCode.value,
        effectiveMonth: resolvedNextEffectiveMonth,
        fallback: false
      })

      if (loadToken !== activeLoadToken || !visible.value) {
        return
      }

      nextMonthRecords = exactListRes.result ?? []
    }

    nextEffectiveMonth.value = resolvedNextEffectiveMonth
    rows.value = buildSvipLevelConfigEditRows({
      currentRecords,
      nextMonthRecords
    })
  } catch (error) {
    console.error(error)
  } finally {
    if (loadToken === activeLoadToken) {
      loading.value = false
    }
  }
}

const open = (row: SvipLevelConfigViewRecord) => {
  visible.value = true
  regionCode.value = row.regionCode
  nextEffectiveMonth.value = ''
  rows.value = createEmptyEditRows()
  void loadData()
}

const handleCancel = () => {
  emit('cancel')
  resetState()
}

const handleOk = async () => {
  if (hasMissingThreshold.value) {
    message(
      t('svipLevelConfig.editModal.errorMissingThreshold', {
        levels: missingLevelLabels.value
      }),
      { type: 'error' }
    )
    return
  }

  if (hasInvalidOrder.value) {
    message(t('svipLevelConfig.editModal.errorHighMustNotLowerThanLow'), {
      type: 'error'
    })
    return
  }

  const saveToken = ++activeSaveToken

  confirmLoading.value = true
  try {
    const res = await upsertNextMonthSvipLevelConfig({
      regionCode: regionCode.value,
      items: buildSvipLevelConfigUpsertItems(rows.value)
    })

    if (saveToken !== activeSaveToken || !visible.value) {
      return
    }

    if (res.success) {
      message(t('operation.success'), { type: 'success' })
      emit('ok')
      resetState()
    } else {
      message(res.message || t('operation.failed'), { type: 'error' })
    }
  } catch (error) {
    console.error(error)
  } finally {
    if (saveToken === activeSaveToken) {
      confirmLoading.value = false
    }
  }
}

const getRowHint = (row: SvipLevelConfigEditRow) => {
  if (
    row.currentThresholdAmount === null &&
    !isValidDraftThreshold(row.draftThresholdAmount)
  ) {
    return t('svipLevelConfig.editModal.missingConfig')
  }

  if (
    row.nextConfigThresholdAmount === null &&
    isValidDraftThreshold(row.currentThresholdAmount) &&
    row.draftThresholdAmount === row.currentThresholdAmount
  ) {
    return t('svipLevelConfig.editModal.defaultInherit')
  }

  return ''
}

defineExpose({ open, close: resetState })
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="title"
    width="720"
    :close-on-click-modal="false"
    align-center
    @closed="resetState"
  >
    <div
      v-loading="loading"
      class="svip-level-edit"
    >
      <div class="region-label">
        {{ regionLabel }}
      </div>

      <div
        v-if="nextEffectiveMonthLabel"
        class="month-label"
      >
        {{ nextEffectiveMonthLabel }}
      </div>

      <div class="table-head">
        <span>{{ t('svipLevelConfig.table.level') }}</span>

        <span>{{ t('svipLevelConfig.table.currentThresholdAmount') }}</span>

        <span>{{ t('svipLevelConfig.table.nextThresholdAmount') }}</span>
      </div>

      <div class="rows">
        <div
          v-for="row in rows"
          :key="row.level"
          class="row"
          :class="{
            'is-invalid': invalidLevels.has(row.level),
            'is-missing': !isValidDraftThreshold(row.draftThresholdAmount)
          }"
        >
          <span class="level">{{ getLevelLabel(row.level) }}</span>

          <span class="current">
            {{
              formatThresholdAmount(
                row.currentThresholdAmount,
                t('svipLevelConfig.editModal.currentAmountEmpty')
              )
            }}
          </span>

          <div class="input-area">
            <el-input-number
              v-model="row.draftThresholdAmount"
              :min="1"
              :precision="0"
              :controls="false"
              :placeholder="t('svipLevelConfig.editModal.inputPlaceholder')"
              class="amount-input"
            />

            <div
              v-if="getRowHint(row)"
              class="row-hint"
            >
              {{ getRowHint(row) }}
            </div>
          </div>
        </div>
      </div>

      <div
        v-if="hasMissingThreshold"
        class="error-tip"
      >
        {{
          t('svipLevelConfig.editModal.errorMissingThresholdInline', {
            levels: missingLevelLabels
          })
        }}
      </div>

      <div
        v-if="hasInvalidOrder"
        class="error-tip"
      >
        {{ t('svipLevelConfig.editModal.errorHighMustNotLowerThanLow') }}
      </div>
    </div>

    <template #footer>
      <CustomButton @click="handleCancel">
        {{ t('buttons.close') }}
      </CustomButton>

      <CustomButton
        type="primary"
        :loading="confirmLoading"
        :disabled="loading"
        @click="handleOk"
      >
        {{ t('buttons.confirm') }}
      </CustomButton>
    </template>
  </el-dialog>
</template>

<style lang="scss" scoped>
.svip-level-edit {
  padding: 0.5rem 0.25rem 0;
}

.region-label {
  margin-bottom: 0.5rem;
  font-size: 1rem;
  font-weight: 600;
  text-align: center;
  color: var(--el-text-color-primary);
}

.month-label {
  margin-bottom: 1rem;
  font-size: 0.875rem;
  text-align: center;
  color: var(--el-text-color-secondary);
}

.table-head,
.row {
  display: grid;
  grid-template-columns: 96px 160px minmax(0, 1fr);
  gap: 0.75rem;
  align-items: start;
}

.table-head {
  padding: 0 0.75rem 0.5rem;
  margin-bottom: 0.25rem;
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--el-text-color-secondary);
}

.rows {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.row {
  padding: 0.75rem;
  background: var(--el-fill-color-blank);
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 8px;
}

.row.is-invalid {
  border-color: var(--el-color-danger);
}

.row.is-missing {
  border-style: dashed;
}

.level {
  padding-top: 0.5rem;
  color: var(--el-text-color-regular);
}

.current {
  padding-top: 0.5rem;
  color: var(--el-text-color-primary);
}

.input-area {
  min-width: 0;
}

.amount-input {
  width: 100%;
}

.row-hint {
  margin-top: 0.375rem;
  font-size: 0.75rem;
  line-height: 1.4;
  color: var(--el-text-color-secondary);
}

.row.is-missing .row-hint,
.row.is-invalid .row-hint,
.error-tip {
  color: var(--el-color-danger);
}

.error-tip {
  margin-top: 0.75rem;
  font-size: 0.8125rem;
  line-height: 1.5;
}
</style>
