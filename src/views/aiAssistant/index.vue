<script setup lang="ts">
import AssistantList from './components/AssistantList.vue'
import UserBinding from './components/UserBinding.vue'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'

defineOptions({
  name: 'AiAssistant'
})

const activeTab = ref<'assistant' | 'binding'>('assistant')
</script>

<template>
  <div class="ai-assistant-page bg-bg_color">
    <el-tabs
      v-model="activeTab"
      type="card"
    >
      <el-tab-pane
        :label="t('aiAssistant.tabs.assistant')"
        name="assistant"
        lazy
      >
        <div class="p-3">
          <AssistantList />
        </div>
      </el-tab-pane>

      <el-tab-pane
        :label="t('aiAssistant.tabs.binding')"
        name="binding"
        lazy
      >
        <div class="p-3">
          <UserBinding />
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>
