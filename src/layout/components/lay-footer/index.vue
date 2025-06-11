<script setup lang="ts">
import { getConfig } from '@/config'
import { t } from '@/plugins/i18n'

const { Title, ModeSuffix } = getConfig()
// app.title
const title = `${t(Title)}-${t(ModeSuffix)}`
</script>

<template>
  <footer
    class="layout-footer text-[rgba(0,0,0,0.6)] dark:text-[rgba(220,220,242,0.8)]"
  >
    Copyright © 2025-present
    <a
      class="hover:text-primary"
      href="#"
    >
      &nbsp;{{ title }}
    </a>
  </footer>
</template>

<style lang="scss" scoped>
.layout-footer {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  padding: 0 0 8px;
  font-size: 14px;
}
</style>
