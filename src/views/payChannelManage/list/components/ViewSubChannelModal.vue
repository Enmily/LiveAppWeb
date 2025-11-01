<script setup lang="ts">
import type { ChannelData, SubChannelData } from '../types'
import SubChannelModal from './SubChannelModal.vue'

import { getPageConfig } from '../pageConfig'
import { postPayChannelSubList } from '@/api/payChannelSub'
import { ref } from 'vue'

import { t } from '@/plugins/i18n'

interface Emits {
  (e: 'success'): void
}

const emit = defineEmits<Emits>()
const visible = ref(false)
const formRef = ref()

// 表单数据
const formData = ref<ChannelData>({
  channelId: '',
  channelName: '',
  appId: '',
  status: undefined,
  platform: undefined
})
const subChannelModalRef = ref<InstanceType<typeof SubChannelModal> | null>(
  null
)

// 子渠道列表数据
const subChannelList = ref<SubChannelData[]>([])
// 加载状态
const loading = ref(false)

// 表格列配置
const { subChannelTableColumns } = getPageConfig()
// 打开模态框
const open = async (channelInfo: ChannelData) => {
  visible.value = true
  formData.value = {
    channelId: channelInfo.channelId,
    channelName: channelInfo.channelName,
    appId: channelInfo.appId,
    status: channelInfo.status,
    platform: channelInfo.platform
  }

  // 这里应该调用API获取子渠道列表
  await fetchSubChannelList(channelInfo.channelId)
}

// 获取子渠道列表
const fetchSubChannelList = async (channelId: string) => {
  try {
    loading.value = true
    // 这里应该调用实际的API
    const res = await postPayChannelSubList({
      id: channelId
    })

    if (res.resultCode === 1) {
      // subChannelList.value = res.result.map(item => ({
      //   id: item.id,
      //   subChannelName: item.name,
      //   onlineCountry: item.countryList
      //     .map(country => country.country)
      //     .join(','),
      //   code: item.code || '',
      //   previewUrl: item.previewUrl,
      //   countryList: item.countryList
      // }))
      subChannelList.value = res.result
    }
  } catch (error) {
    console.error(
      t('payChannelManage.viewSubChannelModal.message.fetchSubChannelError'),
      error
    )
  } finally {
    loading.value = false
  }
}

// 编辑子渠道
const onEdit = (row: SubChannelData) => {
  // 在本页打开子渠道编辑弹窗，传入父渠道信息 + 当前子渠道行用于回显
  subChannelModalRef.value?.open(
    {
      channelId: formData.value.channelId,
      channelName: formData.value.channelName,
      appId: formData.value.appId,
      status: formData.value.status,
      platform: formData.value.platform
    },
    row
  )
}
const resetForm = () => {
  formData.value = {
    channelId: '',
    channelName: ''
  }
  subChannelList.value = []
}
// 关闭弹窗
const handleClose = () => {
  visible.value = false
  resetForm()
  formRef.value?.resetFields()
}

// 暴露方法给父组件
defineExpose({
  open
})
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="t('payChannelManage.viewSubChannelModal.title')"
    width="600px"
    @close="handleClose"
  >
    <div class="view-sub-channel-modal">
      <!-- 渠道信息 -->
      <div class="channel-info">
        <el-form
          ref="formRef"
          :model="formData"
          label-width="auto"
        >
          <el-form-item
            :label="t('payChannelManage.viewSubChannelModal.form.channelId')"
          >
            <el-input
              v-model="formData.channelId"
              disabled
              :placeholder="
                t(
                  'payChannelManage.viewSubChannelModal.form.channelIdPlaceholder'
                )
              "
            />
          </el-form-item>

          <el-form-item
            :label="t('payChannelManage.viewSubChannelModal.form.channel')"
          >
            <el-input
              v-model="formData.channelName"
              disabled
              :placeholder="
                t(
                  'payChannelManage.viewSubChannelModal.form.channelPlaceholder'
                )
              "
            />
          </el-form-item>
        </el-form>
      </div>

      <!-- 子渠道列表 -->
      <div class="sub-channel-table">
        <PureTable
          :data="subChannelList"
          :columns="subChannelTableColumns"
          :loading="loading"
          :pagination="{ hide: true }"
          border
          stripe
        >
          <template #channelImage="{ row }">
            <el-avatar
              shape="square"
              :src="row.previewUrl"
              :size="40"
            />
          </template>

          <template #operation="{ row }">
            <el-button
              type="primary"
              link
              @click="onEdit(row)"
            >
              {{ t('buttons.edit') }}
            </el-button>
          </template>
        </PureTable>
      </div>

      <SubChannelModal
        ref="subChannelModalRef"
        @success="() => fetchSubChannelList(formData.channelId)"
      />
    </div>
  </el-dialog>
</template>

<style lang="scss" scoped>
.view-sub-channel-modal {
  .channel-info {
    margin-bottom: 20px;
  }

  .sub-channel-table {
    margin-bottom: 20px;
  }

  .description {
    padding: 10px;
    margin-top: 20px;
    background-color: #f5f5f5;
    border-radius: 4px;

    p {
      margin: 0;
      font-size: 14px;
      color: #666;
      text-align: center;
    }
  }
}
</style>
