<script setup lang="ts">
import {
  RANK_CATEGORY_OPTIONS,
  RANK_CYCLE_TYPE_OPTIONS,
  REGION_OPTIONS
} from '@/constants/grafana'
import { computed, ref } from 'vue'
import type { GetRankInfoReq } from '@/types/grafana'
import { t } from '@/plugins/i18n'

const props = defineProps<{
  form: Partial<GetRankInfoReq>
  loading: boolean
}>()
const emit = defineEmits<{
  search: []
  reset: []
  'update:form': [form: Partial<GetRankInfoReq>]
}>()

const formRef = ref<ElFormInstance>()

// 直接使用 props.form，不创建 localForm
const localForm = computed({
  get: () => props.form,
  set: value => emit('update:form', value)
})

// 表单验证规则
const formRules: ElFormRules = {
  rankCategory: [
    { required: true, message: '请选择榜单类型', trigger: 'change' }
  ],
  rankCycleType: [
    { required: true, message: '请选择榜单周期类型', trigger: 'change' }
  ],
  region: [{ required: true, message: '请选择地区', trigger: 'change' }]
}

const handleSearch = async () => {
  if (!formRef.value) {
    return
  }

  try {
    await formRef.value.validate()
    emit('search')
  } catch (error) {
    console.error('表单验证失败！', error)
  }
}

const handleReset = () => {
  if (!formRef.value) {
    return
  }
  formRef.value.resetFields()
  emit('reset')
}
</script>

<template>
  <el-form
    ref="formRef"
    class="search-form"
    :inline="true"
    :model="localForm"
    :rules="formRules"
  >
    <el-form-item
      label="主播 ID"
      prop="anchorIdNum"
    >
      <el-input
        v-model="localForm.idNum"
        :placeholder="t('placeholder.enterAnchorId')"
        class="input-anchor-id"
        style="width: 200px"
      />
    </el-form-item>

    <el-form-item
      label="榜单开始时间"
      prop="startDate"
    >
      <el-date-picker
        v-model="localForm.startDate"
        class="input-date"
        style="width: 200px"
        type="date"
        placeholder="选择日期"
        format="YYYY-MM-DD"
        value-format="YYYY-MM-DD"
      />
    </el-form-item>

    <el-form-item
      label="榜单类型"
      prop="rankCategory"
    >
      <el-select
        v-model="localForm.rankCategory"
        class="select-category"
        style="width: 200px"
        placeholder="请选择榜单类型"
      >
        <el-option
          v-for="item in RANK_CATEGORY_OPTIONS"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </el-select>
    </el-form-item>

    <el-form-item
      label="榜单周期类型"
      prop="rankCycleType"
    >
      <el-select
        v-model="localForm.rankCycleType"
        class="select-cycle"
        style="width: 120px"
        placeholder="请选择周期类型"
      >
        <el-option
          v-for="item in RANK_CYCLE_TYPE_OPTIONS"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </el-select>
    </el-form-item>

    <el-form-item
      label="地区："
      prop="region"
    >
      <el-select
        v-model="localForm.region"
        class="select-region"
        style="width: 120px"
        placeholder="请选择地区"
      >
        <el-option
          v-for="item in REGION_OPTIONS"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </el-select>
    </el-form-item>

    <el-form-item
      label="工会"
      prop="unionId"
    >
      <el-input
        v-model="localForm.unionId"
        class="input-union"
        style="width: 200px"
        placeholder="请输入工会 ID"
        clearable
      />
    </el-form-item>

    <el-form-item>
      <el-button-group>
        <CustomButton
          scene="search"
          type="primary"
          :loading="loading"
          @click="handleSearch"
        >
          查询
        </CustomButton>

        <CustomButton
          scene="search"
          type="info"
          @click="handleReset"
        >
          重置
        </CustomButton>
      </el-button-group>
    </el-form-item>
  </el-form>
</template>
