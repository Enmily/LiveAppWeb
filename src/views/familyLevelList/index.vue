<script setup lang="ts">
import type {
  FamilyLevelItem,
  FamilyLevelListReqParams,
  FamilyLevelListResp,
  FamilyMemberRankItem
} from './type'
import { REGION_OPTIONS } from '@/constants/grafana'
import dayjs from 'dayjs'

import {
  exportFamilyLevelList,
  exportFamilyMemberRankList,
  getFamilyLevelList,
  getFamilyMemberRankList
} from '@/api/familyLevelList'
import { message } from '@/utils/message'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

defineOptions({ name: 'FamilyLevelList' })

type LocalSearchForm = FamilyLevelListReqParams

const defaultSearchForm = (): LocalSearchForm => ({
  region: REGION_OPTIONS[0].value,
  queryTime: dayjs().format('YYYY-MM-DD HH:mm:ss')
})

const searchForm = ref<LocalSearchForm>(defaultSearchForm())

const rules = {
  region: [
    { required: true, message: t('familyLevelList.placeholders.region') }
  ],
  queryTime: [
    { required: true, message: t('familyLevelList.placeholders.queryTime') }
  ]
}

const searchColumns: SearchColumns = [
  {
    label: t('familyLevelList.search.region'),
    prop: 'region',
    valueType: 'select',
    options: REGION_OPTIONS
  },
  {
    label: t('familyLevelList.search.queryTime'),
    prop: 'queryTime',
    valueType: 'date-picker',
    fieldProps: {
      type: 'datetime',
      valueFormat: 'YYYY-MM-DD HH:mm:ss',
      placeholder: t('familyLevelList.placeholders.queryTime')
    }
  }
]

const tableColumns: TableColumnList = [
  { type: 'index', label: '#', fixed: 'left', width: 60 },
  { label: t('familyLevelList.columns.region'), prop: 'region', width: 80 },
  { label: t('familyLevelList.columns.teamId'), prop: 'teamId', width: 120 },
  {
    label: t('familyLevelList.columns.captainId'),
    prop: 'captainId',
    width: 140
  },
  {
    label: t('familyLevelList.columns.captainNickname'),
    prop: 'captainNickname',
    minWidth: 160
  },
  {
    label: t('familyLevelList.columns.contribution'),
    prop: 'contribution',
    width: 140
  },
  { label: t('familyLevelList.columns.rank'), prop: 'rank', width: 100 },
  {
    label: t('familyLevelList.columns.startTime'),
    prop: 'startTime',
    width: 180
  },
  { label: t('familyLevelList.columns.endTime'), prop: 'endTime', width: 180 },
  { label: t('common.operate'), slot: 'operation', fixed: 'right', width: 120 }
]

const memberTableColumns: TableColumnList = [
  { type: 'index', label: '#', fixed: 'left', width: 60 },
  { label: t('familyLevelList.columns.region'), prop: 'region', width: 80 },
  { label: t('familyLevelList.columns.teamId'), prop: 'teamId', width: 120 },
  {
    label: t('familyLevelList.columns.memberUserId'),
    prop: 'memberUserId',
    width: 140
  },
  {
    label: t('familyLevelList.columns.memberNickname'),
    prop: 'memberNickname',
    minWidth: 160
  },
  {
    label: t('familyLevelList.columns.captainUserId'),
    prop: 'captainUserId',
    width: 140
  },
  {
    label: t('familyLevelList.columns.captainNickname'),
    prop: 'captainNickname',
    minWidth: 160
  },
  {
    label: t('familyLevelList.columns.contribution'),
    prop: 'contribution',
    width: 140
  },
  { label: t('familyLevelList.columns.rank'), prop: 'rank', width: 100 },
  {
    label: t('familyLevelList.columns.startTime'),
    prop: 'startTime',
    width: 180
  },
  { label: t('familyLevelList.columns.endTime'), prop: 'endTime', width: 180 },
  {
    label: t('familyLevelList.columns.inTeam'),
    prop: 'inTeam',
    width: 100,
    slot: 'inTeam'
  }
]

const formatParams = (params: LocalSearchForm): FamilyLevelListReqParams => ({
  region: params.region,
  queryTime: dayjs(params.queryTime).format('YYYY-MM-DD HH:mm:ss')
})

const fetchFamilyLevelList = async (
  params: FamilyLevelListReqParams
): Promise<ApiBaseResponse<FamilyLevelItem[]>> => {
  const res = (await getFamilyLevelList(
    params
  )) as ApiBaseResponse<FamilyLevelListResp>

  const rankList = res.result?.rankList ?? []

  return {
    ...(res as any),
    result: rankList,
    data: rankList
  }
}

const { loading, loadingConfig, headerCellStyle, tableData, onSearch } =
  useTable<FamilyLevelListReqParams, FamilyLevelItem>({
    isPagination: false,
    searchParams: searchForm,
    fetchNonPaginationApi: fetchFamilyLevelList,
    transformParams: formatParams,
    onError: err => {
      console.error(err)
      message(t('tips.searchFailed'), { type: 'error' })
    }
  })

const handleReset = () => {
  searchForm.value = defaultSearchForm()
  onSearch()
}

/** 团队成员排名数据（非分页） */
const memberLoading = ref(false)
const memberData = ref<FamilyMemberRankItem[]>([])
const currentTeamId = ref<number | null>(null)

const handleViewMembers = async (row: FamilyLevelItem) => {
  memberLoading.value = true
  currentTeamId.value = row.teamId
  try {
    const res = await getFamilyMemberRankList({
      teamId: row.teamId,
      queryTime: dayjs(searchForm.value.queryTime).format('YYYY-MM-DD HH:mm:ss')
    })

    memberData.value = res.result?.rankList ?? []
  } catch (error) {
    console.error(error)
    message(t('tips.searchFailed'), { type: 'error' })
  } finally {
    memberLoading.value = false
  }
}

const exportFamilyLevelListLoading = ref(false)
const handleExportFamilyLevelList = async () => {
  exportFamilyLevelListLoading.value = true
  try {
    await exportFamilyLevelList(formatParams(searchForm.value))
  } catch (error) {
    console.error(error)
    message(t('tips.exportFailed'), { type: 'error' })
  } finally {
    exportFamilyLevelListLoading.value = false
  }
}

const exportFamilyMemberRankListLoading = ref(false)
const handleExportFamilyMemberRankList = async () => {
  exportFamilyMemberRankListLoading.value = true
  try {
    await exportFamilyMemberRankList({
      ...formatParams(searchForm.value),
      teamId: currentTeamId.value
    })
  } catch (error) {
    console.error(error)
    message(t('tips.exportFailed'), { type: 'error' })
  } finally {
    exportFamilyMemberRankListLoading.value = false
  }
}
</script>

<template>
  <div class="family-level-list">
    <el-card>
      <PlusSearch
        v-model="searchForm"
        :columns="searchColumns"
        :rules="rules"
        need-validate
        :hasUnfold="false"
        label-width="auto"
        label-position="right"
        :has-error-tip="false"
        @keydown.enter="onSearch"
        @search="onSearch"
        @reset="handleReset"
      />
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :title="t('familyLevelList.title')"
        :columns="tableColumns"
        @refresh="onSearch"
      >
        <template #buttons>
          <el-button
            type="primary"
            :loading="exportFamilyLevelListLoading"
            @click="handleExportFamilyLevelList"
          >
            {{ t('buttons.export') }}
          </el-button>
        </template>

        <template #default="{ size, dynamicColumns }">
          <PureTable
            border
            :header-cell-style="headerCellStyle"
            row-key="teamId"
            align-whole="center"
            :data="tableData"
            :size="size"
            :columns="dynamicColumns"
            :loading="loading"
            :loading-config="loadingConfig"
          >
            <template #operation="{ row }">
              <el-button
                link
                type="primary"
                @click="handleViewMembers(row)"
              >
                {{ t('familyLevelList.view') }}
              </el-button>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :title="
          t('familyLevelList.memberTitle', { teamId: currentTeamId ?? '-' })
        "
        :columns="memberTableColumns"
        @refresh="
          currentTeamId !== null &&
          handleViewMembers({ teamId: currentTeamId } as FamilyLevelItem)
        "
      >
        <template #buttons>
          <el-button
            v-if="currentTeamId"
            type="primary"
            :loading="exportFamilyMemberRankListLoading"
            @click="handleExportFamilyMemberRankList"
          >
            {{ t('buttons.export') }}
          </el-button>
        </template>

        <template #default="{ size, dynamicColumns }">
          <PureTable
            border
            :header-cell-style="headerCellStyle"
            row-key="rank"
            align-whole="center"
            :data="memberData"
            :size="size"
            :columns="dynamicColumns"
            :loading="memberLoading"
          >
            <template #inTeam="{ row }">
              {{ row.inTeam ? '是' : '否' }}
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>
  </div>
</template>

<style scoped lang="scss">
.family-level-list {
  padding: 20px;
}

.mt-2 {
  margin-top: 16px;
}
</style>
