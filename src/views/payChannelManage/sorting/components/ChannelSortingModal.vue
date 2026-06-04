<script setup lang="ts">
import type {
  PayChannelSortingRecord,
  SortingItem,
  SortingList
} from '../types'
import { computed, ref } from 'vue'
import type { FormInstance } from 'element-plus'

import {
  PostPayChannelSortDoSortRequest,
  postPayChannelSortCountry,
  postPayChannelSortDoSort,
  postPayChannelSortSortList
} from '@/api/payChannelSort'
import CountryCascader from '@/components/common/CountryCascader.vue'
import { buildSingleCountrySelectionPath } from '@/utils/country'

import { getPageConfig } from '../pageConfig'

import PureTable from '@pureadmin/table'

import { message } from '@/utils/message'
import { postPayChannelList } from '@/api/payChannel'
import { t } from '@/plugins/i18n'

interface Emits {
  (_e: 'success'): void
}

const emit = defineEmits<Emits>()
const visible = ref(false)
const isEdit = ref(false)
const _formRef = ref<FormInstance>()

// 获取页面配置
const { sortingListColumns } = getPageConfig()

// 计算属性 - 动态标题
const modalTitle = computed(() =>
  isEdit.value
    ? t('payChannelManage.sorting.modal.editSorting')
    : t('payChannelManage.sorting.modal.addSorting')
)

// 表单数据
const formData = ref<PostPayChannelSortDoSortRequest>({
  countryList: [],
  sortList: []
})

// 国家选择数据
const countrySelection = ref<string[][]>([])

// 禁止选择的国家列表
const disabledCountries = ref<string[]>([])

// 渠道列表（模拟数据）
const channelList = ref<
  Array<{
    id: number
    name: string
    subPayChannelList: Array<{ id: number; name: string }>
  }>
>([])

// 重置表单
const resetForm = () => {
  formData.value = {
    countryList: [],
    sortList: []
  }
  countrySelection.value = []
  initSortingList()
}

// 初始化排序列表
const initSortingList = () => {
  const list: SortingItem[] = []

  for (let i = 1; i <= 15; i++) {
    list.push({
      sort: i,
      payChannelId: undefined
    })
  }
  formData.value.sortList = list
}

// 构建排序列表数据
const buildSortList = (existingSortList: any[] = []) => {
  const sortList = []

  for (let i = 1; i <= 15; i++) {
    const existingItem = existingSortList.find(item => item.sort === i)

    sortList.push({
      sort: i,
      payChannelId: existingItem?.payChannelId || undefined,
      id: existingItem?.id || undefined
    })
  }

  return sortList
}
// 获取渠道名称列表（根据国家筛选，多个国家逗号分隔）
const fetchMainChannelList = async (countries: string[] = []) => {
  try {
    const res = await postPayChannelList({
      country: countries.length > 0 ? countries.join(',') : ''
    })

    channelList.value = res.result.map(item => ({
      id: item.id,
      name: item.name,
      subPayChannelList: item.subPayChannelList.map(subItem => ({
        id: subItem.id,
        name: subItem.name
      }))
    }))
  } catch (error) {
    console.error(
      t('payChannelManage.list.message.fetchMainChannelError'),
      error
    )
  }
}
// 设置编辑模式的数据
const setupEditMode = async (editData: any) => {
  isEdit.value = true
  // channelList.value = editData.channelNameList

  // 填充表单数据
  formData.value = {
    countryList: editData.row?.country?.split(',') || [],
    sortList: editData.row?.sortList || []
  }

  // 构建排序列表
  formData.value.sortList = buildSortList(editData.row?.sortList)

  // 设置国家选择
  if (editData.row?.country) {
    countrySelection.value = buildSingleCountrySelectionPath(
      editData.row.country
    )
  } else {
    countrySelection.value = []
  }

  // 获取已排序国家列表
  await loadDisabledCountries()
}

// 设置新增模式的数据
const setupAddMode = async (_editData: any) => {
  isEdit.value = false
  // channelList.value = editData.channelNameList
  resetForm()

  // 新增模式下清空禁用国家列表，所有国家都可以选择
  await loadDisabledCountries()
}

// 加载禁用国家列表
const loadDisabledCountries = async () => {
  try {
    const res = await postPayChannelSortCountry()

    if (res.resultCode === 1 && res.result) {
      disabledCountries.value = res.result
    }
  } catch (error) {
    console.error('获取已排序国家列表失败:', error)
  }
}

// 打开模态框
const open = async (editData: {
  row?: PayChannelSortingRecord
  channelNameList: Array<{
    id: number
    name: string
    subPayChannelList: Array<{ id: number; name: string }>
  }>
  isEdit: boolean
}) => {
  visible.value = true

  if (editData?.isEdit) {
    await setupEditMode(editData)
  } else {
    setupAddMode(editData)
  }

  // 初始加载渠道列表（编辑态按已选国家筛选）
  await fetchMainChannelList(formData.value.countryList)
}

// 国家选择变化处理
const handleCountryChange = async (countries: string[]) => {
  formData.value.countryList = countries

  // 根据选择的国家刷新渠道名称列表
  await fetchMainChannelList(countries)

  // 调用列表查询接口，筛选当前国家存在的排序详情列表
  if (countries.length > 0) {
    try {
      const res = await postPayChannelSortSortList({
        countryList: countries,
        pageNo: 1,
        pageSize: 1000
      })

      if (res.resultCode === 1 && res.result) {
        // 更新排序列表数据
        const records = res.result.records || []
        const existingSortList = records.flatMap(
          record => record.sortList || []
        )
        const sortList = []

        // 确保显示15条数据，未选中的显示为空
        for (let i = 1; i <= 15; i++) {
          const existingItem = existingSortList.find(item => item.sort === i)

          sortList.push({
            sort: i,
            payChannelId: existingItem?.payChannelId || undefined,
            id: existingItem?.id || undefined
          })
        }

        formData.value.sortList = sortList
      }
    } catch (error) {
      console.error('获取排序列表失败:', error)
    }
  } else {
    // 如果没有选择国家，重置排序列表
    const sortList = []

    for (let i = 1; i <= 15; i++) {
      sortList.push({
        sort: i,
        payChannelId: undefined,
        id: undefined
      })
    }
    formData.value.sortList = sortList
  }
}

// 构建提交的排序列表数据
const buildSubmitSortList = (sortList: SortingList) =>
  sortList
    .filter(item => item.payChannelId) // 只提交已选择的渠道
    .map(item => {
      const channelId = item.payChannelId
      let type = 1 // 默认为父渠道
      let payChannelId = channelId
      let parentPayChannelId = 0
      let name = ''

      // 查找是否为子渠道
      for (const channel of channelList.value) {
        if (channel.id === channelId) {
          // 是父渠道
          type = 1
          payChannelId = channelId
          name = channel.name
          break
        }
        // 查找子渠道
        for (const subChannel of channel.subPayChannelList) {
          if (subChannel.id === channelId) {
            // 是子渠道
            type = 2
            payChannelId = subChannel.id
            name = subChannel.name
            parentPayChannelId = channel.id
            break
          }
        }
        if (type === 2) {
          break
        }
      }

      const result: any = {
        sort: item.sort,
        type,
        payChannelId,
        name,
        id: item?.id || undefined
      }

      // 只有子渠道才需要传 parentPayChannelId
      if (type === 2) {
        result.parentPayChannelId = parentPayChannelId
      }

      return result
    })

// 验证渠道重复
const validateChannelDuplicates = () => {
  const channelIds = formData.value.sortList
    .map((item, index) => ({ id: item.payChannelId, index: index + 1 }))
    .filter(item => item.id)

  // 按渠道ID分组，收集所有出现的位置
  const idToPositions = new Map<number | string, number[]>()

  for (const { id, index } of channelIds) {
    const list = idToPositions.get(id as number | string) || []

    list.push(index)
    idToPositions.set(id as number | string, list)
  }

  // 收集所有重复（出现次数 >= 2）的位次
  const duplicatePositions: number[] = []

  idToPositions.forEach(positions => {
    if (positions.length >= 2) {
      duplicatePositions.push(...positions)
    }
  })

  if (duplicatePositions.length > 0) {
    // 升序并去重
    const sorted = Array.from(new Set(duplicatePositions)).sort((a, b) => a - b)
    const display = sorted.map(n => n.toString().padStart(3, '0')).join('、')

    console.warn('重复位置:', sorted, '显示:', display)
    message(
      t('payChannelManage.sorting.channelSortingModal.channelDuplicateError', [
        display
      ]),
      {
        type: 'error'
      }
    )
    return false
  }

  return true
}

// 保存
const confirmLoading = ref(false)
const handleSave = async () => {
  try {
    if (formData.value.countryList.length === 0) {
      message(
        t('payChannelManage.sorting.channelSortingModal.countryRequired'),
        { type: 'warning' }
      )
      return
    }

    // 验证渠道数量限制（最多15个）
    const validChannels = formData.value.sortList.filter(
      item => item.payChannelId
    )

    if (validChannels.length > 15) {
      message('渠道序号最多支持15个', { type: 'error' })
      return
    }

    if (!validateChannelDuplicates()) {
      return
    }

    const submitSortList = buildSubmitSortList(formData.value.sortList)

    confirmLoading.value = true
    const res = await postPayChannelSortDoSort({
      countryList: formData.value.countryList,
      sortList: submitSortList
    })

    if (res.resultCode === 1) {
      message(t('payChannelManage.sorting.channelSortingModal.editSuccess'), {
        type: 'success'
      })
      emit('success')
    } else {
      message(res.message, {
        type: 'warning'
      })
    }
    visible.value = false
    disabledCountries.value = []
  } catch (error) {
    console.error(error)
    message(t('payChannelManage.sorting.channelSortingModal.operationFailed'), {
      type: 'error'
    })
  } finally {
    confirmLoading.value = false
  }
}

// 关闭弹窗
const handleClose = () => {
  visible.value = false
  resetForm()
  disabledCountries.value = []
}

// 设置禁用国家列表
const setDisabledCountries = (countries: string[]) => {
  disabledCountries.value = countries
}

// 暴露方法给父组件
defineExpose({
  open,
  setDisabledCountries
})
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="modalTitle"
    width="90%"
    :before-close="handleClose"
    @close="handleClose"
  >
    <div class="channel-sorting-modal">
      <!-- 国家选择 -->
      <div class="country-section">
        <CountryCascader
          v-model="countrySelection"
          :label="
            t('payChannelManage.sorting.channelSortingModal.selectCountry')
          "
          :disabled-countries="disabledCountries"
          @change="handleCountryChange"
        />
      </div>

      <!-- 排序列表 -->
      <div class="sorting-section">
        <h3 class="sorting-title">
          {{ t('payChannelManage.sorting.channelSortingModal.title') }}
        </h3>

        <PureTable
          :data="formData.sortList"
          :columns="sortingListColumns"
          border
          style="width: 100%"
          label-width="auto"
          align="center"
        >
          <template #channelName="{ row }">
            <el-select
              v-model="row.payChannelId"
              :placeholder="
                t('payChannelManage.sorting.channelSortingModal.selectChannel')
              "
              clearable
              style="width: 100%"
              @change="() => validateChannelDuplicates()"
            >
              <!-- 大渠道选项 -->
              <el-option
                v-for="channel in channelList"
                :key="`main-${channel.id}`"
                :label="channel.name"
                :value="channel.id"
              />
              <!-- 子渠道选项 -->
              <template
                v-for="channel in channelList"
                :key="`sub-${channel.id}`"
              >
                <el-option
                  v-for="subChannel in channel.subPayChannelList"
                  :key="`sub-${channel.id}-${subChannel.id}`"
                  :label="`${subChannel.name}—${channel.name}`"
                  :value="subChannel.id"
                />
              </template>
            </el-select>
          </template>
        </PureTable>
      </div>
    </div>

    <template #footer>
      <CustomButton
        preset="close"
        @click="handleClose"
      />

      <CustomButton
        preset="confirm"
        :loading="confirmLoading"
        @click="handleSave"
      />
    </template>
  </el-dialog>
</template>

<style lang="scss" scoped>
.sorting-title {
  padding: 12px 0;
  margin-bottom: 20px;
  font-size: 16px;
  font-weight: 600;
  color: #333;
  border-bottom: 2px solid #409eff;
}
</style>
