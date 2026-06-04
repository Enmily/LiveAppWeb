<script setup lang="ts">
import ExchangeOrderList from './components/ExchangeOrderList.vue'
import { loadI18nModule } from '@/plugins/i18n'

defineOptions({ name: 'SvipExchangeOrder' })

// 兜底：若后端菜单没有配置 i18nModule，这里手动加载，保证中文文案正常渲染
loadI18nModule('svipExchangeOrder')
</script>

<template>
  <div class="svip-exchange-order-page">
    <ExchangeOrderList />
  </div>
</template>
