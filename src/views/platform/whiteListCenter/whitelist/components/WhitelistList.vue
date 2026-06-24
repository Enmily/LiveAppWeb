<script setup lang="ts">
import { COUNTRY_OPTIONS_WITHOUT_ALL } from '@/constants/common'
import CountryCascader from '@/components/common/CountryCascader.vue'
import WhitelistCalendarModal from './WhitelistCalendarModal.vue'
import WhitelistDetailModal from './WhitelistDetailModal.vue'
import WhitelistEditModal from './WhitelistEditModal.vue'
import WhitelistImportModal from './WhitelistImportModal.vue'
import { getPageConfig } from '../pageConfig'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'

const { searchColumns, whitelistTableColumns } = getPageConfig()

const searchForm = ref({
  whitelistId: '',
  whitelistName: '',
  status: ''
})
const countries = ref<string[][]>([])
const tableData = ref<Record<string, unknown>[]>([])
const selectedRows = ref<Record<string, unknown>[]>([])

const editModalRef = ref<InstanceType<typeof WhitelistEditModal>>()
const importModalRef = ref<InstanceType<typeof WhitelistImportModal>>()
const detailModalRef = ref<InstanceType<typeof WhitelistDetailModal>>()
const calendarModalRef = ref<InstanceType<typeof WhitelistCalendarModal>>()

const onSearch = () => {
  tableData.value = []
}

const onReset = () => {
  searchForm.value = { whitelistId: '', whitelistName: '', status: '' }
  countries.value = []
  onSearch()
}

defineExpose({ onSearch })
</script>

<template>
  <div class="whitelist-config-list">
    <el-alert
      :title="t('whiteListCenter.whitelist.uiOnlyTip')"
      type="warning"
      :closable="false"
      class="mb-4"
    />

    <el-card>
      <PlusSearch
        v-model="searchForm"
        :columns="searchColumns"
        :has-unfold="false"
        label-width="auto"
        label-position="right"
        @keydown.enter="onSearch"
        @search="onSearch"
        @reset="onReset"
      >
        <template #plus-field-country>
          <CountryCascader
            v-model="countries"
            :options="COUNTRY_OPTIONS_WITHOUT_ALL"
            show-select-all-button
            :label="t('whiteListCenter.whitelist.search.country')"
            item-style="width: 320px"
            :max-tags="1"
          />
        </template>
      </PlusSearch>
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :title="t('whiteListCenter.whitelist.listTitle')"
        :columns="whitelistTableColumns"
        @refresh="onSearch"
      >
        <template #buttons>
          <CustomButton
            preset="add"
            @click="editModalRef?.open(false)"
          />

          <CustomButton
            preset="import"
            @click="importModalRef?.open()"
          />

          <CustomButton
            v-if="selectedRows.length"
            type="danger"
          >
            {{ t('whiteListCenter.whitelist.batchDelete') }}
          </CustomButton>
        </template>

        <template #default="{ size, dynamicColumns }">
          <PureTable
            border
            row-key="whitelistId"
            align-whole="center"
            :size="size"
            :data="tableData"
            :columns="dynamicColumns"
            @selection-change="rows => (selectedRows = rows)"
          >
            <template #operation>
              <el-space>
                <CustomButton
                  preset="edit"
                  @click="editModalRef?.open(true)"
                />

                <CustomButton
                  link
                  type="primary"
                  @click="detailModalRef?.open()"
                >
                  {{ t('common.detail') }}
                </CustomButton>

                <CustomButton
                  link
                  type="primary"
                  @click="calendarModalRef?.open()"
                >
                  {{ t('whiteListCenter.whitelist.calendarTitle') }}
                </CustomButton>

                <CustomButton preset="delete" />
              </el-space>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>

    <WhitelistEditModal ref="editModalRef" />

    <WhitelistImportModal ref="importModalRef" />

    <WhitelistDetailModal ref="detailModalRef" />

    <WhitelistCalendarModal ref="calendarModalRef" />
  </div>
</template>
