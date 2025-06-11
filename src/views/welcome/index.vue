<script setup lang="ts">
import { getConfig } from '@/config'
import { t } from '@/plugins/i18n'

defineOptions({
  name: 'Welcome'
})

const { Title, ModeSuffix } = getConfig()
// app.development app.title app.production
const welcome = `${t('app.welcome')} ${t(Title)}-${t(ModeSuffix)}`
</script>

<template>
  <h1>{{ welcome }}</h1>
</template>
