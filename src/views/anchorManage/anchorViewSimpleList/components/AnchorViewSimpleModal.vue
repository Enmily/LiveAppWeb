<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { EditAnchorAuditType } from '../types'
import { checkSimple } from '@/api/anchorManage/anchorViewSimpleList'
import { getPageConfig } from '../pageConfig'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

const visible = ref(false)
const formRef = ref<ElFormInstance>()
const confirmLoading = ref(false)
const { qualityStatusOption } = getPageConfig()
const videoRef = ref<HTMLVideoElement>()

const formModel = ref<EditAnchorAuditType>({
  idNum: '',
  nickname: '',
  userId: '',
  unionName: '',
  videoUrl: '',
  qualityStatus: ''
})

const formRules: ElFormRules = {}

const getFinalReviewLevelLabel = level => {
  if (!level) {
    return 'Normal'
  }

  const levelMap = {
    1: 'Normal',
    2: 'Selected',
    3: 'Star',
    6: 'Challenger'
  }

  return levelMap[level] || 'Unknown'
}

const editAnchor = row => {
  formRef.value?.resetFields()
  visible.value = true
  nextTick(() => {
    formModel.value = {
      ...row,
      qualityStatus: getFinalReviewLevelLabel(row.primaryReviewLevel)
    }
  })
}

const props = defineProps<{
  fetchData: () => void
}>()

const close = () => {
  nextTick(() => {
    formRef.value?.resetFields()
    visible.value = false
    pauseVideo()
  })
}

const pauseVideo = () => {
  if (videoRef.value) {
    videoRef.value.pause()
    videoRef.value.muted = true
    videoRef.value.currentTime = 0
  }
}

const getFinalCommitReviewLevelLabel = level => {
  if (level === '-') {
    const levelMap = {
      '-': 'Normal'
    }

    return levelMap[level] || null
  }
  return level
}

const handleOk = async () => {
  if (!formRef.value) {
    return
  }

  try {
    await formRef.value.validate()
  } catch (e) {
    console.error('表单校验失败:', e)
    return
  }

  confirmLoading.value = true

  try {
    const editFormData = {
      ...formModel.value,
      qualityStatus: getFinalCommitReviewLevelLabel(
        formModel.value.qualityStatus
      )
    }

    const res = await checkSimple(editFormData)

    if (res.success) {
      message(res.message, { type: 'success' })
      close()
      await props.fetchData()
    } else {
      message(res.message, { type: 'warning' })
    }
  } catch (error) {
    message(t('tips.operateFailed'), { type: 'error' })
  } finally {
    confirmLoading.value = false
  }
}

const handleVideoError = () => {
  message(t('anchorViewSimpleList.videoError'), { type: 'error' })
}

defineExpose({ editAnchor })
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="t('anchorViewSimpleList.firstAuditEdit')"
    :width="900"
    :close-on-click-modal="false"
  >
    <el-form
      ref="formRef"
      :model="formModel"
      :rules="formRules"
      label-width="200px"
    >
      <el-form-item
        :label="t('anchorViewSimpleList.anchorName')"
        prop="nickname"
      >
        <el-input
          v-model="formModel.nickname"
          disabled
        />
      </el-form-item>

      <el-form-item
        :label="t('common.userId')"
        prop="idNum"
      >
        <el-input
          v-model="formModel.idNum"
          disabled
        />
      </el-form-item>

      <el-form-item
        :label="t('anchorViewSimpleList.unionName')"
        prop="unionName"
      >
        <el-input
          v-model="formModel.unionName"
          disabled
        />
      </el-form-item>

      <el-form-item
        :label="t('anchorViewSimpleList.videoUrl')"
        prop="videoUrl"
      >
        <el-input v-model="formModel.videoUrl" />
      </el-form-item>

      <el-form-item :label="t('anchorViewSimpleList.watchVideo')">
        <div
          v-show="formModel.videoUrl"
          style="width: 350px; height: 200px"
        >
          <video
            ref="videoRef"
            :key="formModel.videoUrl"
            controls
            style="width: 100%; height: 100%"
            @error="handleVideoError"
          >
            <source
              :src="formModel.videoUrl"
              type="video/mp4"
            />
            {{ t('anchorViewSimpleList.videoNotSupport') }}
          </video>
        </div>
      </el-form-item>

      <el-form-item
        :label="t('anchorViewSimpleList.qualityStatus')"
        prop="qualityStatus"
      >
        <el-select v-model="formModel.qualityStatus">
          <el-option
            v-for="item in qualityStatusOption"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button
        type="info"
        @click="close"
      >
        {{ t('buttons.close') }}
      </el-button>

      <el-button
        type="primary"
        :loading="confirmLoading"
        @click="handleOk"
      >
        {{ t('buttons.confirm') }}
      </el-button>
    </template>
  </el-dialog>
</template>
