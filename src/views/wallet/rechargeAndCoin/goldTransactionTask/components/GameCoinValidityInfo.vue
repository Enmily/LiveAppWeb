<template>
  <div v-if="row.status === 2">
    <div v-if="row.operationType === 1">
      <div
        v-if="
          row.unLockGameCoinValidityType !== null ||
          row.lockGameCoinValidityType !== null
        "
      >
        <div v-if="row.unLockGameCoinValidityType !== null">
          {{ t('goldTransactionTask.availableBalanceExpireTime') }}:
          {{
            row.unLockGameCoinValidityType === 1
              ? t('goldTransactionTask.permanent')
              : row.unLockGameCoinExpireTime
          }}
        </div>

        <div
          v-if="row.lockGameCoinValidityType !== null && row.targetIdType === 1"
        >
          {{ t('goldTransactionTask.frozenBalanceExpireTime') }}:
          {{
            row.lockGameCoinValidityType === 1
              ? t('goldTransactionTask.permanent')
              : row.lockGameCoinExpireTime
          }}
        </div>
      </div>

      <span v-else>/</span>
    </div>

    <span v-else>/</span>
  </div>

  <template v-else>
    <div v-if="row.operationType === 1">
      <div
        v-if="
          row.unLockGameCoinValidityType !== null ||
          row.lockGameCoinValidityType !== null
        "
      >
        <div v-if="row.unLockGameCoinValidityType !== null">
          {{ t('goldTransactionTask.availableBalanceValidPeriod') }}:
          {{
            row.unLockGameCoinValidityType === 1
              ? t('goldTransactionTask.permanent')
              : `${row.unLockGameCoinValidityDays}${t('goldTransactionTask.day')}`
          }}
        </div>

        <div
          v-if="row.lockGameCoinValidityType !== null && row.targetIdType === 1"
        >
          {{ t('goldTransactionTask.frozenBalanceValidPeriod') }}:
          {{
            row.lockGameCoinValidityType === 1
              ? t('goldTransactionTask.permanent')
              : `${row.lockGameCoinValidityDays}${t('goldTransactionTask.day')}`
          }}
        </div>
      </div>

      <span v-else>/</span>
    </div>

    <span v-else>/</span>
  </template>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
const { t } = useI18n()

defineProps<{ row: Record<string, any> }>()
</script>
