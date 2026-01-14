<script setup lang="ts">
import type { ListItem, SearchParams } from '../types'
import { computed, ref } from 'vue'
import {
  getLiveBannerList,
  getSplashScreenBannerList
} from '@/api/activityConfig/banner'
import Modal from './Modal.vue'
import Plus from '~icons/ep/plus'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'
import { useBanner } from '../hooks'
import { useTable } from '@/hooks/useTable'

defineOptions({
  name: 'BannerList'
})

const props = withDefaults(defineProps<{ isSplashScreen?: boolean }>(), {
  isSplashScreen: false
})

const { searchColumns, tableColumns } = useBanner()

const tableRef = ref<PureTableInstance>()
const modalRef = ref<typeof Modal>()

// 根据 isSplashScreen 使用不同的搜索参数类型
const searchParams = ref<SearchParams>({})

// 根据 isSplashScreen 使用不同的 API
const fetchApi = props.isSplashScreen
  ? getSplashScreenBannerList
  : getLiveBannerList

const {
  fetchData,
  pagination,
  tableData,
  loading,
  loadingConfig,
  headerCellStyle,
  onPageCurrentChange,
  onPageSizeChange,
  onSearch
} = useTable({
  searchParams,
  fetchApi,
  onError: error => {
    console.error(error)
    const errorKey = props.isSplashScreen
      ? 'banner.error.fetchSplashScreenFailed'
      : 'banner.error.fetchFailed'

    message(t(errorKey), {
      type: 'error'
    })
  }
})

const onReset = () => {
  searchParams.value = {}
  onSearch()
}

const handleCreate = () => {
  modalRef.value.open('add')
}

const handleEdit = (row: ListItem) => {
  modalRef.value.open('edit', row)
}

// 计算页面标题
const pageTitle = computed(() =>
  props.isSplashScreen
    ? t('menus.bannerSplashScreen')
    : t('menus.bannerLiveRoom')
)
</script>

<template>
  <div>
    <el-card>
      <PlusSearch
        v-model="searchParams"
        :columns="searchColumns"
        :show-number="12"
        label-width="auto"
        label-position="right"
        @keydown.enter="onSearch"
        @search="onSearch"
        @reset="onReset"
      />
    </el-card>

    <el-card class="mt-1">
      <PureTableBar
        :title="pageTitle"
        :columns="tableColumns"
        @refresh="fetchData"
      >
        <template #buttons>
          <el-button
            type="success"
            :icon="Plus"
            @click="handleCreate"
          >
            {{ $t('buttons.add') }}
          </el-button>
        </template>

        <template v-slot="{ size, dynamicColumns }">
          <PureTable
            ref="tableRef"
            min-height="50vh"
            max-height="68vh"
            align-whole="center"
            row-key="id"
            border
            :header-cell-style="headerCellStyle"
            :size="size"
            :data="tableData"
            :columns="dynamicColumns"
            :pagination="pagination"
            :loading="loading"
            :loading-config="loadingConfig"
            @page-current-change="onPageCurrentChange"
            @page-size-change="onPageSizeChange"
          >
            <template #image="{ row }">
              <el-image
                v-if="row.imgUrl"
                :src="row.imgUrl"
                :preview-src-list="[row.imgUrl]"
                lazy
                fit="contain"
                preview-teleported
              />

              <span v-else>-</span>
            </template>

            <template #operation="{ row }">
              <el-space>
                <el-button
                  link
                  type="primary"
                  @click="handleEdit(row)"
                >
                  {{ $t('buttons.edit') }}
                </el-button>
              </el-space>
            </template>
          </PureTable>
        </template>
      </PureTableBar>

      <Modal
        ref="modalRef"
        :is-splash-screen="isSplashScreen"
        @submit="fetchData"
      />
    </el-card>
  </div>
</template>
