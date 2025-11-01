<script setup lang="ts">
import PayChannelManageList from './list/index.vue'
import PayChannelPricing from './pricing/index.vue'
import PayChannelSorting from './sorting/index.vue'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'

defineOptions({
  name: 'PayChannelManageIndex'
})

const activeTab = ref('list')
</script>

<template>
  <div class="pay-channel-manage-page">
    <el-tabs
      v-model="activeTab"
      type="card"
    >
      <el-tab-pane
        :label="t('payChannelManage.main.tabs.pricing')"
        name="pricing"
        lazy
      >
        <PayChannelPricing />
      </el-tab-pane>

      <el-tab-pane
        :label="t('payChannelManage.main.tabs.sorting')"
        name="sorting"
        lazy
      >
        <PayChannelSorting />
      </el-tab-pane>

      <el-tab-pane
        :label="t('payChannelManage.main.tabs.list')"
        name="list"
        lazy
      >
        <PayChannelManageList />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<style lang="scss" scoped>
.pay-channel-manage-page {
  padding: 20px;
  background-color: #fff;
}
</style>
