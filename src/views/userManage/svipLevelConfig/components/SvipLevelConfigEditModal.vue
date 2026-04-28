<script setup lang="ts">
import { SVIP_LEVELS, getLevelLabel, getRegionLabel } from '../pageConfig'
import type {
  SvipLevel,
  SvipLevelConfigExactRecord,
  SvipLevelConfigRecord,
  SvipLevelConfigUpsertItem
} from '../types'
import { computed, ref } from 'vue'
import {
  getSvipLevelConfigExactList,
  getSvipLevelConfigNextEffectiveMonth,
  getSvipLevelConfigPage,
  upsertNextMonthSvipLevelConfig
} from '@/api/userManage/svipLevelConfig'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

const visible = defineModel<boolean>({ default: false })

const emit = defineEmits<{
  ok: []
  cancel: []
}>()

interface RowState {
  level: SvipLevel
  originalAmount?: number
  nextAmount: number | null
}

const regionCode = ref('')
const nextEffectiveMonth = ref('')
const rows = ref<RowState[]>(createEmptyRows())
const loading = ref(false)
const confirmLoading = ref(false)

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

const effectiveAmounts = computed(() =>
  rows.value.map(r => (r.nextAmount !== null ? r.nextAmount : r.originalAmount))
)

const invalidLevels = computed<Set<SvipLevel>>(() => {
  const invalid = new Set<SvipLevel>()
  const amounts = effectiveAmounts.value

  for (let i = 0; i < rows.value.length - 1; i++) {
    const low = amounts[i]
    const high = amounts[i + 1]

    if (
      low !== null &&
      low !== undefined &&
      high !== null &&
      high !== undefined &&
      high < low
    ) {
      invalid.add(rows.value[i].level)
      invalid.add(rows.value[i + 1].level)
    }
  }

  return invalid
})

const hasError = computed(() => invalidLevels.value.size > 0)

function createEmptyRows(): RowState[] {
  return SVIP_LEVELS.map(level => ({
    level,
    originalAmount: void 0,
    nextAmount: null
  }))
}

function buildLevelAmountMap(
  records: Array<Pick<SvipLevelConfigRecord, 'level' | 'thresholdAmount'>>
): Map<SvipLevel, number> {
  const map = new Map<SvipLevel, number>()

  records.forEach(record => {
    if (
      record.level !== null &&
      record.level !== undefined &&
      record.thresholdAmount !== null &&
      record.thresholdAmount !== undefined
    ) {
      map.set(record.level, record.thresholdAmount)
    }
  })

  return map
}

const loadData = async () => {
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

    nextEffectiveMonth.value = nextMonthRes.result ?? ''

    let nextMonthRecords: SvipLevelConfigExactRecord[] = []

    if (nextEffectiveMonth.value) {
      const exactListRes = await getSvipLevelConfigExactList({
        regionCode: regionCode.value,
        effectiveMonth: nextEffectiveMonth.value,
        fallback: false
      })

      nextMonthRecords = exactListRes.result ?? []
    }

    const currentAmountMap = buildLevelAmountMap(currentRecords)
    const nextAmountMap = buildLevelAmountMap(nextMonthRecords)

    rows.value = SVIP_LEVELS.map(level => ({
      level,
      originalAmount: currentAmountMap.get(level),
      nextAmount: nextAmountMap.get(level) ?? null
    }))
  } catch (err) {
    console.error(err)
  } finally {
    loading.value = false
  }
}

const open = (row: SvipLevelConfigRecord) => {
  visible.value = true
  regionCode.value = row.regionCode
  nextEffectiveMonth.value = ''
  rows.value = createEmptyRows()
  loadData()
}

const close = () => {
  visible.value = false
  regionCode.value = ''
  nextEffectiveMonth.value = ''
  rows.value = createEmptyRows()
}

const handleCancel = () => {
  emit('cancel')
  close()
}

const handleOk = async () => {
  if (hasError.value) {
    message(t('svipLevelConfig.editModal.errorHighMustNotLowerThanLow'), {
      type: 'error'
    })
    return
  }

  const items: SvipLevelConfigUpsertItem[] = rows.value
    .filter(r => r.nextAmount !== null && r.nextAmount > 0)
    .map(r => ({
      level: r.level,
      thresholdAmount: r.nextAmount as number
    }))

  if (!items.length) {
    handleCancel()
    return
  }

  confirmLoading.value = true
  try {
    const res = await upsertNextMonthSvipLevelConfig({
      regionCode: regionCode.value,
      items
    })

    if (res.success) {
      message(t('operation.success'), { type: 'success' })
      emit('ok')
      close()
    } else {
      message(res.message || t('operation.failed'), { type: 'error' })
    }
  } catch (err) {
    console.error(err)
  } finally {
    confirmLoading.value = false
  }
}

const formatAmount = (value?: number | null) =>
  value !== null && value !== undefined && !Number.isNaN(Number(value))
    ? Number(value).toLocaleString()
    : t('svipLevelConfig.editModal.currentAmountEmpty')

defineExpose({ open, close })
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="title"
    width="560"
    :close-on-click-modal="false"
    align-center
    @close="handleCancel"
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

      <div class="rows">
        <div
          v-for="row in rows"
          :key="row.level"
          class="row"
        >
          <span class="label">{{ getLevelLabel(row.level) }}:</span>

          <span class="original">{{ formatAmount(row.originalAmount) }}</span>

          <span class="modify-to">
            {{ t('svipLevelConfig.editModal.modifyTo') }}
          </span>

          <el-input-number
            v-model="row.nextAmount"
            :min="1"
            :precision="0"
            :controls="false"
            :placeholder="t('svipLevelConfig.editModal.inputPlaceholder')"
            class="amount-input"
            :class="{ 'is-invalid': invalidLevels.has(row.level) }"
          />
        </div>
      </div>

      <div
        v-if="hasError"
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
        :disabled="hasError"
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

  .region-label {
    margin-bottom: 0.5rem;
    font-size: 1rem;
    font-weight: 500;
    text-align: center;
  }

  .month-label {
    margin-bottom: 1.25rem;
    font-size: 0.875rem;
    color: var(--el-text-color-secondary);
    text-align: center;
  }

  .rows {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  .row {
    display: grid;
    grid-template-columns: 72px 120px 60px 1fr;
    gap: 0.75rem;
    align-items: center;

    .label {
      color: var(--el-text-color-regular);
      text-align: right;
    }

    .original {
      color: var(--el-text-color-primary);
    }

    .modify-to {
      color: var(--el-text-color-regular);
      text-align: center;
    }

    .amount-input {
      width: 100%;
    }
  }

  .error-tip {
    margin-top: 0.75rem;
    font-size: 0.75rem;
    color: var(--el-color-danger);
    text-align: center;
  }
}

.svip-level-edit :deep(.amount-input.is-invalid .el-input__wrapper) {
  box-shadow: 0 0 0 1px var(--el-color-danger) inset !important;
}
</style>
