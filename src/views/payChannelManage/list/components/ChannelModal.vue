<script setup lang="ts">
import {
  PostPayChannelInsertOrUpdateRequest,
  postPayChannelInsertOrUpdate
} from '@/api/payChannel'
import { computed, ref } from 'vue'
import type { FormData } from '../types'
import type { FormInstance } from 'element-plus'
import type { TPayChannelRecord } from '../types'

import {
  buildCountrySelectionPaths,
  getAreaCodeByCountryCode
} from '@/utils/country'
import CountryCascader from '@/components/common/CountryCascader.vue'
import ImageUpload from '@/components/common/ImageUpload.vue'

import { message } from '@/utils/message'

import { t } from '@/plugins/i18n'

interface Emits {
  (e: 'success'): void
}

const emit = defineEmits<Emits>()
const visible = ref(false)
const formRef = ref<FormInstance>()
const isEdit = ref(false)
const modalTitle = computed(() =>
  isEdit.value
    ? t('payChannelManage.channelModal.title.edit')
    : t('payChannelManage.channelModal.title.add')
)

// 表单数据
const initialFormData = ref<PostPayChannelInsertOrUpdateRequest>({
  id: undefined,
  appId: 'kiti',
  name: '',
  previewUrl: '',
  countryList: [],
  versionList: [],
  platform: 3,
  status: 0,
  remark: ''
})
const formData = ref<PostPayChannelInsertOrUpdateRequest>(initialFormData.value)

// 表单规则
const rules = {
  name: [
    {
      required: true,
      message: t(
        'payChannelManage.channelModal.validation.channelNameRequired'
      ),
      trigger: 'blur'
    }
  ],
  previewUrl: [
    {
      required: true,
      message: t('payChannelManage.channelModal.validation.imageRequired'),
      trigger: 'change'
    }
  ],
  countryList: [
    {
      required: true,
      message: t(
        'payChannelManage.channelModal.validation.displayCountriesRequired'
      ),
      trigger: 'change'
    }
  ]
}

// 国家选择数据
const countrySelection = ref<string[][]>([])

// 版本限制操作符选项
const operatorOptions = [
  { label: t('payChannelManage.channelModal.operators.gt'), value: '>' },
  { label: t('payChannelManage.channelModal.operators.gte'), value: '>=' },
  { label: t('payChannelManage.channelModal.operators.lt'), value: '<' },
  { label: t('payChannelManage.channelModal.operators.lte'), value: '<=' }
]

// 重置表单
const resetForm = () => {
  formData.value = {
    ...initialFormData.value,
    versionList: []
  }
  formRef.value?.resetFields()
  countrySelection.value = []
}

// 监听编辑数据变化
const open = (row: TPayChannelRecord | null) => {
  visible.value = true
  if (row) {
    isEdit.value = true
    // 只提取表单需要的字段
    formData.value = {
      id: row.id,
      appId: row.appId || 'kiti',
      name: row.name || '',
      previewUrl: row.previewUrl || '',
      countryList: row.countryList || [],
      versionList: row.versionList ? [...row.versionList] : [],
      platform: row.platform || 3,
      status: row.status ?? 0,
      remark: row.remark || ''
    } as PostPayChannelInsertOrUpdateRequest

    // 根据国家代码构建级联选择器的路径
    countrySelection.value = buildCountrySelectionPaths(row?.countryList || [])
  } else {
    isEdit.value = false
    resetForm()
  }
}

// 国家选择变化处理
const handleCountryChange = (countries: string[]) => {
  // countries 是扁平化的国家代码数组，如 ['SA', 'AE']
  const existingCountries = new Map(
    (formData.value.countryList || []).map(item => [item.country, item])
  )

  // 保留已存在国家的完整数据，新增的国家创建新数据
  formData.value.countryList = countries.map(countryCode => {
    const existing = existingCountries.get(countryCode)

    if (existing) {
      // 保留原有数据（包括 id 等字段）
      return existing
    }

    // 新增国家，创建新数据
    return {
      country: countryCode,
      area: getAreaCodeByCountryCode(countryCode)
    }
  })
}

// 添加版本限制
const addVersionRestriction = () => {
  formData.value.versionList.push({
    version: '',
    relation: '>='
  })
}

// 删除版本限制
const removeVersionRestriction = (index: number) => {
  formData.value.versionList.splice(index, 1)
}

// PNG图片上传验证
const handlePngUpload = (file: File) => {
  const isPng = file.type === 'image/png'

  if (!isPng) {
    message(t('payChannelManage.channelModal.message.imageFormatError'), {
      type: 'error'
    })
    return false
  }
  return true
}

// 保存
const handleSave = async () => {
  try {
    await formRef.value?.validate()
    // 验证必填字段
    const res = await postPayChannelInsertOrUpdate({
      ...formData.value,
      type: 1
    })

    if (res.resultCode === 1) {
      isEdit.value
        ? message(t('payChannelManage.channelModal.message.editSuccess'), {
            type: 'success'
          })
        : message(t('payChannelManage.channelModal.message.addSuccess'), {
            type: 'success'
          })
      emit('success')
      visible.value = false
    } else {
      message(res.message, { type: 'warning' })
    }
  } catch (error) {
    message(t('payChannelManage.channelModal.message.operationFailed'), {
      type: 'error'
    })
  }
}

// 关闭弹窗
const handleClose = () => {
  visible.value = false
  formRef.value?.resetFields()
  resetForm()
}

// 暴露方法给父组件
defineExpose({
  open
})
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="modalTitle"
    width="80%"
    @close="handleClose"
  >
    <div class="channel-modal">
      <div class="form-section">
        <el-form
          ref="formRef"
          :model="formData"
          :rules="rules"
          label-width="auto"
        >
          <el-form-item
            :label="t('payChannelManage.channelModal.form.channelId')"
          >
            <el-input
              v-model="formData.id"
              disabled
              :placeholder="
                t('payChannelManage.channelModal.form.channelIdPlaceholder')
              "
            />
          </el-form-item>

          <el-form-item
            :label="t('payChannelManage.channelModal.form.appId')"
            required
          >
            <el-select
              v-model="formData.appId"
              :placeholder="
                t('payChannelManage.channelModal.form.appIdPlaceholder')
              "
            >
              <el-option
                label="kiti"
                value="kiti"
              />
            </el-select>
          </el-form-item>

          <el-form-item
            :label="t('payChannelManage.channelModal.form.channelName')"
            prop="name"
            required
          >
            <el-input
              v-model="formData.name"
              :placeholder="
                t('payChannelManage.channelModal.form.channelNamePlaceholder')
              "
            />
          </el-form-item>

          <ImageUpload
            v-model="formData.previewUrl"
            :label="t('payChannelManage.channelModal.form.channelImage')"
            prop="previewUrl"
            :required="true"
            :before-upload="handlePngUpload"
            accept="image/png"
          />

          <el-form-item
            :label="t('payChannelManage.channelModal.form.displayCountries')"
            prop="countryList"
            required
          >
            <CountryCascader
              v-model="countrySelection"
              label=""
              @change="handleCountryChange"
            />
          </el-form-item>

          <el-form-item
            :label="
              t('payChannelManage.channelModal.form.clientVersionRestrictions')
            "
          >
            <div class="version-restrictions">
              <div class="version-list">
                <div
                  v-for="(item, index) in formData.versionList"
                  :key="index"
                  class="version-item"
                >
                  <div class="version-inputs">
                    <el-select
                      v-model="item.relation"
                      style="width: 100px"
                    >
                      <el-option
                        v-for="option in operatorOptions"
                        :key="option.value"
                        :label="option.label"
                        :value="option.value"
                      />
                    </el-select>

                    <el-input
                      v-model="item.version"
                      :placeholder="
                        t(
                          'payChannelManage.channelModal.form.versionPlaceholder'
                        )
                      "
                      style="width: 150px; margin: 0 10px"
                    />
                  </div>

                  <el-button
                    v-if="formData.versionList.length >= 1"
                    type="danger"
                    size="small"
                    @click="removeVersionRestriction(index)"
                  >
                    {{ t('buttons.delete') }}
                  </el-button>
                </div>
              </div>

              <el-button
                type="primary"
                @click="addVersionRestriction"
              >
                {{ t('buttons.add') }}
              </el-button>
            </div>
          </el-form-item>

          <el-form-item
            :label="t('payChannelManage.channelModal.form.channelStatus')"
            required
          >
            <el-radio-group v-model="formData.status">
              <el-radio :value="0">{{
                t('payChannelManage.channelModal.status.offline')
              }}</el-radio>

              <el-radio :value="1">{{
                t('payChannelManage.channelModal.status.online')
              }}</el-radio>
            </el-radio-group>
          </el-form-item>

          <el-form-item
            :label="t('payChannelManage.channelModal.form.channelPlatform')"
            required
          >
            <el-radio-group v-model="formData.platform">
              <el-radio :value="3">{{
                t('payChannelManage.channelModal.platform.all')
              }}</el-radio>

              <el-radio :value="2">{{
                t('payChannelManage.channelModal.platform.ios')
              }}</el-radio>

              <el-radio :value="1">{{
                t('payChannelManage.channelModal.platform.android')
              }}</el-radio>
            </el-radio-group>
          </el-form-item>

          <el-form-item :label="t('payChannelManage.channelModal.form.notes')">
            <el-input
              v-model="formData.remark"
              type="textarea"
              :placeholder="
                t('payChannelManage.channelModal.form.notesPlaceholder')
              "
              :rows="3"
            />
          </el-form-item>
        </el-form>
      </div>
    </div>

    <template #footer>
      <el-button @click="handleClose">{{ t('buttons.cancel') }}</el-button>

      <el-button
        type="primary"
        @click="handleSave"
        >{{ t('buttons.submit') }}</el-button
      >
    </template>
  </el-dialog>
</template>

<style lang="scss" scoped>
.channel-modal {
  display: flex;
  gap: 20px;

  .form-section {
    flex: 1;
  }

  .description-section {
    flex: 1;
    max-height: 600px;
    padding: 20px;
    overflow-y: auto;
    background-color: #f5f5f5;
    border-radius: 8px;

    h3 {
      margin-top: 0;
      margin-bottom: 16px;
      color: #333;
    }

    ol {
      padding-left: 20px;

      li {
        margin-bottom: 8px;
        line-height: 1.5;
        color: #666;
      }
    }
  }
}

.country-selection {
  .country-tabs {
    margin-top: 16px;
  }
}

.version-restrictions {
  .version-form {
    display: flex;
    align-items: center;
    margin-bottom: 16px;
  }

  .version-list {
    margin-bottom: 16px;

    .version-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 8px 12px;
      margin-bottom: 8px;
      background-color: #f5f5f5;
      border-radius: 4px;
    }
  }

  .operator-labels {
    display: flex;
    gap: 16px;

    .operator-item {
      display: flex;
      flex-direction: column;
      gap: 4px;
      align-items: center;

      span {
        font-size: 12px;
        color: #666;
      }
    }
  }
}
</style>
