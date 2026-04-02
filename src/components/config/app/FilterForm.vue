<script setup lang="ts">
import type { FilterParams } from '@/types/appConfig'

defineOptions({
  name: 'FilterForm'
})

const filter = defineModel<FilterParams>()
const emit = defineEmits<{
  search: []
  reset: []
}>()
</script>

<template>
  <el-form
    :inline="true"
    class="form-table-filters"
  >
    <el-form-item label="配置名">
      <el-input
        v-model="filter.configName"
        class="filter-input-config-name-id"
        style="width: 160px"
        placeholder="请输入配置名"
        clearable
      />
    </el-form-item>

    <el-form-item label="配置描述">
      <el-input
        v-model="filter.configDesc"
        class="filter-input-config-desc-id"
        style="width: 160px"
        placeholder="请输入配置描述"
        clearable
      />
    </el-form-item>

    <el-form-item label="值">
      <el-input
        v-model="filter.configValue"
        class="filter-input-config-value-id"
        style="width: 160px"
        placeholder="请输入值"
        clearable
      />
    </el-form-item>

    <!-- <el-form-item label="值（TR）">
      <el-input
        v-model="filter.configValueTr"
        class="filter-input-config-value-id"
        style="width: 160px"
        placeholder="请输入值"
        clearable
      />
    </el-form-item>

    <el-form-item label="值（AR）">
      <el-input
        v-model="filter.configValueAr"
        class="filter-input-config-value-id"
        style="width: 160px"
        placeholder="请输入值"
        clearable
      />
    </el-form-item> -->

    <el-form-item>
      <el-button-group>
        <CustomButton
          type="primary"
          scene="search"
          class="filter-button-search"
          @click="emit('search')"
        >
          查询
        </CustomButton>

        <CustomButton
          type="info"
          scene="search"
          class="filter-button-reset"
          @click="emit('reset')"
        >
          重置
        </CustomButton>
      </el-button-group>
    </el-form-item>
  </el-form>
</template>
