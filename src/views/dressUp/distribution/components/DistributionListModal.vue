<script setup lang="ts">
import {
  BusinessListItem,
  type DistributionAddItem,
  EffectiveTypeEnum,
  ListCategoryEnum,
  TargetTypeEnum,
  TypeEnum
} from '../types'
import {
  DressUpListItem,
  I18nData,
  I18nFormData,
  I18nModalTypeEnum,
  UseFlagEnum
} from '../../list/types'
import {
  addDistribution,
  getBusinessList,
  getBusinessListUserIds
} from '@/api/dressUp/distribution'
import { getSearchColumns, getTableColumns } from '../../list/columnsConfig'
import { provide, ref, useTemplateRef } from 'vue'
import DistributionItem from './DistributionItem.vue'
import { GiftPackageConfig } from '@/views/gift/packageConfig/type'
import { UploadProps } from 'element-plus'
import { getDressUpList } from '@/api/dressUp/list'
import { message } from '@/utils/message'
import { store } from '../store'
import { t } from '@/plugins/i18n'

import I18nModal from '../../list/components/I18nModal.vue'

import PackageGiftListModal from './PackageGiftListModal.vue'

defineOptions({ name: 'DistributionListModal' })

const emit = defineEmits<{ confirm: [] }>()

const visible = ref(false)
const loading = ref(false)
const dressUpSearchParams = ref({})

// 组件实例
const dressUpListModal = useTemplateRef('dressUpListModalRef')
const uploadRef = useTemplateRef('uploadRef')
const i18nModalRef = useTemplateRef('i18nModalRef')

provide('dressUpListModalRef', dressUpListModal)

const defaultRow = (): DistributionAddItem => ({
  type: TypeEnum.DRESSUP,
  itemType: undefined,
  itemId: undefined,
  itemName: '',
  itemContent: '',
  effectiveType: EffectiveTypeEnum.DURATION,
  effectiveDays: undefined,
  itemNum: 1
})

const rows = ref<DistributionAddItem[]>([defaultRow()])
const businessList = ref<BusinessListItem[]>()
const systemMessageCn = ref('')
const systemMessageI18n = ref<I18nData>()

// 文本框输入的用户ID（按行分隔）
const userIdsText = ref('')
const preUserIds = ref('')
const uploadFileUserIdsText = ref('')

const relatedBusinessNames = ref<string[]>([])

const tableColumns: TableColumnList = [
  {
    type: 'selection',
    align: 'left',
    selectable: row => row.useFlag !== UseFlagEnum.DISABLE
  },
  ...getTableColumns().slice(0, -1)
]

const open = () => {
  visible.value = true
  loading.value = false
  // 初始化
  userIdsText.value = ''
  relatedBusinessNames.value = []
  systemMessageCn.value = ''
  systemMessageI18n.value = undefined
}

const close = () => {
  visible.value = false
  rows.value = [defaultRow()]
  uploadRef.value.clearFiles()
  systemMessageCn.value = ''
  systemMessageI18n.value = undefined
}

const openSystemMessageI18nModal = () => {
  i18nModalRef.value?.open(
    systemMessageI18n.value,
    I18nModalTypeEnum.SYSTEM_MSG,
    { maxLength: 200 }
  )
}

const handleSystemMessageI18nConfirm = (data: I18nData) => {
  systemMessageI18n.value = data
}

const addRow = () => {
  rows.value.push(defaultRow())
}

const deleteRow = (index: number) => {
  rows.value.splice(index, 1)
}

const getBusiness = async () => {
  const res = await getBusinessList()

  // 只要白名单
  businessList.value = res.result.filter(
    business => business.listCategory === ListCategoryEnum.WHITELIST
  )
}

// 选择装扮后，填充到对应行的物品ID、物品类型、物品名称、预览图
const handleSelectDressUp = (selectedRows: DressUpListItem[]) => {
  const index = store.value.index

  if (selectedRows.length === 1) {
    rows.value[index].itemId = selectedRows[0].dressId
    rows.value[index].itemType = selectedRows[0].dressType
    rows.value[index].itemName = selectedRows[0].dressName
    rows.value[index].itemContent = selectedRows[0].dressImg
  }

  if (selectedRows.length > 1) {
    const items: DistributionAddItem[] = selectedRows.map(item =>
      Object.assign(defaultRow(), {
        type: TypeEnum.DRESSUP,
        itemType: item.dressType,
        itemId: item.dressId,
        itemName: item.dressName,
        itemContent: item.dressImg
      })
    )

    rows.value.splice(index, selectedRows.length, ...items)
  }
}

const handleSelectPackageGift = (selectedRows: GiftPackageConfig[]) => {
  const index = store.value.index

  if (selectedRows.length === 1) {
    rows.value[index].itemId = selectedRows[0].id
    rows.value[index].itemType = selectedRows[0].type
    rows.value[index].itemName = selectedRows[0].name?.en || ''
    rows.value[index].itemContent = selectedRows[0].icon || ''
  }
  if (selectedRows.length > 1) {
    const items: DistributionAddItem[] = selectedRows.map(item =>
      Object.assign(defaultRow(), {
        type: TypeEnum.GIFT,
        itemType: item.type,
        itemId: item.id,
        itemName: item.name?.en || '',
        itemContent: item.icon || ''
      })
    )

    rows.value.splice(index, selectedRows.length, ...items)
  }
}

const handleRemoveFile: UploadProps['onRemove'] = () => {
  userIdsText.value = preUserIds.value
  uploadFileUserIdsText.value = ''
}

const handleChangeFile: UploadProps['onChange'] = async uploadFile => {
  try {
    const file = uploadFile.raw

    if (!file) {
      return
    }
    const content = await file.text()

    uploadFileUserIdsText.value = content
    preUserIds.value = userIdsText.value
    userIdsText.value =
      userIdsText.value.trim().length > 0
        ? userIdsText.value + '\n' + content
        : content

    // 去重
    userIdsText.value = Array.from(new Set(userIdsText.value.split('\n'))).join(
      '\n'
    )
  } catch (error) {
    console.error('读取文件失败:', error)
    message(`${t('dressUp.distribution.errors.readFileFailed')}`, {
      type: 'error'
    })
  }
}

const handleConfirm = async () => {
  try {
    loading.value = true

    const hasEmptyField = rows.value.some(item =>
      Object.keys(item).some(key => {
        if (
          key === 'effectiveDays' &&
          item.effectiveType === EffectiveTypeEnum.PERMANENT
        ) {
          return false
        }
        return !item[key]
      })
    )

    // 关联名单或手动输入userIds有一项即可
    const hasUserIds =
      userIdsText.value.trim().length > 0 ||
      relatedBusinessNames.value.length > 0

    if (hasEmptyField) {
      message(`${t('dressUp.distribution.errors.hasEmptyField')}`, {
        type: 'error'
      })
      return
    }

    if (!hasUserIds) {
      message(`${t('dressUp.distribution.errors.hasEmptyUserIds')}`, {
        type: 'error'
      })
      return
    }

    // 请求关联名单对应的工厂参数函数
    const createParams = (businessName: string) => ({
      businessName,
      attributeType: 'ID_NUM_ACCOUNT', // 硬编码，旧接口挪用遗留问题
      pageNo: 1,
      pageSize: -1
    })

    // 提交前将关联名单的userId添加
    const res = await Promise.all(
      relatedBusinessNames.value.map(name =>
        getBusinessListUserIds(createParams(name))
      )
    )

    // 将多个名单idNum与单个输入或上传输入的idNum构造进一个数组
    // 兼容 Windows(\r\n) 和 Unix/Mac(\n) 的换行符并去除空行
    const temp = userIdsText.value
      .replace(/\r\n/g, '\n')
      .split('\n')
      .filter(Boolean)

    res.forEach(items => {
      const arr = items.result.records.map(item => item.configValue)

      temp.push(...arr)
    })

    // 去重
    const targets = Array.from(new Set(temp))

    const systemMessage = {
      cn: systemMessageCn.value.trim(),
      ...(systemMessageI18n.value || {})
    } as I18nFormData

    const hasSystemMessage = Object.values(systemMessage).some(
      v => String(v || '').trim().length > 0
    )

    const response = await addDistribution({
      items: rows.value,
      targetType: TargetTypeEnum.IDNUM,
      targets,
      ...(hasSystemMessage ? { addSystemMessageI18n: systemMessage } : {})
    })

    if (response.resultCode !== 1) {
      message(
        `${t('dressUp.distribution.errors.distributionFailed')}${response.message}`,
        {
          type: 'error'
        }
      )
      return
    }

    emit('confirm')
    close()
  } catch (error) {
    console.error('发放失败:', error)
    message(
      `${t('dressUp.distribution.errors.distributionFailed')}${error.message}`,
      {
        type: 'error'
      }
    )
  } finally {
    loading.value = false
  }
}

defineExpose({ open, close })

getBusiness()

const PackageGiftListModalRef = ref<typeof PackageGiftListModal>()
const openPackageGiftListModal = () => {
  PackageGiftListModalRef.value?.open()
}
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="$t('dressUp.distribution.modal.title')"
    :width="960"
    :close-on-click-modal="false"
  >
    <div
      v-for="index in rows.length"
      :key="`${rows[index - 1].type}-${index}`"
      class="flex gap-2"
    >
      <DistributionItem
        v-model="rows[index - 1]"
        :index="index - 1"
        class="flex-1 mb-4"
        @openGiftModal="openPackageGiftListModal"
      />

      <el-button
        v-if="rows.length > 1"
        text
        type="danger"
        @click="deleteRow(index - 1)"
      >
        {{ $t('buttons.delete') }}
      </el-button>
    </div>

    <div class="flex justify-end">
      <el-button
        text
        type="primary"
        @click="addRow"
      >
        {{ $t('buttons.add') }}
      </el-button>
    </div>

    <el-divider />

    <el-row :gutter="48">
      <el-col :span="12">
        <el-form-item :label="$t('dressUp.distribution.modal.users.label')">
          <div class="w-full flex flex-col gap-4">
            <el-input
              v-model="userIdsText"
              :placeholder="$t('dressUp.distribution.modal.users.placeholder')"
              type="textarea"
              style="width: 70%"
            />

            <el-upload
              ref="uploadRef"
              accept=".txt"
              :limit="1"
              :auto-upload="false"
              :on-change="handleChangeFile"
              :on-remove="handleRemoveFile"
            >
              <el-button type="primary">{{ $t('buttons.batchAdd') }}</el-button>

              <template #tip>
                <div class="el-upload__tip">
                  {{ $t('dressUp.distribution.modal.users.tip') }}
                </div>
              </template>
            </el-upload>
          </div>
        </el-form-item>
      </el-col>

      <el-col :span="12">
        <el-form-item
          :label="$t('dressUp.distribution.modal.businessList.label')"
          :placeholder="
            $t('dressUp.distribution.modal.businessList.placeholder')
          "
        >
          <el-select
            v-model="relatedBusinessNames"
            multiple
            filterable
            collapse-tags
            collapse-tags-tooltip
            :max-collapse-tags="3"
            :placeholder="
              $t('dressUp.distribution.modal.businessList.placeholder')
            "
            style="width: 90%"
          >
            <el-option
              v-for="business in businessList"
              :key="business.id"
              :label="business.businessName"
              :value="business.businessName"
            />
          </el-select>

          <div class="text-xs text-black/40">
            {{ $t('dressUp.distribution.modal.businessList.tip') }}
          </div>
        </el-form-item>
      </el-col>

      <el-col :span="12">
        <el-form-item
          label-width="120px"
          :label="$t('dressUp.distribution.modal.systemMessages.label')"
        >
          <div class="w-full flex items-center gap-4">
            <el-input
              v-model="systemMessageCn"
              :placeholder="
                $t('dressUp.distribution.modal.systemMessages.placeholder')
              "
              type="textarea"
              style="width: 70%"
            />

            <el-button
              type="primary"
              @click="openSystemMessageI18nModal"
            >
              {{ t('dressUp.list.modal.buttons.i18n') }}
            </el-button>
          </div>
        </el-form-item>
      </el-col>
    </el-row>

    <template #footer>
      <el-button
        type="info"
        @click="close"
      >
        {{ t('buttons.close') }}
      </el-button>

      <el-button
        type="primary"
        :loading="loading"
        @click="handleConfirm"
      >
        {{ t('buttons.confirm') }}
      </el-button>
    </template>

    <ListModal
      ref="dressUpListModalRef"
      row-key="dressId"
      :title="$t('menus.dressUpList')"
      search-label-width="auto"
      :multi-selectable="true"
      :search-columns="getSearchColumns()"
      :table-columns="tableColumns"
      :search-params="dressUpSearchParams as any"
      :fetch-api="getDressUpList"
      @confirm="handleSelectDressUp"
    >
      <template #preview="{ row }">
        <div class="flex items-center justify-center">
          <el-image
            v-if="row.dressImg"
            :src="row.dressImg"
            :preview-src-list="[row.dressImg]"
            preview-teleported
            fit="contain"
            style="width: 60px; height: 60px"
            class="rounded"
          />

          <span v-else>-</span>
        </div>
      </template>
    </ListModal>

    <PackageGiftListModal
      ref="PackageGiftListModalRef"
      @confirm="handleSelectPackageGift"
    />

    <I18nModal
      ref="i18nModalRef"
      :required-languages="['tr', 'ar', 'en']"
      @confirm="handleSystemMessageI18nConfirm"
    />
  </el-dialog>
</template>
