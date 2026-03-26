<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { EditTagParamsType } from '../../types'
import { editBeautyApi } from '@/api/liveManage/beautyList'
import { getPageConfig } from './pageConfig'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

const defaultFormModel = () => ({
  tab_en: '',
  tab_tr: '',
  tab_ar: '',
  tabRu: '',
  type: '',
  sort: 0,
  remark: '',
  id: ''
})

const formModel = ref<EditTagParamsType>(defaultFormModel())
const { typeOptions } = getPageConfig()
const visible = ref(false)
const confirmLoading = ref(false)
const editFormRef = ref<ElFormInstance>()

const validatorRules = {
  tab_en: [
    {
      required: true,
      message: t('beautyList.rules.inputEnglish'),
      trigger: 'blur'
    }
  ],
  tab_tr: [
    {
      required: true,
      message: t('beautyList.rules.inputTurkish'),
      trigger: 'blur'
    }
  ],
  tab_ar: [
    {
      required: true,
      message: t('beautyList.rules.inputArabic'),
      trigger: 'blur'
    }
  ],
  tabRu: [
    {
      required: true,
      message: t('beautyList.rules.inputRussian'),
      trigger: 'blur'
    }
  ],
  type: [
    {
      required: true,
      message: t('beautyList.rules.inputType'),
      trigger: 'change'
    }
  ],
  sort: [
    {
      required: true,
      message: t('beautyList.rules.inputTabOrder'),
      trigger: 'blur'
    }
  ]
}

const handleEditModalCancel = () => {
  visible.value = false
}

const props = defineProps<{
  fetchData: () => void
}>()

const reset = () => {
  editFormRef.value?.resetFields()
  formModel.value = defaultFormModel()
}

const close = () => {
  reset()
  visible.value = false
}

const handleOk = async () => {
  try {
    await editFormRef.value.validate()
  } catch (e) {
    console.error('表单校验失败:', e)
    return
  }
  confirmLoading.value = true
  try {
    const params = {
      ...formModel.value,
      resourceType: '0',
      tagId: formModel.value.id
    }
    const res = await editBeautyApi(params)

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

const show = row => {
  visible.value = true
  nextTick(() => {
    formModel.value = {
      ...row,
      tab_en: row.tagNameEn,
      tab_tr: row.tagNameTr,
      tab_ar: row.tagNameAr,
      tabRu: row.tagNameRu,
      type: row.type.toString()
    }
  })
}

defineExpose({
  show
})
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="t('beautyList.editBeautyTag')"
    width="800px"
    :close-on-click-modal="false"
  >
    <el-form
      ref="editFormRef"
      :model="formModel"
      :rules="validatorRules"
      label-width="100px"
    >
      <el-form-item :label="t('beautyList.beautyListColumn.tabName')">
        <el-row :gutter="16">
          <el-col :span="6">
            <el-form-item prop="tab_en">
              <el-input
                v-model="formModel.tab_en"
                :placeholder="t('beautyList.rules.inputEnglish')"
              />

              <div class="input-help">
                {{ t('beautyList.beautyListColumn.en') }}
              </div>
            </el-form-item>
          </el-col>

          <el-col :span="6">
            <el-form-item prop="tab_tr">
              <el-input
                v-model="formModel.tab_tr"
                :placeholder="t('beautyList.rules.inputTurkish')"
              />

              <div class="input-help">
                {{ t('beautyList.beautyListColumn.tr') }}
              </div>
            </el-form-item>
          </el-col>

          <el-col :span="6">
            <el-form-item prop="tab_ar">
              <el-input
                v-model="formModel.tab_ar"
                :placeholder="t('beautyList.rules.inputArabic')"
              />

              <div class="input-help">
                {{ t('beautyList.beautyListColumn.ar') }}
              </div>
            </el-form-item>
          </el-col>

          <el-col :span="6">
            <el-form-item prop="tabRu">
              <el-input
                v-model="formModel.tabRu"
                :placeholder="t('beautyList.rules.inputRussian')"
              />

              <div class="input-help">
                {{ t('beautyList.beautyListColumn.ru') }}
              </div>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form-item>

      <el-form-item
        :label="t('beautyList.beautyListColumn.type')"
        prop="type"
      >
        <el-select
          v-model="formModel.type"
          :placeholder="t('beautyList.rules.inputType')"
          :disabled="!!formModel.id"
        >
          <el-option
            v-for="item in typeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
            {{ item.label }}
          </el-option>
        </el-select>
      </el-form-item>

      <el-form-item
        :label="t('beautyList.beautyListColumn.tabOrder')"
        prop="sort"
      >
        <el-input-number
          v-model="formModel.sort"
          :min="0"
          :max="999"
          controls-position="right"
          :placeholder="t('beautyList.rules.inputTabOrder')"
          style="width: 100%"
        />
      </el-form-item>

      <el-form-item
        :label="t('common.remark')"
        prop="remark"
      >
        <el-input
          v-model="formModel.remark"
          type="textarea"
          :rows="4"
          :placeholder="t('beautyList.rules.inputRemark')"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="handleEditModalCancel">
        {{ t('buttons.cancel') }}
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
