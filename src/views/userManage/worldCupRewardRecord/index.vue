<script setup lang="ts">
import WorldCupRewardRecordList from './components/WorldCupRewardRecordList.vue'
import { loadI18nModule } from '@/plugins/i18n'

defineOptions({ name: 'WorldCupRewardRecord' })

loadI18nModule('worldCupRewardRecord')
</script>

<template>
  <div class="world-cup-reward-record-page">
    <WorldCupRewardRecordList />
  </div>
</template>
