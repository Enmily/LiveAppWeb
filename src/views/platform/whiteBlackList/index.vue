<script setup lang="ts">
import { onMounted, ref } from 'vue'
import BsnCfgList from './components/BsnCfgList.vue'
import SpecificCfgList from './components/SpecificCfgList.vue'
import { t } from '@/plugins/i18n'

defineOptions({
  name: 'BusinessConfig'
})

const bsnCfgListRef = ref<InstanceType<typeof BsnCfgList>>()
const specificCfgListRef = ref<InstanceType<typeof SpecificCfgList>>()

const handleLoad = () => {
  specificCfgListRef.value?.onSearch()
  bsnCfgListRef.value?.onSearch()
}

const activeTab = ref('business')

// 初始化
onMounted(() => {
  handleLoad()
})
</script>

<template>
  <div class="business-config bg-bg_color">
    <el-tabs
      v-model="activeTab"
      type="card"
    >
      <el-tab-pane
        :label="t('whiteBlackList.tab.businessConfigTitle')"
        name="business"
        lazy
      >
        <BsnCfgList ref="bsnCfgListRef" />
      </el-tab-pane>

      <el-tab-pane
        :label="t('whiteBlackList.tab.specificConfigTitle')"
        name="specific"
        lazy
      >
        <SpecificCfgList ref="specificCfgListRef" />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>
